"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSocketConversationManager = void 0;
const Property_1 = require("../models/Property");
const OpenAIToolFunction_1 = require("./openai/OpenAIToolFunction");
const OpenAIToolFunctionType_1 = require("../models/calls/OpenAIToolFunctionType");
const OpenAIIPromptBuilder_1 = require("./openai/OpenAIIPromptBuilder");
const LiveSession_1 = require("../models/entities/LiveSession");
const LiveSessionStatus_1 = require("../models/entities/LiveSessionStatus");
const ConfigFile_1 = require("../config/ConfigFile");
const OpenAIClientService_1 = require("../services/OpenAIClientService");
const VoIPNumber_1 = require("../models/voip/VoIPNumber");
const CriticalError_1 = require("../errors/CriticalError");
const PropertyPromptDataFactory_1 = require("./PropertyPromptDataFactory");
const libs_1 = require("@bulbazar/libs");
const WebSocketCallAdapter_1 = __importDefault(require("../core/websocket/WebSocketCallAdapter"));
const TwimlTemplateService_1 = require("../services/TwimlTemplateService");
const TwilioClient_1 = require("../core/twilio/TwilioClient");
const TwilioSound_1 = require("../core/twilio/TwilioSound");
class WebSocketConversationManager {
    constructor(voipSocket) {
        this.monitors = [];
        // Add local transcription buffer for performance optimization
        this.transcriptionBuffer = [];
        this.TRANSCRIPTION_SAVE_INTERVAL = 20000; // Save every 20 seconds
        this.MAX_BUFFER_SIZE = 50; // Max messages before forced save
        this.callAdapter = new WebSocketCallAdapter_1.default(voipSocket);
        this.callAdapter.onCallStatusChange().subscribe(callStatus => {
            console.log('call status changed', callStatus);
        });
        this.callAdapter.onAssistantMessage().subscribe((message) => {
            this.addTranscriptionToBuffer({ owner: 'assistant', content: message.text, timestamp: message.ts });
        });
        this.callAdapter.onToolCalled().subscribe(async ({ tool, args }) => {
            await this.handleOpenAIToolFunction(tool, args);
        });
        this.callAdapter.onUserMessage().subscribe((message) => {
            this.addTranscriptionToBuffer({ owner: 'user', content: message.text, timestamp: message.ts });
        });
        this.callAdapter.onResponseDone().subscribe(async ({ event, model }) => {
            await this.onResponseDone(event, model);
        });
        // this.callAdapter.onTwilioStateChange().subscribe((value) => {
        //     this.handleVoipStateChange(value.state, value.params);
        // });
        this.callAdapter.onCallEnded().subscribe(async () => {
            await this.handleCallEnded();
        });
        const terminateCallMonitor = new libs_1.TerminateCallSessionMonitor(this.callAdapter)
            .onDecision('call_should_end', (reason) => { this.endCall(reason); });
        this.monitors.push(terminateCallMonitor);
    }
    startCall() {
        this.callAdapter.onVoIPConnected().subscribe(async (callParams) => {
            console.log('VOIP connected');
            this.callAdapter.playAudio(TwilioSound_1.TwilioSound.Ring, { interrupt: true });
            this.callSid = callParams.sessionId;
            this.property = await this.getPropertyByPhone(callParams.toNumber);
            if (!this.property) {
                this.endCall('number_unassigned');
                return;
            }
            this.liveSession = await this.createAndSaveSessionInfo(this.property, callParams);
            const action = this.decideCallAction(this.property);
            switch (action) {
                case "accept":
                    this.callAdapter.setOpenAICallSettings(this.createOpenAISettingsFromProperty(this.property));
                    await this.callAdapter.startCall();
                    break;
                case "reject":
                    this.callAdapter.endCall('call_rejected');
                    break;
                case "redirect":
                    await this.redirect(this.property.hostPhoneNumber);
                    break;
            }
        });
    }
    async getPropertyByPhone(phoneNumber) {
        const foundPhone = await VoIPNumber_1.VoIPNumber.findOne({ phone: phoneNumber });
        if (!foundPhone) {
            throw new CriticalError_1.CriticalError('Phone number not found in DB: ' + phoneNumber);
        }
        if (!foundPhone.allocatedToPropertyId) {
            return undefined;
        }
        const foundProperty = await Property_1.Property.findById(foundPhone.allocatedToPropertyId);
        if (!foundProperty) {
            throw new CriticalError_1.CriticalError('Property not found: ' + foundPhone.allocatedToPropertyId);
        }
        return foundProperty;
    }
    async handleCallEnded() {
        this.callAdapter.destroy();
        // Save any remaining transcription messages
        await this.saveTranscriptionBuffer();
        // Clear any pending save timer
        if (this.transcriptionSaveTimer) {
            clearTimeout(this.transcriptionSaveTimer);
            this.transcriptionSaveTimer = undefined;
        }
        // save livesession info
        const session = this.liveSession;
        session.status = LiveSessionStatus_1.LiveSessionStatus.ENDED; // TODO this.twilioSocket.redirected ? LiveSessionStatus.REDIRECTED : LiveSessionStatus.ENDED;
        session.endedOn = Date.now();
        session.duration = (session.endedOn - session.startedOn) / 1000;
        await session.save();
        // property.totalCredits = (property.totalCredits || 0) + foundLiveSession.credits;
        // property.currentCycleCredits = (property.currentCycleCredits || 0) + foundLiveSession.credits;
        // await property.save();
        // this.property = undefined;
        // TODO update property credits
    }
    decideCallAction(property) {
        // TODO maybe validate the credits or usage
        switch (property.subscriptionStatus) {
            case 'active':
            case 'scheduled_cancel':
                return 'accept';
            case 'grace_period':
                return 'redirect';
            default:
                return 'reject';
        }
    }
    async redirect(toNumber) {
        if (!toNumber) {
            this.callAdapter.endCall('redirect_unavailable');
            return;
        }
        try {
            // Generate TwiML for redirect
            const twiml = TwimlTemplateService_1.TwimlTemplateService.redirectCallToHost(toNumber);
            // Update the call with new TwiML
            await TwilioClient_1.twilioClient.calls(this.callSid)
                .update({
                twiml: twiml
            });
            console.log(`Call ${this.callSid} redirected to ${toNumber}`);
        }
        catch (error) {
            console.error('Error redirecting call:', error);
        }
    }
    async createAndSaveSessionInfo(property, callParams) {
        // Create new LiveSession
        const propertyContext = {
            propertyName: property.name,
            propertyAddress: property.address || '',
            userInstructions: [], // TODO: Add any specific instructions if needed
            hostPhoneNumber: property.hostPhoneNumber || ''
        };
        let liveSession = new LiveSession_1.LiveSession({
            propertyId: property._id,
            propertyContext: propertyContext,
            calledPhoneNumber: callParams.toNumber,
            callerPhoneNumber: callParams.fromNumber,
            status: LiveSessionStatus_1.LiveSessionStatus.IN_PROGRESS,
            startedOn: Date.now(),
            duration: 0,
            credits: 0,
            transcription: []
        });
        return await liveSession.save();
    }
    async onResponseDone(event, model) {
        // Fetch the latest version from database
        const liveSession = await LiveSession_1.LiveSession.findById(this.liveSession?._id);
        if (!liveSession) {
            console.error('No live session found in database');
            return;
        }
        //calculate total credits consumed
        // const inputPrice = OpenAIClientService.getInputPriceMtokens(event.usage.input_tokens, model);
        // const outputPrice = OpenAIClientService.getOutputPriceMtokens(event.usage.output_tokens, model);
        // liveSession.credits += inputPrice + outputPrice; // TODO Cannot read properties of undefined (reading 'inputPriceMtokens')
        await liveSession.save();
    }
    endCall(reason) {
        this.callAdapter.endCall(reason);
    }
    async handleOpenAIToolFunction(toolName, args) {
        switch (toolName) {
            case OpenAIToolFunctionType_1.OpenAIToolFunctionType.END_SESSION:
                const endSessionArgs = args[0] || {};
                const reason = endSessionArgs.reason || 'user_goodbye';
                const detectedPhrase = endSessionArgs.detected_phrase || 'unknown';
                console.log(`End session tool called - Reason: ${reason}, Phrase: "${detectedPhrase}"`);
                this.endCall('farewell_detected');
                break;
            case OpenAIToolFunctionType_1.OpenAIToolFunctionType.REDIRECT:
                const redirectArgs = args[0] || {};
                const redirectReason = redirectArgs.reason || 'direct_owner_request';
                const redirectDetectedPhrase = redirectArgs.detected_phrase || 'unknown';
                const userIntent = redirectArgs.user_intent || 'speak to owner';
                console.log(`Redirect tool called - Reason: ${redirectReason}, Phrase: "${redirectDetectedPhrase}", Intent: "${userIntent}"`);
                await this.redirect(this.property?.hostPhoneNumber);
                break;
        }
    }
    // Add methods for batch transcription saving
    scheduleTranscriptionSave() {
        if (this.transcriptionSaveTimer) {
            clearTimeout(this.transcriptionSaveTimer);
        }
        this.transcriptionSaveTimer = setTimeout(() => {
            this.saveTranscriptionBuffer();
        }, this.TRANSCRIPTION_SAVE_INTERVAL);
    }
    async saveTranscriptionBuffer() {
        if (this.transcriptionBuffer.length === 0) {
            return;
        }
        if (!this.liveSession?._id) {
            console.error('No live session ID found for transcription save');
            return;
        }
        let fixedMessages = this.transcriptionBuffer;
        if (ConfigFile_1.ConfigFile.TRANSCRIPTION_FIX_ENABLED) {
            try {
                const prompt = 'You are a romanian speaking grammar expert which can fix any potential transcription errors due to the audio quality. You will be given a list of messages and you will need to fix any potential transcription errors, make sense of the messages, or fill in the missing words. You will need to return the same number of fixed messages as the original list as a JSON array of strings.';
                // Get all message contents as a single list
                const messageContents = this.transcriptionBuffer.map(message => message.content);
                // Send all messages in a single API call
                const fixedMessagesResponse = await OpenAIClientService_1.OpenAIClientService.generateResponse(prompt, [JSON.stringify(messageContents)], ConfigFile_1.ConfigFile.OPENAI_MINI_MODEL);
                // Parse the response and clean the messages
                let fixedContents;
                try {
                    // Try to parse as JSON first
                    fixedContents = JSON.parse(fixedMessagesResponse);
                }
                catch (error) {
                    // Fallback: split by newlines if JSON parsing fails
                    fixedContents = fixedMessagesResponse
                        .split('\n')
                        .map(line => line.trim())
                        .filter(line => line.length > 0);
                }
                // Ensure we have the same number of messages
                if (fixedContents.length !== this.transcriptionBuffer.length) {
                    console.warn(`Fixed messages count (${fixedContents.length}) doesn't match original count (${this.transcriptionBuffer.length})`);
                    // Use original messages if counts don't match
                    fixedContents = messageContents;
                }
                // Create fixed messages with cleaned content
                fixedMessages = this.transcriptionBuffer.map((message, index) => ({
                    ...message,
                    content: fixedContents[index]
                        .replace(/[\[\]{}]/g, '') // Remove brackets and braces
                        .replace(/["']/g, '') // Remove quotes
                        .replace(/[\\]/g, '') // Remove backslashes
                        .trim() // Remove extra spaces
                }));
                console.log("fixedMessages", fixedMessages);
            }
            catch (error) {
                console.error('Error correcting grammar, using original messages:', error);
                // Use original messages if grammar correction fails
                fixedMessages = this.transcriptionBuffer;
            }
        }
        else {
            fixedMessages = this.transcriptionBuffer;
        }
        try {
            // Use findOneAndUpdate for atomic operation
            const result = await LiveSession_1.LiveSession.findOneAndUpdate({ _id: this.liveSession._id }, {
                $push: {
                    transcription: {
                        $each: fixedMessages
                    }
                }
            }, { new: true });
            if (result) {
                this.liveSession = result;
                console.log(`Saved ${this.transcriptionBuffer.length} transcription messages (grammar corrected: ${fixedMessages !== this.transcriptionBuffer})`);
            }
            // Clear the buffer
            this.transcriptionBuffer = [];
        }
        catch (error) {
            console.error('Error saving transcription buffer:', error);
        }
    }
    addTranscriptionToBuffer(message) {
        this.transcriptionBuffer.push(message);
        // Schedule save if not already scheduled
        if (!this.transcriptionSaveTimer) {
            this.scheduleTranscriptionSave();
        }
        // Force save if buffer is getting too large
        if (this.transcriptionBuffer.length >= this.MAX_BUFFER_SIZE) {
            this.saveTranscriptionBuffer();
        }
    }
    handleCallTermination(reason) {
        let agentReaction = '';
        let debounce = 0;
        // Choose audio based on termination reason
        switch (reason) {
            case 'idle_timeout':
                agentReaction = 'CRITICAL INSTRUCTION: You must say exactly the following without modifying or changing these words, adapt the language to the language spoken so far if needed: "Nu am auzit nimic de la dumneavoastra. Va rugam sa sunati din nou daca aveti nevoie de ajutor." ';
                break;
            case 'farewell_detected':
                agentReaction = 'CRITICAL INSTRUCTION: You must say exactly the following without modifying or changing these words, adapt the language to the language spoken so far if needed: "La revedere!. O zi placuta!" ';
                break;
            default:
                break;
        }
        if (agentReaction) {
            this.callAdapter.openAIWebSocket?.sendMessageWithContext(agentReaction);
            debounce = 6000;
        }
        return debounce;
    }
    destroy() {
        // Clean up WebSocketCallAdapter
        if (this.callAdapter) {
            this.callAdapter.destroy();
        }
        // Clean up monitors
        this.monitors.forEach(m => m.destroy());
        if (this.transcriptionSaveTimer) {
            clearTimeout(this.transcriptionSaveTimer);
            this.transcriptionSaveTimer = undefined;
        }
        // Clear references
        this.property = undefined;
        this.liveSession = undefined;
        this.callAdapter = undefined;
        this.transcriptionBuffer = [];
    }
    createOpenAISettingsFromProperty(property) {
        const promptDataFactory = new PropertyPromptDataFactory_1.PropertyPromptDataFactory();
        const promptData = promptDataFactory.createPromptDataFromProperty(property);
        const instructions = new OpenAIIPromptBuilder_1.OpenAIIPromptBuilder()
            .withPropertyDetails(promptData)
            .build();
        console.log(instructions);
        return {
            instructions: instructions,
            voice: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_VOICE,
            language: this.property?.defaultLanguage,
            tools: [OpenAIToolFunction_1.END_SESSION_FUNCTION, OpenAIToolFunction_1.REDIRECT_CALL_FUNCTION],
            temperature: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_TEMPERATURE,
        };
    }
}
exports.WebSocketConversationManager = WebSocketConversationManager;

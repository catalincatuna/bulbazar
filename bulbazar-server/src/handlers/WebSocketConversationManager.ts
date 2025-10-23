import {WebSocket} from "ws";
import {TerminateReason} from "../core/openai/OpenAIWebSocketCallbacks";
import {IProperty, Property} from "../models/Property";
import {OpenAICallSettings} from "../core/openai/OpenAICallSettings";
import {TwilioConnectionParams} from "../core/twilio/TwilioConnectionParams";
import {OpenAIResponseDoneEvent} from "../core/openai/OpenAIResponseDoneEvent";
import {END_SESSION_FUNCTION, REDIRECT_CALL_FUNCTION} from "./openai/OpenAIToolFunction";
import {OpenAIToolFunctionType} from "../models/calls/OpenAIToolFunctionType";
import {OpenAIIPromptBuilder} from "./openai/OpenAIIPromptBuilder";
import {ILiveSession, LiveSession} from "../models/entities/LiveSession";
import {LiveSessionStatus} from "../models/entities/LiveSessionStatus";
import {CallPropertyContext} from "../models/calls/CallPropertyContext";
import {ConfigFile} from "../config/ConfigFile";
import {OpenAIClientService} from "../services/OpenAIClientService";
import {LiveSessionTranscribeMessage} from "../models/entities/LiveSessionTranscribeMessage";
import {IVoIPNumber, VoIPNumber} from "../models/voip/VoIPNumber";
import {CriticalError} from "../errors/CriticalError";
import {PropertyPromptDataFactory} from "./PropertyPromptDataFactory";
import {SessionBehaviorMonitor, TerminateCallSessionMonitor} from "@bulbazar/libs";
import WebSocketCallAdapter from "../core/websocket/WebSocketCallAdapter";
import {TwimlTemplateService} from "../services/TwimlTemplateService";
import {twilioClient} from "../core/twilio/TwilioClient";
import {TwilioSound} from "../core/twilio/TwilioSound";

type CallResponseAction = 'accept' | 'reject' | 'redirect';

export class WebSocketConversationManager {
    private callAdapter: WebSocketCallAdapter;
    private monitors: SessionBehaviorMonitor<any>[] = [];
    property?: IProperty;
    liveSession?: ILiveSession;

    // Add local transcription buffer for performance optimization
    private transcriptionBuffer: LiveSessionTranscribeMessage[] = [];
    private transcriptionSaveTimer?: NodeJS.Timeout;
    private readonly TRANSCRIPTION_SAVE_INTERVAL = 20000; // Save every 20 seconds
    private readonly MAX_BUFFER_SIZE = 50; // Max messages before forced save

    private callSid?: string;


    constructor(voipSocket: WebSocket) {
        this.callAdapter = new WebSocketCallAdapter(voipSocket);

        this.callAdapter.onCallStatusChange().subscribe(callStatus => {
            console.log('call status changed', callStatus);
        });
        this.callAdapter.onAssistantMessage().subscribe((message) => {
            this.addTranscriptionToBuffer({owner: 'assistant', content: message.text, timestamp: message.ts});
        });
        this.callAdapter.onToolCalled().subscribe(async ({tool, args}) => {
            await this.handleOpenAIToolFunction(tool as OpenAIToolFunctionType, args);
        });

        this.callAdapter.onUserMessage().subscribe((message) => {
            this.addTranscriptionToBuffer({owner: 'user', content: message.text, timestamp: message.ts});
        });

        this.callAdapter.onResponseDone().subscribe(async ({event, model}) => {
            await this.onResponseDone(event, model);
        });

        // this.callAdapter.onTwilioStateChange().subscribe((value) => {
        //     this.handleVoipStateChange(value.state, value.params);
        // });

        this.callAdapter.onCallEnded().subscribe(async () => {
            await this.handleCallEnded();
        });

        const terminateCallMonitor = new TerminateCallSessionMonitor(this.callAdapter)
            .onDecision('call_should_end', (reason: TerminateReason) => {this.endCall(reason)});
        this.monitors.push(terminateCallMonitor);

    }

    startCall() {
        this.callAdapter.onVoIPConnected().subscribe(async (callParams) => {
            console.log('VOIP connected');
            this.callAdapter.playAudio(TwilioSound.Ring, { interrupt: true });
            this.callSid = callParams.sessionId;
            this.property = await this.getPropertyByPhone(callParams.toNumber);
            if (!this.property) {
                this.endCall('number_unassigned');
                return;
            }
            this.liveSession = await this.createAndSaveSessionInfo(this.property, callParams);
            const action: CallResponseAction = this.decideCallAction(this.property);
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
        })
    }

    private async getPropertyByPhone(phoneNumber: string): Promise<IProperty | undefined> {
        const foundPhone: IVoIPNumber | null = await VoIPNumber.findOne({phone: phoneNumber});
        if (!foundPhone) {
            throw new CriticalError('Phone number not found in DB: ' + phoneNumber);
        }
        if (!foundPhone.allocatedToPropertyId) {
            return undefined;
        }
        const foundProperty: IProperty | null = await Property.findById(foundPhone.allocatedToPropertyId);
        if (!foundProperty) {
            throw new CriticalError('Property not found: ' + foundPhone.allocatedToPropertyId);
        }
        return foundProperty;
    }

    private async handleCallEnded(): Promise<void> {
        // this.callAdapter.destroy();

        // Save any remaining transcription messages
        // await this.saveTranscriptionBuffer();

        // Clear any pending save timer
        if (this.transcriptionSaveTimer) {
            clearTimeout(this.transcriptionSaveTimer);
            this.transcriptionSaveTimer = undefined;
        }

        // save livesession info
        const session = this.liveSession!;
        session.status = LiveSessionStatus.ENDED;// TODO this.twilioSocket.redirected ? LiveSessionStatus.REDIRECTED : LiveSessionStatus.ENDED;
        session.endedOn = Date.now();
        session.duration = (session.endedOn - session.startedOn) / 1000;

        await session.save();

        const property = this.property!;
        property.totalCredits = (property.totalCredits || 0) + session.credits;
        property.currentCycleCredits = (property.currentCycleCredits || 0) + session.credits;

        await property.save();
        this.property = undefined;
        this.liveSession = undefined;

    }

    private decideCallAction(property: IProperty): CallResponseAction {
        // TODO maybe validate the credits or usage
        // switch (property.subscriptionStatus) {
        //     case 'active':
        //     case 'scheduled_cancel':
        //         return 'accept';
        //     case 'grace_period':
        //         return 'redirect';
        //     default:
        //         return 'reject';
        // }
        return 'accept'
    }

    async redirect(toNumber?: string) {
        if (!toNumber) {
            this.callAdapter.endCall('redirect_unavailable');
            return;
        }
        try {
            // Generate TwiML for redirect
            const twiml = TwimlTemplateService.redirectCallToHost(toNumber);

            // Update the call with new TwiML
            await twilioClient.calls(this.callSid!)
                .update({
                    twiml: twiml
                });

            console.log(`Call ${this.callSid} redirected to ${toNumber}`);
        } catch (error) {
            console.error('Error redirecting call:', error);
        }
    }

    private async createAndSaveSessionInfo(property: IProperty, callParams: TwilioConnectionParams) {
        // Create new LiveSession
        const propertyContext: CallPropertyContext = {
            propertyName: property.name,
            propertyAddress: property.address || '',
            userInstructions: [], // TODO: Add any specific instructions if needed
            hostPhoneNumber: property.hostPhoneNumber || ''
        };

        let liveSession = new LiveSession({
            propertyId: property._id,
            propertyContext: propertyContext,
            calledPhoneNumber: callParams.toNumber,
            callerPhoneNumber: callParams.fromNumber,
            status: LiveSessionStatus.IN_PROGRESS,
            startedOn: Date.now(),
            duration: 0,
            credits: 0,
            transcription: []
        });

        return await liveSession.save();
    }

    private async onResponseDone(event: OpenAIResponseDoneEvent, model: string) {
         // Fetch the latest version from database
         const liveSession = await LiveSession.findById(this.liveSession?._id);
         if (!liveSession) {
             console.error('No live session found in database');
             return;
         }
         // calculate total credits consumed
         const inputPrice = OpenAIClientService.getInputPriceMtokens(event.usage.input_tokens, model);
         const outputPrice = OpenAIClientService.getOutputPriceMtokens(event.usage.output_tokens, model);
         liveSession.credits += inputPrice + outputPrice; // TODO Cannot read properties of undefined (reading 'inputPriceMtokens')
         await liveSession.save();
    }

    private endCall(reason?: string) {
        this.callAdapter.endCall(reason);
    }


    private async handleOpenAIToolFunction(toolName: OpenAIToolFunctionType, args: any[]) {
        switch (toolName) {
            case OpenAIToolFunctionType.END_SESSION:
                const endSessionArgs = args[0] || {};
                const reason = endSessionArgs.reason || 'user_goodbye';
                const detectedPhrase = endSessionArgs.detected_phrase || 'unknown';

                console.log(`End session tool called - Reason: ${reason}, Phrase: "${detectedPhrase}"`);
                this.endCall('farewell_detected');
                break;
            case OpenAIToolFunctionType.REDIRECT:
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
    private scheduleTranscriptionSave(): void {
        if (this.transcriptionSaveTimer) {
            clearTimeout(this.transcriptionSaveTimer);
        }

        this.transcriptionSaveTimer = setTimeout(() => {
            this.saveTranscriptionBuffer();
        }, this.TRANSCRIPTION_SAVE_INTERVAL);
    }

    private async saveTranscriptionBuffer(): Promise<void> {
        if (this.transcriptionBuffer.length === 0) {
            return;
        }

        if (!this.liveSession?._id) {
            console.error('No live session ID found for transcription save');
            return;
        }

        let fixedMessages: LiveSessionTranscribeMessage[] = this.transcriptionBuffer;

        if(ConfigFile.TRANSCRIPTION_FIX_ENABLED) {
             try {
                        const prompt = 'You are a romanian speaking grammar expert which can fix any potential transcription errors due to the audio quality. You will be given a list of messages and you will need to fix any potential transcription errors, make sense of the messages, or fill in the missing words. You will need to return the same number of fixed messages as the original list as a JSON array of strings.';

                        // Get all message contents as a single list
                        const messageContents = this.transcriptionBuffer.map(message => message.content);



                        // Send all messages in a single API call
                        const fixedMessagesResponse = await OpenAIClientService.generateResponse(
                            prompt,
                            [JSON.stringify(messageContents)],
                            ConfigFile.OPENAI_MINI_MODEL
                        );

                        // Parse the response and clean the messages
                        let fixedContents: string[];
                        try {
                            // Try to parse as JSON first
                            fixedContents = JSON.parse(fixedMessagesResponse);
                        } catch (error) {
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
                                .replace(/["']/g, '')     // Remove quotes
                                .replace(/[\\]/g, '')     // Remove backslashes
                                .trim()                   // Remove extra spaces
                        })) as LiveSessionTranscribeMessage[];
                        console.log("fixedMessages", fixedMessages);

                    } catch (error) {
                        console.error('Error correcting grammar, using original messages:', error);
                        // Use original messages if grammar correction fails
                        fixedMessages = this.transcriptionBuffer;
                    }



                } else {
                    fixedMessages = this.transcriptionBuffer;
                }


        try {
            // Use findOneAndUpdate for atomic operation
            const result = await LiveSession.findOneAndUpdate(
                { _id: this.liveSession._id },
                {
                    $push: {
                        transcription: {
                            $each: fixedMessages
                        }
                    }
                },
                { new: true }
            );

            if (result) {
                this.liveSession = result;
                console.log(`Saved ${this.transcriptionBuffer.length} transcription messages (grammar corrected: ${fixedMessages !== this.transcriptionBuffer})`);
            }

            // Clear the buffer
            this.transcriptionBuffer = [];

        } catch (error) {
            console.error('Error saving transcription buffer:', error);
        }
    }

    private addTranscriptionToBuffer(message: LiveSessionTranscribeMessage): void {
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

    private handleCallTermination(reason: TerminateReason): number {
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

        if(agentReaction) {
            this.callAdapter.openAIWebSocket?.sendMessageWithContext(agentReaction);
            debounce = 6000;
        }

        return debounce;
    }

    destroy(): void {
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
        this.callAdapter = undefined as any;
        this.transcriptionBuffer = [];
    }

    private createOpenAISettingsFromProperty(property: IProperty): OpenAICallSettings {
        const promptDataFactory = new PropertyPromptDataFactory();
        const promptData = promptDataFactory.createPromptDataFromProperty(property);

        const instructions = new OpenAIIPromptBuilder()
                 .withPropertyDetails(promptData)
                 .build();
        console.log(instructions);

        return {
            instructions: instructions,
            voice: ConfigFile.OPENAI_DEFAULT_VOICE,
            language: this.property?.defaultLanguage as string,
            tools: [END_SESSION_FUNCTION, REDIRECT_CALL_FUNCTION],
            temperature: ConfigFile.OPENAI_DEFAULT_TEMPERATURE,
        }
    }

}

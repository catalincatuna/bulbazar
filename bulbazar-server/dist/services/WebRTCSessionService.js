"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebRTCSessionService = void 0;
const ConfigFile_1 = require("../config/ConfigFile");
const OpenAIIPromptBuilder_1 = require("../handlers/openai/OpenAIIPromptBuilder");
const OpenAIToolFunction_1 = require("../handlers/openai/OpenAIToolFunction");
const Property_1 = require("../models/Property");
const User_1 = require("../models/User");
const WebRTCSession_1 = require("../models/WebRTCSession");
const OpenAIClientService_1 = require("./OpenAIClientService");
const WebRTCSessionStatus_1 = require("../models/WebRTCSessionStatus");
const env_1 = require("../config/env");
const PropertyPromptDataFactory_1 = require("../handlers/PropertyPromptDataFactory");
class WebRTCSessionService {
    static async createSession(propertyId, user) {
        let foundProperty = await Property_1.Property.findById(propertyId);
        if (!foundProperty) {
            throw new Error('Property not found');
        }
        if (foundProperty.userId !== user.id) {
            throw new Error('User does not have access to this property');
        }
        const settings = WebRTCSessionService.createOpenAISettingsFromProperty(foundProperty);
        console.log('OPENAI SETTINGS are:', settings);
        const model = env_1.env.OPENAI_CALL_MODEL;
        const transcriptionModel = ConfigFile_1.ConfigFile.OPENAI_TRANSCRIBE_MODEL;
        const request = {
            apiKey: env_1.env.OPENAI_API_KEY,
            model: model,
            voice: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_VOICE,
            tools: settings.tools,
            temperature: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_TEMPERATURE,
            speed: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_SPEED,
            instructions: settings.instructions,
            input_audio_transcription_model: transcriptionModel
        };
        const openAiSession = await OpenAIClientService_1.OpenAIClientService.createRealtimeSession(request);
        const session = new WebRTCSession_1.WebRTCSession({
            propertyId: propertyId,
            isTrial: true,
            duration: 0,
            status: WebRTCSessionStatus_1.WebRTCSessionStatus.NOT_STARTED,
            startedOn: 0,
            transcription: [],
            openAISecret: openAiSession.client_secret.value,
            aiModel: model,
            transcribeModel: transcriptionModel
        });
        return await session.save();
    }
    //   private static async invalidateSession(sessionToken: string) {
    //     const webRTCSession = await WebRTCSession.findOne({openAISecret: sessionToken});
    //     if (!webRTCSession) {
    //       console.log("WebrtcSession not found");
    //       return;
    //     }
    //     if(webRTCSession.status === WebRTCSessionStatus.ENDED) {
    //       return;
    //     } else{
    //       try {
    //         await OpenAIClientService.invalidateSession(WebRTCSessionService.OPEN_AI_REALTIME_URL, sessionToken);
    //         webRTCSession.status = WebRTCSessionStatus.ENDED;
    //         webRTCSession.endedOn = new Date().getTime();
    //         await webRTCSession.save();
    //       } catch (error) {
    //         console.error('Error invalidating session:', error);
    //         // Prevent the error from bubbling up and crashing the server
    //         return;
    //       }
    //     }
    // }
    static async handleSessionStarted(sessionId) {
        const webRTCSession = await WebRTCSession_1.WebRTCSession.findById(sessionId);
        if (!webRTCSession) {
            throw new Error('WebrtcSession not found: ' + sessionId);
        }
        webRTCSession.status = WebRTCSessionStatus_1.WebRTCSessionStatus.IN_PROGRESS;
        webRTCSession.startedOn = new Date().getTime();
        webRTCSession.save();
    }
    static async handleSessionClosed(sessionId, userEmail, trialSecondsLeft) {
        const webRTCSession = await WebRTCSession_1.WebRTCSession.findById(sessionId);
        const user = await User_1.User.findOne({ email: userEmail });
        if (!webRTCSession) {
            throw new Error('WebrtcSession not found: ' + sessionId);
        }
        webRTCSession.status = WebRTCSessionStatus_1.WebRTCSessionStatus.ENDED;
        webRTCSession.endedOn = new Date().getTime();
        // duration in seconds
        webRTCSession.duration = (webRTCSession.endedOn - webRTCSession.startedOn) / 1000;
        // webRTCSession.transcription = transcription as LiveSessionTranscribeMessage[];
        await webRTCSession.save();
        if (user) {
            user.trialSecondsLeft = trialSecondsLeft;
            await user.save();
        }
        else {
            // NotificationService.notifyAdmins(AdminNotificationEvent.USER_UPDATE_ERROR, {
            //   userId: user!.id,
            //   trialSecondsLeft: (user!.trialSecondsLeft - webRTCSession.duration)
            // });
            console.log("User not found");
        }
    }
    static async handleSessionProgress(sessionId, elapsedTime) {
        const webRTCSession = await WebRTCSession_1.WebRTCSession.findById(sessionId);
        if (!webRTCSession) {
            throw new Error('WebrtcSession not found');
        }
        webRTCSession.duration = elapsedTime;
        await webRTCSession.save();
    }
    static async handleSessionMessages(sessionId, messages) {
        const webRTCSession = await WebRTCSession_1.WebRTCSession.findById(sessionId);
        if (!webRTCSession) {
            throw new Error('WebrtcSession not found');
        }
        if (WebRTCSessionService.fixGrammar) {
            const prompt = 'You are a romanian speaking grammar expert which can fix any potential transcription error. You will be given a list of messages and you will need to fix any potential transcription error, or fill in the missing words. You will need to return the fixed messages as a list of strings.';
            // Spell check the messages and fix any potential transcription error
            const fixedMessages = await Promise.all(messages.map(async (message) => {
                const fixedMessage = await OpenAIClientService_1.OpenAIClientService.generateResponse(prompt, [message.content], ConfigFile_1.ConfigFile.OPENAI_GRAMMAR_MODEL, WebRTCSessionService.OPENAI_API_URL);
                // Clean the message by removing special characters but keeping normal punctuation
                const cleanedMessage = fixedMessage
                    .replace(/[\[\]{}]/g, '') // Remove brackets and braces
                    .replace(/["']/g, '') // Remove quotes
                    .replace(/[\\]/g, '') // Remove backslashes
                    .trim(); // Remove extra spaces
                return {
                    ...message,
                    content: cleanedMessage
                };
            }));
            // Push each message individually since
            fixedMessages.forEach(message => {
                webRTCSession.transcription.push(message);
            });
        }
        else {
            messages.forEach(message => {
                webRTCSession.transcription.push(message);
            });
        }
        await webRTCSession.save();
    }
    static createOpenAISettingsFromProperty(property) {
        const promptDataFactory = new PropertyPromptDataFactory_1.PropertyPromptDataFactory();
        const promptData = promptDataFactory.createPromptDataFromProperty(property);
        const instructions = new OpenAIIPromptBuilder_1.OpenAIIPromptBuilder()
            .withPropertyDetails(promptData)
            .build();
        return {
            tools: [OpenAIToolFunction_1.END_SESSION_FUNCTION, OpenAIToolFunction_1.REDIRECT_CALL_FUNCTION],
            temperature: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_TEMPERATURE,
            voice: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_VOICE,
            language: ConfigFile_1.ConfigFile.OPENAI_DEFAULT_LANGUAGE,
            instructions: instructions
        };
    }
}
exports.WebRTCSessionService = WebRTCSessionService;
WebRTCSessionService.OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
WebRTCSessionService.fixGrammar = true;

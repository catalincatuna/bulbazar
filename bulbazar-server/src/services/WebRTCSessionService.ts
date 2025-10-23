import {ConfigFile} from "../config/ConfigFile";
import {OpenAICallSettings} from "../core/openai/OpenAICallSettings";
import {OpenAIIPromptBuilder} from "../handlers/openai/OpenAIIPromptBuilder";
import {END_CALL_FUNCTION, END_SESSION_FUNCTION, REDIRECT_CALL_FUNCTION} from "../handlers/openai/OpenAIToolFunction";
import {IProperty, Property} from "../models/Property";
import {IUser, User} from "../models/User";
import {IWebRTCSession, WebRTCSession} from "../models/WebRTCSession";
import {CreateOpenAISessionRequest, OpenAIClientService} from "./OpenAIClientService";
import {WebRTCSessionStatus} from "../models/WebRTCSessionStatus";
import { LiveSessionTranscribeMessage } from "../models/entities/LiveSessionTranscribeMessage";
import {env} from "../config/env";
import { PropertyPromptDataFactory } from "../handlers/PropertyPromptDataFactory";

export class WebRTCSessionService {


  private static OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
  private static fixGrammar: boolean = true;



  static async createSession(propertyId: string, user: IUser): Promise<IWebRTCSession> {

      let foundProperty = await Property.findById(propertyId);
      if (!foundProperty) {
          throw new Error('Property not found');
      }

      if(foundProperty.userId !== user.id) {
        throw new Error('User does not have access to this property');
      }

      const settings = WebRTCSessionService.createOpenAISettingsFromProperty(foundProperty);
      console.log('OPENAI SETTINGS are:', settings);


      const model: string = env.OPENAI_CALL_MODEL;
      const transcriptionModel: string = ConfigFile.OPENAI_TRANSCRIBE_MODEL;

      const request: CreateOpenAISessionRequest = {
          apiKey: env.OPENAI_API_KEY,
          model: model,
          voice: ConfigFile.OPENAI_DEFAULT_VOICE,
          tools: settings.tools,
          temperature: ConfigFile.OPENAI_DEFAULT_TEMPERATURE,
          speed: ConfigFile.OPENAI_DEFAULT_SPEED,
          instructions: settings.instructions,
          input_audio_transcription_model: transcriptionModel
      };

      const openAiSession = await OpenAIClientService.createRealtimeSession(request);

      if(openAiSession.error) {
        throw new Error(openAiSession.error.message);
      }
      const session = new WebRTCSession({
          propertyId: propertyId,
          isTrial: true,
          duration: 0,
          status: WebRTCSessionStatus.NOT_STARTED,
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

  static async handleSessionStarted(sessionId: string) {

      const webRTCSession = await WebRTCSession.findById(sessionId);
      if (!webRTCSession) {
          throw new Error('WebrtcSession not found: ' + sessionId);
      }
      webRTCSession.status = WebRTCSessionStatus.IN_PROGRESS;
      webRTCSession.startedOn = new Date().getTime();
      webRTCSession.save();
  }

  static async handleSessionClosed(sessionId: string, userEmail: string, trialSecondsLeft: number) {

    const webRTCSession = await WebRTCSession.findById(sessionId);
    const user = await User.findOne({email: userEmail});
    if (!webRTCSession) {
      throw new Error('WebrtcSession not found: ' + sessionId);
    }
    webRTCSession.status = WebRTCSessionStatus.ENDED;
    webRTCSession.endedOn = new Date().getTime();
    // duration in seconds
    webRTCSession.duration = (webRTCSession.endedOn - webRTCSession.startedOn) / 1000;
    // webRTCSession.transcription = transcription as LiveSessionTranscribeMessage[];
    await webRTCSession.save();

    if(user) {
      user.trialSecondsLeft = trialSecondsLeft;
      await user.save();
    } else {
      // NotificationService.notifyAdmins(AdminNotificationEvent.USER_UPDATE_ERROR, {
      //   userId: user!.id,
      //   trialSecondsLeft: (user!.trialSecondsLeft - webRTCSession.duration)
      // });
      console.log("User not found");
    }

  }

  static async handleSessionProgress(sessionId: string, elapsedTime: number) {

    const webRTCSession = await WebRTCSession.findById(sessionId);
    if (!webRTCSession) {
      throw new Error('WebrtcSession not found');
    }
    webRTCSession.duration = elapsedTime;
    await webRTCSession.save();
  }

  static async handleSessionMessages(sessionId: string, messages: LiveSessionTranscribeMessage[]) {
    const webRTCSession = await WebRTCSession.findById(sessionId);
    if (!webRTCSession) {
      throw new Error('WebrtcSession not found');
    }

    if(WebRTCSessionService.fixGrammar) {

    const prompt = 'You are a romanian speaking grammar expert which can fix any potential transcription error. You will be given a list of messages and you will need to fix any potential transcription error, or fill in the missing words. You will need to return the fixed messages as a list of strings.';

    // Spell check the messages and fix any potential transcription error
    const fixedMessages = await Promise.all(messages.map(async (message) => {
      const fixedMessage = await OpenAIClientService.generateResponse(prompt, [message.content], ConfigFile.OPENAI_GRAMMAR_MODEL, WebRTCSessionService.OPENAI_API_URL);

      // Clean the message by removing special characters but keeping normal punctuation
      const cleanedMessage = fixedMessage
        .replace(/[\[\]{}]/g, '') // Remove brackets and braces
        .replace(/["']/g, '')     // Remove quotes
        .replace(/[\\]/g, '')     // Remove backslashes
        .trim();                  // Remove extra spaces

      return {
        ...message,
        content: cleanedMessage
      } as LiveSessionTranscribeMessage;
    }));


    // Push each message individually since
    fixedMessages.forEach(message => {
      webRTCSession.transcription.push(message);
    });
  } else {
    messages.forEach(message => {
      webRTCSession.transcription.push(message);
    });
  }
    await webRTCSession.save();
  }


  private static createOpenAISettingsFromProperty(property: IProperty): OpenAICallSettings {
    const promptDataFactory = new PropertyPromptDataFactory();
    const promptData = promptDataFactory.createPromptDataFromProperty(property);

    const instructions = new OpenAIIPromptBuilder()
             .withPropertyDetails(promptData)
             .build();

             
    return {
        tools: [END_SESSION_FUNCTION, REDIRECT_CALL_FUNCTION],
        temperature: ConfigFile.OPENAI_DEFAULT_TEMPERATURE,
        voice: ConfigFile.OPENAI_DEFAULT_VOICE,
        language: ConfigFile.OPENAI_DEFAULT_LANGUAGE,
        instructions: instructions
    }
}
}

import { WebSocket } from "ws";
import {WebSocketConversationManager} from "./WebSocketConversationManager";

interface VoIPCallSession {
  voipConnection?: WebSocket;
  aiConnection?: WebSocket;

  // used for truncation
  lastAssistantItem?: string;
  responseStartTimestamp?: number;
  latestMediaTimestamp?: number;

  //
  redirectTriggered?: boolean;
  creditConsumed?: number;
}


export class WebSocketServerHandler {
  // private static wsSession: VoIPCallSession = {};

  static handleTwilioCallConnection(twilioSocket: WebSocket) {
    new WebSocketConversationManager(twilioSocket).startCall();
  }

}

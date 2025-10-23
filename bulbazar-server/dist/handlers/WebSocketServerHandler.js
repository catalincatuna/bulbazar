"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSocketServerHandler = void 0;
const WebSocketConversationManager_1 = require("./WebSocketConversationManager");
class WebSocketServerHandler {
    // private static wsSession: VoIPCallSession = {};
    static handleTwilioCallConnection(twilioSocket) {
        new WebSocketConversationManager_1.WebSocketConversationManager(twilioSocket).startCall();
    }
}
exports.WebSocketServerHandler = WebSocketServerHandler;

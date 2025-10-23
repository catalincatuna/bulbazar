"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebRTCSessionController = void 0;
const WebRTCSessionService_1 = require("../services/WebRTCSessionService");
class WebRTCSessionController {
    static async useVision(req, res) {
        console.log("POST /vision - Request received");
        try {
            const { image, prompt } = req.body;
            const data = "TODO"; //await ModelService.useVision(image, prompt);
            console.log("POST /vision - Successfully analyzed image");
            res.json(data);
        }
        catch (error) {
            console.error("POST /vision - Error:", error);
            res.status(500).json({ error: error.message });
        }
    }
    static async createWebrtcSession(req, res) {
        try {
            const { propertyId } = req.body;
            const session = await WebRTCSessionService_1.WebRTCSessionService.createSession(propertyId, req.principal);
            res.json(session);
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: error.message });
        }
    }
    static async setSessionStarted(req, res) {
        const { id } = req.params;
        const sessionId = await WebRTCSessionService_1.WebRTCSessionService.handleSessionStarted(id);
        res.send({ sessionId: sessionId });
    }
    static async setSessionClosed(req, res) {
        const { id } = req.params;
        const { userEmail, trialSecondsLeft } = req.body;
        await WebRTCSessionService_1.WebRTCSessionService.handleSessionClosed(id, userEmail, trialSecondsLeft);
        res.send({ message: "Session closed" });
    }
    static async setSessionProgress(req, res) {
        const { id } = req.params;
        const { progress } = req.body;
        await WebRTCSessionService_1.WebRTCSessionService.handleSessionProgress(id, progress);
        res.send({ message: "Session progress updated" });
    }
    static async setSessionMessages(req, res) {
        const { id } = req.params;
        const { messages } = req.body;
        await WebRTCSessionService_1.WebRTCSessionService.handleSessionMessages(id, messages);
        res.send({ message: "Session message updated" });
    }
}
exports.WebRTCSessionController = WebRTCSessionController;

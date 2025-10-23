import { Request, Response } from "express";
import { WebRTCSessionService } from "../services/WebRTCSessionService";
import {IWebRTCSession} from "../models/WebRTCSession";

export class WebRTCSessionController {
  static async useVision(req: Request, res: Response): Promise<void> {
    console.log("POST /vision - Request received");
    try {
      const { image, prompt } = req.body;
      const data = "TODO";//await ModelService.useVision(image, prompt);
      console.log("POST /vision - Successfully analyzed image");
      res.json(data);
    } catch (error: any) {
      console.error("POST /vision - Error:", error);
      res.status(500).json({ error: error.message });
    }
  }

  static async createWebrtcSession(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { propertyId } = req.body;

      const session: IWebRTCSession = await WebRTCSessionService.createSession(propertyId as string, req.principal);

      res.json(session);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  }

  static async setSessionStarted(req: Request, res: Response): Promise<void> {

    const { id } = req.params;
    const sessionId = await WebRTCSessionService.handleSessionStarted(id as string);
    res.send({ sessionId: sessionId });
  }

  static async setSessionClosed(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const { userEmail, trialSecondsLeft } = req.body;
    await WebRTCSessionService.handleSessionClosed(id as string, userEmail as string, trialSecondsLeft as number);
    res.send({ message: "Session closed" });
  }

  static async setSessionProgress(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const { progress } = req.body;

    await WebRTCSessionService.handleSessionProgress(id, progress);
    res.send({ message: "Session progress updated" });
  }

  static async setSessionMessages(req: Request, res: Response): Promise<void> {
    const {id} = req.params;
    const { messages } = req.body;
    await WebRTCSessionService.handleSessionMessages(id as string, messages);
    res.send({ message: "Session message updated" });
  }
  
}

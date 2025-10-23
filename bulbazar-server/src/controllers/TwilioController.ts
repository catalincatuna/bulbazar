import { Request, Response } from "express";
import { readFileSync } from "fs";
import { join } from "path";
import { WebSocketServerHandler } from "../handlers/WebSocketServerHandler";
import {TwimlQueryParams} from "../core/twilio/TwimlQueryParams";
import {IncomingTwimlRequestHandler} from "../services/IncomingTwimlRequestHandler";

export class TwilioController {

  // sends twiml file back to twilio
  public static async twimlWs(req: Request, res: Response): Promise<void> {
    try {
      const hostUrl: string = req.headers.host!;
      const callParams: TwimlQueryParams = req.query as unknown as TwimlQueryParams;
      const responseTwiml = IncomingTwimlRequestHandler.resolve(callParams, hostUrl);

      res.type("text/xml").send(responseTwiml);
    } catch (error: any) {
      console.error("Error in TwiML endpoint:", {
        error: error.message,
        stack: error.stack,
      });
      res.status(500).send("Error generating TwiML");
    }
  }
}

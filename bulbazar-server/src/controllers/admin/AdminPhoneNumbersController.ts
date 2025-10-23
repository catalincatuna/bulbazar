import { Request, Response } from 'express';
import {VoIPNumbersService} from "../../services/VoIPNumbersService";
import {AdminUtils} from "./AdminUtils";
import {SearchOptions} from "./model/SearchOptions";

export interface PhoneNumbersListFilters {
    search?: string;
    provider?: string;
}

export class AdminPhoneNumbersController {

    static async list(req: Request, res: Response) {
        try {
            const options: SearchOptions = AdminUtils.extractSearchOptions<PhoneNumbersListFilters>(req);

            const result = await VoIPNumbersService.list(options);
            const count = await VoIPNumbersService.count(options);
            res.setHeader('Content-Range', count);
            res.json(result);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async create(req: Request, res: Response) {
        try {
            const voip = (await VoIPNumbersService.create(req.body)).toObject();
            voip.id = voip._id;
            res.status(201).json(voip);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    static async delete(req: Request, res: Response) {
        try {
            await VoIPNumbersService.delete(req.params.phone);
            res.status(204).send();
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    static async deallocate(req: Request, res: Response): Promise<void> {
        try {
            const result = await VoIPNumbersService.deallocate(req.params.phone);
            if (!result) res.status(404).json({ error: 'Phone not found or not allocated' });
            res.json(result);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }
}
import {Request, Response} from 'express';
import {ExternalPropertyService} from '../services/ExternalPropertyService';

export class ExternalPropertyController {
    public static async fetchExternalPropertyDetails(req: Request, res: Response): Promise<void> {
        const url = req.query.url;
        if (!url || typeof url !== 'string') {
            res.status(400).json({ error: 'Missing or invalid "url" parameter.' });
            return;
        }
        let details = null;
        try {
            details = await ExternalPropertyService.collectExternalPropertyDetails(url);
            res.json(details);
        } catch (error) {
            console.error('Error fetching external property details', error);
            res.status(500).json({ error: (error as Error).message });
        }
    }
}

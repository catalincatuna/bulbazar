"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalPropertyController = void 0;
const ExternalPropertyService_1 = require("../services/ExternalPropertyService");
class ExternalPropertyController {
    static async fetchExternalPropertyDetails(req, res) {
        const url = req.query.url;
        if (!url || typeof url !== 'string') {
            res.status(400).json({ error: 'Missing or invalid "url" parameter.' });
            return;
        }
        let details = null;
        try {
            details = await ExternalPropertyService_1.ExternalPropertyService.collectExternalPropertyDetails(url);
            res.json(details);
        }
        catch (error) {
            console.error('Error fetching external property details', error);
            res.status(500).json({ error: error.message });
        }
    }
}
exports.ExternalPropertyController = ExternalPropertyController;

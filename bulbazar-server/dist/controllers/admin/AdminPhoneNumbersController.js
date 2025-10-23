"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminPhoneNumbersController = void 0;
const VoIPNumbersService_1 = require("../../services/VoIPNumbersService");
const AdminUtils_1 = require("./AdminUtils");
class AdminPhoneNumbersController {
    static async list(req, res) {
        try {
            const options = AdminUtils_1.AdminUtils.extractSearchOptions(req);
            const result = await VoIPNumbersService_1.VoIPNumbersService.list(options);
            const count = await VoIPNumbersService_1.VoIPNumbersService.count(options);
            res.setHeader('Content-Range', count);
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    static async create(req, res) {
        try {
            const voip = (await VoIPNumbersService_1.VoIPNumbersService.create(req.body)).toObject();
            voip.id = voip._id;
            res.status(201).json(voip);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    static async delete(req, res) {
        try {
            await VoIPNumbersService_1.VoIPNumbersService.delete(req.params.phone);
            res.status(204).send();
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    static async deallocate(req, res) {
        try {
            const result = await VoIPNumbersService_1.VoIPNumbersService.deallocate(req.params.phone);
            if (!result)
                res.status(404).json({ error: 'Phone not found or not allocated' });
            res.json(result);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}
exports.AdminPhoneNumbersController = AdminPhoneNumbersController;

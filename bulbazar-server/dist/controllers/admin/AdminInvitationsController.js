"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminInvitationsController = void 0;
const InvitationCode_1 = require("../../models/InvitationCode");
const AdminUtils_1 = require("./AdminUtils");
const InvitationCodesService_1 = require("../../services/InvitationCodesService");
class AdminInvitationsController {
    static async list(req, res) {
        try {
            const options = AdminUtils_1.AdminUtils.extractSearchOptions(req);
            const result = await InvitationCodesService_1.InvitationCodesService.list(options);
            const count = await InvitationCodesService_1.InvitationCodesService.count(options);
            res.setHeader('Content-Range', count);
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    static async create(req, res) {
        try {
            const code = (await InvitationCode_1.InvitationCode.create(req.body)).toObject();
            code.id = code._id;
            res.status(201).json(code);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const deleted = await InvitationCode_1.InvitationCode.findByIdAndDelete(id);
            if (!deleted) {
                return res.status(404).json({ error: "Invitation code not found" });
            }
            res.status(200).json({ id }); // React Admin expects `{ id: ... }` as confirmation
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.AdminInvitationsController = AdminInvitationsController;

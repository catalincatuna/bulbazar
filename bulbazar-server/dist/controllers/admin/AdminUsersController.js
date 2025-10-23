"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminUsersController = void 0;
const SecurityUtils_1 = require("../../core/SecurityUtils");
const AdminUsersService_1 = require("../../services/admin/AdminUsersService");
const AdminUtils_1 = require("./AdminUtils");
class AdminUsersController {
    static async list(req, res) {
        try {
            const options = AdminUtils_1.AdminUtils.extractSearchOptions(req);
            const result = await AdminUsersService_1.AdminUsersService.listUsers(options);
            const count = await AdminUsersService_1.AdminUsersService.countUsers(options);
            res.setHeader('Content-Range', count);
            console.log("users", result);
            res.json(result);
        }
        catch (error) {
            console.log("error", error);
            res.status(500).json({ error: error.message });
        }
    }
    static async getById(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const user = await AdminUsersService_1.AdminUsersService.getUserById(req.params.id);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json(user);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    static async update(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const { name, email, companyName, isAdmin, emailConfirmed, trialSecondsLeft } = req.body;
            // Don't allow updating password through this endpoint for security
            const updateData = {};
            if (name !== undefined)
                updateData.name = name;
            if (email !== undefined)
                updateData.email = email;
            if (companyName !== undefined)
                updateData.companyName = companyName;
            if (isAdmin !== undefined)
                updateData.isAdmin = isAdmin;
            if (emailConfirmed !== undefined)
                updateData.emailConfirmed = emailConfirmed;
            if (trialSecondsLeft !== undefined)
                updateData.trialSecondsLeft = trialSecondsLeft;
            const user = await AdminUsersService_1.AdminUsersService.updateUser(req.params.id, updateData);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json(user);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    static async delete(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const user = await AdminUsersService_1.AdminUsersService.deleteUser(req.params.id);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.AdminUsersController = AdminUsersController;

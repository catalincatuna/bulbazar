"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminPropertiesController = void 0;
const SecurityUtils_1 = require("../../core/SecurityUtils");
const AdminPropertiesService_1 = require("../../services/admin/AdminPropertiesService");
const AdminUtils_1 = require("./AdminUtils");
class AdminPropertiesController {
    static async list(req, res) {
        try {
            const options = AdminUtils_1.AdminUtils.extractSearchOptions(req);
            const result = await AdminPropertiesService_1.AdminPropertiesService.listProperties(options);
            const count = await AdminPropertiesService_1.AdminPropertiesService.countProperties(options);
            res.setHeader('Content-Range', count);
            console.log("properties", result);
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
            const property = await AdminPropertiesService_1.AdminPropertiesService.getPropertyById(req.params.id);
            if (!property) {
                return res.status(404).json({ error: 'Property not found' });
            }
            res.json(property);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
    static async update(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const { name, address, subscriptionStatus, phoneAllocationStatus, totalCredits, currentCycleCredits } = req.body;
            const updateData = {};
            if (name !== undefined)
                updateData.name = name;
            if (address !== undefined)
                updateData.address = address;
            if (subscriptionStatus !== undefined)
                updateData.subscriptionStatus = subscriptionStatus;
            if (phoneAllocationStatus !== undefined)
                updateData.phoneAllocationStatus = phoneAllocationStatus;
            if (totalCredits !== undefined)
                updateData.totalCredits = totalCredits;
            if (currentCycleCredits !== undefined)
                updateData.currentCycleCredits = currentCycleCredits;
            const property = await AdminPropertiesService_1.AdminPropertiesService.updateProperty(req.params.id, updateData);
            if (!property) {
                return res.status(404).json({ error: 'Property not found' });
            }
            res.json(property);
        }
        catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    static async delete(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            const property = await AdminPropertiesService_1.AdminPropertiesService.deleteProperty(req.params.id);
            if (!property) {
                return res.status(404).json({ error: 'Property not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.AdminPropertiesController = AdminPropertiesController;

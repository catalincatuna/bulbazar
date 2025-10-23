import { Request, Response } from 'express';
import { IProperty } from '../../models/Property';
import { SecurityUtils } from '../../core/SecurityUtils';
import { AdminPropertiesService, PropertyListFilters, PropertyListOptions } from '../../services/admin/AdminPropertiesService';
import { SearchOptions } from './model/SearchOptions';
import { AdminUtils } from './AdminUtils';

export class AdminPropertiesController {

    static async list(req: Request, res: Response) {
        try {
            const options: SearchOptions<PropertyListFilters> = AdminUtils.extractSearchOptions<PropertyListFilters>(req);

            const result = await AdminPropertiesService.listProperties(options);
            const count = await AdminPropertiesService.countProperties(options);
            res.setHeader('Content-Range', count);
            console.log("properties", result);
            res.json(result);
        } catch (error: any) {
            console.log("error", error);
            res.status(500).json({ error: error.message });
        }
    }

    static async getById(req: Request, res: Response) {
        try {
            SecurityUtils.assertAdminRequest(req);

            const property = await AdminPropertiesService.getPropertyById(req.params.id);
            if (!property) {
                return res.status(404).json({ error: 'Property not found' });
            }

            res.json(property);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    static async update(req: Request, res: Response) {
        try {
            SecurityUtils.assertAdminRequest(req);

            const { name, address, subscriptionStatus, phoneAllocationStatus, totalCredits, currentCycleCredits } = req.body;

            const updateData: Partial<IProperty> = {};
            if (name !== undefined) updateData.name = name;
            if (address !== undefined) updateData.address = address;
            if (subscriptionStatus !== undefined) updateData.subscriptionStatus = subscriptionStatus;
            if (phoneAllocationStatus !== undefined) updateData.phoneAllocationStatus = phoneAllocationStatus;
            if (totalCredits !== undefined) updateData.totalCredits = totalCredits;
            if (currentCycleCredits !== undefined) updateData.currentCycleCredits = currentCycleCredits;

            const property = await AdminPropertiesService.updateProperty(req.params.id, updateData);
            if (!property) {
                return res.status(404).json({ error: 'Property not found' });
            }

            res.json(property);
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    static async delete(req: Request, res: Response) {
        try {
            SecurityUtils.assertAdminRequest(req);

            const property = await AdminPropertiesService.deleteProperty(req.params.id);
            if (!property) {
                return res.status(404).json({ error: 'Property not found' });
            }

            res.status(204).send();
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
} 
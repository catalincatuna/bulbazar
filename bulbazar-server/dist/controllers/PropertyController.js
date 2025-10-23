"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyController = void 0;
const PropertyService_1 = require("../services/PropertyService");
const Property_1 = require("../models/Property");
const env_1 = require("../config/env");
const TwilioClient_1 = require("../core/twilio/TwilioClient");
const Utils_1 = require("../core/Utils");
const GenericValidator_1 = require("../core/validator/GenericValidator");
const zod_1 = require("zod");
const VoIPNumberAllocationService_1 = require("../services/VoIPNumberAllocationService");
const PropertyFacilities_1 = require("../models/PropertyFacilities");
const PropertyRules_1 = require("../models/PropertyRules");
class PropertyController {
    static async getUserProperties(req, res) {
        let principal = req.principal;
        let properties = await PropertyService_1.PropertyService.getUserProperties(principal.id);
        res.json(properties);
    }
    static async getPropertyById(req, res) {
        const propertyId = req.params.id;
        const property = await PropertyService_1.PropertyService.getProperty(propertyId);
        res.json(property);
    }
    static async createProperty(req, res) {
        let principal = req.principal;
        const request = req.body;
        let property = await PropertyService_1.PropertyService.createProperty(principal.id, request);
        let newEmptyProperty = {
            userId: principal.id,
            country: 'ro',
            defaultLanguage: 'en',
            name: '',
            address: '',
            type: 'apartment',
            facilities: PropertyFacilities_1.PropertyFacilitiesUtils.emptyFacilities(),
            rules: PropertyRules_1.PropertyRulesUtils.emptyRules(),
            instructions: [],
            unprocessedDataVersion: 1,
            processedDataVersion: 0,
            propertyDataVersion: 0,
            processedData: [],
            totalCredits: 0,
            currentCycleCredits: 0,
            phoneAllocationStatus: 'no_allocation'
        };
        if (!request.image) {
            request.image = "mock data";
        }
        PropertyService_1.PropertyService.processPropertyFields(newEmptyProperty, request, property.id);
        res.json(property);
    }
    static async getPropertyPhoneNumber(req, res) {
        let principal = req.principal;
        const propertyId = req.params.id;
        // TODO validate the property belongs to the user
        const foundNumber = await VoIPNumberAllocationService_1.VoIPNumberAllocationService.getNumberAllocatedForProperty(propertyId);
        res.json(foundNumber?.phone || null);
    }
    static async deleteProperty(req, res) {
        const propertyId = req.params.id;
        let principal = req.principal;
        const property = await Property_1.Property.findById(propertyId);
        if (!property) {
            res.status(404).json({ message: 'Property not found' });
        }
        if (property?.userId !== principal.id) {
            res.status(403).json({ message: 'The property does not belong to you' });
        }
        await PropertyService_1.PropertyService.deleteProperty(propertyId);
        res.status(200).send();
    }
    static async uploadThumbnail(req, res) {
        try {
            const principal = req.principal;
            const propertyId = req.params.id;
            const file = req.file; // For raw file uploads
            const urlFile = req.body.file;
            if (file) {
                // Handle file upload
                const updatedProperty = await PropertyService_1.PropertyService.updatePropertyImage(principal.id, propertyId, file);
                res.status(200).json(updatedProperty);
            }
            else if (typeof urlFile === 'string' && urlFile.startsWith('http')) {
                // Handle URL-based upload
                const updatedProperty = await PropertyService_1.PropertyService.updatePropertyImageFromUrl(principal.id, propertyId, urlFile);
                res.status(200).json(updatedProperty);
            }
            else {
                res.status(400).json({ message: 'Either a file or a valid image URL is required.' });
            }
        }
        catch (err) {
            console.error('Upload thumbnail failed:', err);
            res.status(500).json({ message: 'Failed to upload thumbnail.', error: err });
        }
    }
    static async getPropertyCreditsWarningStatus(req, res) {
        const propertyId = req.params.id;
        const warningStatus = await PropertyService_1.PropertyService.getPropertyCreditsWarningStatus(propertyId);
        res.json(warningStatus);
    }
    static async activatePropertyWithInvitationCode(req, res) {
        const propertyId = req.params.id;
        const { code } = req.body;
        Utils_1.Utils.requireNonNulls(propertyId, code);
        await PropertyService_1.PropertyService.activatePropertyWithInvitationCode(propertyId, code);
        res.status(200).send();
    }
    static async patchProperty(req, res) {
        const principal = req.principal;
        const propertyId = req.params.id;
        const request = req.body;
        const property = await PropertyService_1.PropertyService.getProperty(propertyId);
        if (property.userId !== principal.id) {
            res.status(403).json({ message: 'Property does not belong to you' });
            return;
        }
        const validationRules = {
            name: zod_1.z.string().trim().min(3).max(256).optional(),
            address: zod_1.z.string().trim().min(3).max(256).optional(),
            description: zod_1.z.string().trim().max(2054).optional(),
        };
        GenericValidator_1.GenericValidator.assertValid(request, validationRules);
        const updatedProperty = await PropertyService_1.PropertyService.patchProperty(propertyId, request);
        if (!updatedProperty) {
            res.status(404).json({ message: 'Property not found or access denied.' });
            return;
        }
        PropertyService_1.PropertyService.processPropertyFields(property, request, propertyId);
        res.status(200).json(updatedProperty);
    }
    static async assignPhoneNumber(req, res) {
        const { phoneNumber, code, propertyId } = req.body;
        if (!phoneNumber || !code || !propertyId) {
            res.status(400).json({ error: "Phone number, code, and propertyId are required." });
            return;
        }
        try {
            const check = await TwilioClient_1.twilioClient.verify
                .v2.services(env_1.env.TWILIO_VERIFY_SERVICE_SID)
                .verificationChecks.create({ to: phoneNumber, code });
            if (check.status !== "approved") {
                res.status(503).json({ code: "INVALID_CODE" });
            }
            await PropertyService_1.PropertyService.assignPhoneNumber(propertyId, phoneNumber);
            res.status(200).send();
        }
        catch (error) {
            console.error("Check verification error:", error);
            res.status(503).json({ error: "Verification failed." });
        }
    }
}
exports.PropertyController = PropertyController;

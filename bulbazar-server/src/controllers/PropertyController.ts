import {Request, Response} from 'express';
import {PropertyService} from '../services/PropertyService';
import {IUser, User} from '../models/User';
import {CreatePropertyRequest} from '../models/CreatePropertyRequest';
import { WebRTCSessionService } from '../services/WebRTCSessionService';
import {IProperty, Property} from "../models/Property";
import {env} from "../config/env";
import {twilioClient} from "../core/twilio/TwilioClient";
import {StripeService} from '../services/StripeService';
import {PaymentService} from '../services/PaymentService';
import {InvitationCodesService} from "../services/InvitationCodesService";
import {Utils} from "../core/Utils";
import { LiveSession } from '../models/entities/LiveSession';
import { LiveSessionStatus } from '../models/entities/LiveSessionStatus';
import { WebRTCSession } from '../models/WebRTCSession';
import { WebRTCSessionStatus } from '../models/WebRTCSessionStatus';
import {GenericValidator, KeyRulesFor, RulesFor} from "../core/validator/GenericValidator";
import {z} from "zod";
import {VoIPNumberAllocationService} from "../services/VoIPNumberAllocationService";
import { PropertyFacilitiesUtils } from '../models/PropertyFacilities';
import { PropertyRulesUtils } from '../models/PropertyRules';

export class PropertyController {

    public static async getUserProperties(req: Request, res: Response): Promise<void> {
        let principal: IUser = req.principal;
        let properties = await PropertyService.getUserProperties(principal.id);
        res.json(properties);
    }

    public static async getPropertyById(req: Request, res: Response): Promise<void> {
        const propertyId = req.params.id;
        const property = await PropertyService.getProperty(propertyId);
        res.json(property);
    }

    public static async createProperty(req: Request, res: Response): Promise<void> {
        let principal: IUser = req.principal;
        const request: CreatePropertyRequest = req.body;
        let property = await PropertyService.createProperty(principal.id, request);

        let newEmptyProperty: IProperty = {
            userId: principal.id,
            country: 'ro',
            defaultLanguage: 'en',
            name: '',
            address: '',
            type: 'apartment',
            facilities: PropertyFacilitiesUtils.emptyFacilities(),
            rules: PropertyRulesUtils.emptyRules(),
            instructions: [],
            unprocessedDataVersion: 1,
            processedDataVersion: 0,
            propertyDataVersion: 0,
            processedData: [],
            totalCredits: 0,
            currentCycleCredits: 0,
            phoneAllocationStatus: 'no_allocation'
        } as unknown as IProperty;

        if(!(request as any).image) {
            (request as any).image = "mock data"
        }
        

        PropertyService.processPropertyFields(newEmptyProperty, request as Partial<IProperty>, property.id);
        res.json(property);
    }

    public static async getPropertyPhoneNumber(req: Request, res: Response): Promise<void> {
        let principal: IUser = req.principal;
        const propertyId = req.params.id;
        // TODO validate the property belongs to the user
        const foundNumber = await VoIPNumberAllocationService.getNumberAllocatedForProperty(propertyId);
        res.json(foundNumber?.phone || null);
    }

    public static async deleteProperty(req: Request, res: Response): Promise<void> {
        const propertyId = req.params.id;
        let principal: IUser = req.principal;
        const property: IProperty | null = await Property.findById(propertyId);
        if (!property) {
            res.status(404).json({ message: 'Property not found' });
        }
        if (property?.userId !== principal.id) {
            res.status(403).json({message: 'The property does not belong to you'})
        }
        await PropertyService.deleteProperty(propertyId);
        res.status(200).send();
    }

    public static async uploadThumbnail(req: Request, res: Response): Promise<void> {
        try {
            const principal: IUser = req.principal;
            const propertyId = req.params.id;
            const file = req.file; // For raw file uploads
            const urlFile = req.body.file;

            if (file) {
                // Handle file upload
                const updatedProperty = await PropertyService.updatePropertyImage(principal.id, propertyId, file);
                res.status(200).json(updatedProperty);
            } else if (typeof urlFile === 'string' && urlFile.startsWith('http')) {
                // Handle URL-based upload
                const updatedProperty = await PropertyService.updatePropertyImageFromUrl(principal.id, propertyId, urlFile);
                res.status(200).json(updatedProperty);
            } else {
                res.status(400).json({ message: 'Either a file or a valid image URL is required.' });
            }

        } catch (err) {
            console.error('Upload thumbnail failed:', err);
            res.status(500).json({ message: 'Failed to upload thumbnail.', error: err });
        }
    }


    public static async getPropertyCreditsWarningStatus(req: Request, res: Response): Promise<void> {
        const propertyId = req.params.id;
        const warningStatus = await PropertyService.getPropertyCreditsWarningStatus(propertyId);
        res.json(warningStatus);
    }

    public static async activatePropertyWithInvitationCode(req: Request, res: Response): Promise<void> {
        const propertyId = req.params.id;
        const { code } = req.body;
        Utils.requireNonNulls(propertyId, code);
        await PropertyService.activatePropertyWithInvitationCode(propertyId, code);
        res.status(200).send();
    }


    public static async patchProperty(req: Request, res: Response): Promise<void> {
            const principal: IUser = req.principal;
            const propertyId = req.params.id;
            const request: Partial<IProperty> = req.body;

            const property = await PropertyService.getProperty(propertyId);
            if (property.userId !== principal.id) {
                res.status(403).json({ message: 'Property does not belong to you' });
                return;
            }

            const validationRules: KeyRulesFor<IProperty> = {
                name: z.string().trim().min(3).max(256).optional(),
                address: z.string().trim().min(3).max(256).optional(),
                description: z.string().trim().max(2054).optional(),
            }
            GenericValidator.assertValid(request, validationRules);

            const updatedProperty = await PropertyService.patchProperty(propertyId, request);

            if (!updatedProperty) {
                res.status(404).json({ message: 'Property not found or access denied.' });
                return;
            }

            PropertyService.processPropertyFields(property, request, propertyId);

            res.status(200).json(updatedProperty);
    }

    static async assignPhoneNumber(req: Request, res: Response): Promise<void> {
        const { phoneNumber, code, propertyId } = req.body;

        if (!phoneNumber || !code || !propertyId) {
            res.status(400).json({ error: "Phone number, code, and propertyId are required." });
            return;
        }

        try {
            const check = await twilioClient.verify
                .v2.services(env.TWILIO_VERIFY_SERVICE_SID)
                .verificationChecks.create({ to: phoneNumber, code });

            if (check.status !== "approved") {
                res.status(503).json({ code: "INVALID_CODE" });
            }
            await PropertyService.assignPhoneNumber(propertyId, phoneNumber);
            res.status(200).send();
        } catch (error) {
            console.error("Check verification error:", error);
            res.status(503).json({ error: "Verification failed." });
        }
    }


}

import {IProperty, Property} from '../models/Property';
import {CreatePropertyRequest} from '../models/CreatePropertyRequest';
import {StoredFile} from '../models/StoredFile';
import {CloudStorage} from './CloudStorage';
import {VoIPNumberAllocationService} from "./VoIPNumberAllocationService";
import sharp from "sharp";
import {IInvitationCode, InvitationCode} from "../models/InvitationCode";
import {BusinessError} from "../errors/BusinessError";
import {UserSubscription, UserSubscriptionStatus} from "../models/UserSubscription";
import mongoose from "mongoose";
import {stripeInstance} from "./StripeService";
import Stripe from "stripe";
import PropertyFieldsProcessor from './PropertyFieldsProcessor';
import type { PropertyProcessedFieldData, PropertyProcessedDataFields } from '../models/PropertyProcessedData';

export class PropertyService {
    // credits in $
    private static CREDITS_WARNING_THRESHOLD = 25;

    public static async getProperty(id: string): Promise<IProperty> {
        const property = await Property.findById(id);
        if (!property) {
            throw new Error('Property not found');
        }
        return property;
    }

    public static getUserProperties(userId: string): Promise<IProperty[]> {
        return Property.find({userId: userId}).sort({createdAt: -1});
    }

    public static async activatePropertySubscription(propertyId: string) {
        let property: IProperty | null = await Property.findById(propertyId);
        if (!property) {
            throw new Error('Property not found');
        }
        if (property.subscriptionStatus !== UserSubscriptionStatus.Active) {
            property.subscriptionStatus = UserSubscriptionStatus.Active;
            property.currentCycleCredits = 0;
            property = await property.save();
        }
        const allocatedPhone = await VoIPNumberAllocationService.allocateNumberForProperty(property.id);

    }

    static async activatePropertyWithInvitationCode(propertyId: string, code: string) {
        const foundCode: IInvitationCode | null = await InvitationCode.findOne({code});
        if (!foundCode) {
            throw new BusinessError('INVALID_CODE');
        } else if (foundCode.used) {
            throw new BusinessError('CODE_USED');
        }
        const property: IProperty = (await Property.findById(propertyId))!;
        const expiryDate = new Date();
        expiryDate.setTime(expiryDate.getTime() + foundCode.duration);
        const sub = await UserSubscription.create({
            userId: property.userId,
            propertyId: property.id,
            stripeSubscriptionId: 'unset',
            validUntil: expiryDate.getTime(),
            status: 'active',
            type: 'invitation',
            startedAt: Date.now(),
        });
        await PropertyService.activatePropertySubscription(propertyId);
        foundCode.used = true;
        foundCode.userId = property.userId;
        foundCode.propertyId = property.id;
        await foundCode.save();

    }

    public static async createProperty(userId: string, request: CreatePropertyRequest): Promise<IProperty> {
        const property = await Property.create({
            userId: userId,
            country: 'ro',
            name: request.name,
            externalPropertyUrl: request.propertyUrl,
            address: request.address,
            type: 'apartment', // or choose based on other logic
            facilities: request.facilities,
            rules: request.rules,
            description: request.description,
            voipPhoneNumber: undefined,
            hostPhoneNumber: undefined,
            unprocessedDataVersion: 1,
            processedData: [],
        });

        // if (request.externalImageUrl) {
        //     property.thumbnail = await PropertyService.downloadAndSaveImage(request.externalImageUrl, property.id);
        //     await property.save();
        // }

        return property;
    }

    public static async updatePropertyImage(userId: string, propertyId: string, file: Express.Multer.File): Promise<IProperty> {
        const property: IProperty | null = await Property.findOne({ _id: propertyId, userId });
        if (!property) {
            throw new Error('Property not found or not owned by user');
        }
        if (property.thumbnail) {
            await CloudStorage.deleteFile(property.thumbnail.id);
        }
        try {
        // Save the new image to GCS
        const uniqueFilename = `${propertyId}_${Date.now()}_${file.originalname}`;

        const compressedBuffer = await sharp(file.buffer)
            .resize({ width: 600 })
            .webp({ quality: 80 })
            .toBuffer();

        const storedFile: StoredFile = await CloudStorage.saveFile(
            `properties/${uniqueFilename}`,
            compressedBuffer,
            file.mimetype
        );

        // Update property document
        property.thumbnail = storedFile;
            const x = property.validateSync();
            await property.save();
        } catch (err) {
            console.error('Image upload failed:', err);
            throw err;
        }

        return property;
    }

    public static async updatePropertyImageFromUrl(userId: string, propertyId: string, imageUrl: string): Promise<IProperty> {
        const property: IProperty | null = await Property.findOne({ _id: propertyId, userId });
        if (!property) {
            throw new Error('Property not found or not owned by user');
        }
        if (property.thumbnail) {
            await CloudStorage.deleteFile(property.thumbnail.id);
        }
        try {
            // Download and save the image from URL
            const storedFile = await PropertyService.downloadAndSaveImage(imageUrl, propertyId);

            // Update property document
            property.thumbnail = storedFile;
            await property.save();
        } catch (err) {
            console.error('Image upload from URL failed:', err);
            throw err;
        }

        return property;
    }

    static async downloadAndSaveImage(imageUrl: string, propertyId: string): Promise<StoredFile> {
        try {
            const response = await fetch(imageUrl);

            if (!response.ok) {
                throw new Error(`Failed to download image: ${response.statusText}`);
            }

            const contentType = response.headers.get('content-type') || 'application/octet-stream';
            const buffer = Buffer.from(await response.arrayBuffer());

            // Compress and optimize the image like we do for file uploads
            const compressedBuffer = await sharp(buffer)
                .resize({ width: 600 })
                .webp({ quality: 80 })
                .toBuffer();

            const uniqueFilename = `${propertyId}_${Date.now()}_from_url.webp`;
            const path = `properties/${uniqueFilename}`;

            const storedFile = await CloudStorage.saveFile(path, compressedBuffer, 'image/webp');
            return storedFile;
        } catch (err) {
            console.error('Image download/upload failed:', err);
            throw err;
        }
    }

    public static async patchProperty(propertyId: string, updates: Partial<IProperty>): Promise<IProperty | null> {
        const allowedFields = ['defaultLanguage', 'facilities', 'rules', 'instructions', 'country', 'externalPropertyUrl', 'name', 'address', 'description', 'hostPhoneNumber'];

        const updatePayload: Partial<IProperty> = {};
        for (const field of allowedFields) {
            if (updates[field as keyof IProperty] != null) {
                (updatePayload as any)[field as keyof IProperty] = updates[field as keyof IProperty]!;
            }
        }
        const updatedProperty = await Property.findOneAndUpdate(
            { _id: propertyId },
            { $set: updatePayload ,
              $inc: { unprocessedDataVersion: 1 }},  // Increment by 1
            { new: true }
        );

        return updatedProperty;
    }

    static async assignPhoneNumber(propertyId: string, phoneNumber: string): Promise<IProperty> {
        const property: IProperty | null = await Property.findById(propertyId);
        if (!property) {
            throw new Error('Property not found');
        }
        property.hostPhoneNumber = phoneNumber;
        return await property.save();
    }


    public static async processPropertyFields(oldPropertyData: IProperty, updates: Partial<IProperty>, propertyId: string): Promise<void> {

        // const property = await Property.findById(propertyId);
        // if (!property) {
        //     throw new Error('Property not found');
        // }

        const inputData: {fieldName: string, input: string}[] = [];


        for (const [field, fieldValue] of Object.entries(updates)) {
 
            if (JSON.stringify(updates[field as keyof IProperty]) !== JSON.stringify(oldPropertyData[field as keyof IProperty])) {
             
                if (typeof fieldValue === 'string') {
                   inputData.push({
                       fieldName: field as string,
                       input: fieldValue as string
                   });
               } else if (typeof fieldValue === 'object') {
                   for (const [subField, subfieldValue] of Object.entries(updates[field as keyof IProperty])) {

                    if (JSON.stringify(updates[field as keyof IProperty][subField]) !== JSON.stringify(oldPropertyData[field as keyof IProperty][subField])) {

                       if(typeof subfieldValue === 'string') {
                           inputData.push({
                               fieldName: subField as string,
                               input: subfieldValue as string
                           });
                       } else if (typeof subfieldValue === 'object') {
                           inputData.push({
                               fieldName: subField as string,
                               input: Object.values(subfieldValue!).join(', ')
                           });
                       }

                    }
                   }
                           // for (const subSubField of Object.keys(subField)) {
                           //     inputData.push({
                           //         fieldName: subField as string,
                           //         input 
                   }
            }
        }

        if(inputData.length > 0) {

          const processedData = await PropertyFieldsProcessor.processAllFields(inputData, { translate: true, cleanup: false });
          const mergedData = [...(oldPropertyData?.processedData || [])] as Record<PropertyProcessedDataFields, PropertyProcessedFieldData>[];
          
          processedData.forEach((item: Record<PropertyProcessedDataFields, PropertyProcessedFieldData>) => {
              const firstKey = Object.keys(item)[0] as PropertyProcessedDataFields;
  
              const existingIndex = mergedData.findIndex((value) => 
                  Object.keys(value)[0] === firstKey);
              
              if (existingIndex !== -1) {
                // Update existing item
                mergedData[existingIndex] = item;
              } else {
                // Add new item
                mergedData.push(item);
              }

          });
  
          // Now mergedData is a map from PropertyProcessedDataFields to PropertyProcessedData, 
          // and Object.values(mergedData) is of type PropertyProcessedData[]
          // Update the property with processed data
          await Property.findByIdAndUpdate(
              propertyId,
              {
                 $set: { processedData: mergedData },
                 $inc: { processedDataVersion: 1 }  // Increment by 1
            },
              { new: true }
          );
        }
    }



  // static async getPropertyAnalytics(
  //   propertyId: string,
  //   startDate: Date,
  //   endDate: Date
  // ): Promise<PropertyAnalytics> {
  //   const property = await Property.findById(propertyId);
  //   if (!property) {
  //     throw new Error('Property not found');
  //   }

  //   // Use property creation date as the earliest possible start date
  //   const propertyCreatedAt = (property as any).createdAt || new Date();
  //   const effectiveStartDate = startDate < propertyCreatedAt ? propertyCreatedAt : startDate;

  //   // Query sessions within the date range
  //   const liveSessions = await LiveSession.find({
  //     propertyId: propertyId,
  //     startedOn: {
  //       $gte: effectiveStartDate.getTime(),
  //       $lte: endDate.getTime()
  //     }
  //   });

  //   // Calculate summary
  //   const uniqueCallers = new Set(liveSessions.map(session => session.callerPhoneNumber));
  //   const summary: AnalyticsSummary = {
  //     totalCalls: liveSessions.length,
  //     totalRedirects: liveSessions.filter(session => session.status === LiveSessionStatus.REDIRECTED).length,
  //     totalSeconds: liveSessions.reduce((acc, session) => acc + session.duration, 0),
  //     totalCallers: uniqueCallers.size
  //   };

  //   // Calculate chart data
  //   const isSingleDay = endDate.getTime() - effectiveStartDate.getTime() <= 24 * 60 * 60 * 1000;
  //   const chartData: AnalyticsChartData[] = [];

  //   if (isSingleDay) {
  //     // Group by hours for single day
  //     for (let hour = 0; hour < 24; hour++) {
  //       const hourStart = new Date(effectiveStartDate);
  //       hourStart.setHours(hour, 0, 0, 0);
  //       const hourEnd = new Date(hourStart);
  //       hourEnd.setHours(hour + 1, 0, 0, 0);

  //       const hourSessions = liveSessions.filter(session => {
  //         const sessionDate = new Date(session.startedOn);
  //         return sessionDate >= hourStart && sessionDate < hourEnd;
  //       });

  //       chartData.push({
  //         date: `${hour.toString().padStart(2, '0')}:00`,
  //         PropertyA: hourSessions.length,
  //         PropertyB: hourSessions.reduce((acc, session) => acc + session.duration, 0)
  //       });
  //     }
  //   } else {
  //     // Group by days for multiple days
  //     const currentDate = new Date(effectiveStartDate);
  //     while (currentDate <= endDate) {
  //       const dayStart = new Date(currentDate);
  //       dayStart.setHours(0, 0, 0, 0);
  //       const dayEnd = new Date(dayStart);
  //       dayEnd.setDate(dayStart.getDate() + 1);

  //       const daySessions = liveSessions.filter(session => {
  //         const sessionDate = new Date(session.startedOn);
  //         return sessionDate >= dayStart && sessionDate < dayEnd;
  //       });

  //       chartData.push({
  //         date: currentDate.toISOString().split('T')[0], // YYYY-MM-DD format
  //         PropertyA: daySessions.length,
  //         PropertyB: daySessions.reduce((acc, session) => acc + session.duration, 0)
  //       });

  //       currentDate.setDate(currentDate.getDate() + 1);
  //     }
  //   }

  //   return {
  //     summary,
  //     chartData
  //   };
  // }

  // static async getPropertyWebAnalytics(
  //   propertyId: string,
  //   startDate: Date,
  //   endDate: Date
  // ): Promise<PropertyAnalytics> {
  //   const property = await Property.findById(propertyId);
  //   if (!property) {
  //     throw new Error('Property not found');
  //   }

  //   // Use property creation date as the earliest possible start date
  //   const propertyCreatedAt = (property as any).createdAt || new Date();
  //   const effectiveStartDate = startDate < propertyCreatedAt ? propertyCreatedAt : startDate;

  //   // Query sessions within the date range
  //   const webRTCSessions = await WebRTCSession.find({
  //     propertyId: propertyId,
  //     startedOn: {
  //       $gte: effectiveStartDate.getTime(),
  //       $lte: endDate.getTime()
  //     }
  //   });

  //   // Calculate summary - WebRTC sessions don't have caller phone numbers, so we count unique sessions
  //   const uniqueCallers = new Set(webRTCSessions.map(session => (session as any)._id.toString()));
  //   const summary: AnalyticsSummary = {
  //     totalCalls: webRTCSessions.length,
  //     totalRedirects: webRTCSessions.filter(session => session.status === WebRTCSessionStatus.REDIRECTED).length,
  //     totalSeconds: webRTCSessions.reduce((acc, session) => acc + session.duration, 0),
  //     totalCallers: uniqueCallers.size
  //   };

  //   // Calculate chart data
  //   const isSingleDay = endDate.getTime() - effectiveStartDate.getTime() <= 24 * 60 * 60 * 1000;
  //   const chartData: AnalyticsChartData[] = [];

  //   if (isSingleDay) {
  //     // Group by hours for single day
  //     for (let hour = 0; hour < 24; hour++) {
  //       const hourStart = new Date(effectiveStartDate);
  //       hourStart.setHours(hour, 0, 0, 0);
  //       const hourEnd = new Date(hourStart);
  //       hourEnd.setHours(hour + 1, 0, 0, 0);

  //       const hourSessions = webRTCSessions.filter(session => {
  //         const sessionDate = new Date(session.startedOn);
  //         return sessionDate >= hourStart && sessionDate < hourEnd;
  //       });

  //       chartData.push({
  //         date: `${hour.toString().padStart(2, '0')}:00`,
  //         PropertyA: hourSessions.length,
  //         PropertyB: hourSessions.reduce((acc, session) => acc + session.duration, 0)
  //       });
  //     }
  //   } else {
  //     // Group by days for multiple days
  //     const currentDate = new Date(effectiveStartDate);
  //     while (currentDate <= endDate) {
  //       const dayStart = new Date(currentDate);
  //       dayStart.setHours(0, 0, 0, 0);
  //       const dayEnd = new Date(dayStart);
  //       dayEnd.setDate(dayStart.getDate() + 1);

  //       const daySessions = webRTCSessions.filter(session => {
  //         const sessionDate = new Date(session.startedOn);
  //         return sessionDate >= dayStart && sessionDate < dayEnd;
  //       });

  //       chartData.push({
  //         date: currentDate.toISOString().split('T')[0], // YYYY-MM-DD format
  //         PropertyA: daySessions.length,
  //         PropertyB: daySessions.reduce((acc, session) => acc + session.duration, 0)
  //       });

  //       currentDate.setDate(currentDate.getDate() + 1);
  //     }
  //   }

  //   return {
  //     summary,
  //     chartData
  //   };
  // }

  // static async getPropertyCombinedAnalytics(
  //   propertyId: string,
  //   startDate: Date,
  //   endDate: Date
  // ): Promise<PropertyAnalytics> {
  //   const property = await Property.findById(propertyId);
  //   if (!property) {
  //     throw new Error('Property not found');
  //   }

  //   // Use property creation date as the earliest possible start date
  //   const propertyCreatedAt = property.createdAt || new Date();
  //   const effectiveStartDate = startDate < propertyCreatedAt ? propertyCreatedAt : startDate;

  //   // Query both types of sessions within the date range
  //   const [liveSessions, webRTCSessions] = await Promise.all([
  //     LiveSession.find({
  //       propertyId: propertyId,
  //       startedOn: {
  //         $gte: effectiveStartDate.getTime(),
  //         $lte: endDate.getTime()
  //       }
  //     }),
  //     WebRTCSession.find({
  //       propertyId: propertyId,
  //       startedOn: {
  //         $gte: effectiveStartDate.getTime(),
  //         $lte: endDate.getTime()
  //       }
  //     })
  //   ]);

  //   // Combine all sessions
  //   const allSessions = [...liveSessions, ...webRTCSessions];

  //   // Calculate summary
  //   const uniqueCallers = new Set(allSessions.map(session => session.callerPhoneNumber));
  //   const summary: AnalyticsSummary = {
  //     totalCalls: allSessions.length,
  //     totalRedirects: allSessions.filter(session =>
  //       session.status === LiveSessionStatus.REDIRECTED ||
  //       session.status === WebRTCSessionStatus.REDIRECTED
  //     ).length,
  //     totalSeconds: allSessions.reduce((acc, session) => acc + session.duration, 0),
  //     totalCallers: uniqueCallers.size
  //   };

  //   // Calculate chart data
  //   const isSingleDay = endDate.getTime() - effectiveStartDate.getTime() <= 24 * 60 * 60 * 1000;
  //   const chartData: AnalyticsChartData[] = [];

  //   if (isSingleDay) {
  //     // Group by hours for single day
  //     for (let hour = 0; hour < 24; hour++) {
  //       const hourStart = new Date(effectiveStartDate);
  //       hourStart.setHours(hour, 0, 0, 0);
  //       const hourEnd = new Date(hourStart);
  //       hourEnd.setHours(hour + 1, 0, 0, 0);

  //       const hourSessions = allSessions.filter(session => {
  //         const sessionDate = new Date(session.startedOn);
  //         return sessionDate >= hourStart && sessionDate < hourEnd;
  //       });

  //       chartData.push({
  //         date: `${hour.toString().padStart(2, '0')}:00`,
  //         PropertyA: hourSessions.length,
  //         PropertyB: hourSessions.reduce((acc, session) => acc + session.duration, 0)
  //       });
  //     }
  //   } else {
  //     // Group by days for multiple days
  //     const currentDate = new Date(effectiveStartDate);
  //     while (currentDate <= endDate) {
  //       const dayStart = new Date(currentDate);
  //       dayStart.setHours(0, 0, 0, 0);
  //       const dayEnd = new Date(dayStart);
  //       dayEnd.setDate(dayStart.getDate() + 1);

  //       const daySessions = allSessions.filter(session => {
  //         const sessionDate = new Date(session.startedOn);
  //         return sessionDate >= dayStart && sessionDate < dayEnd;
  //       });

  //       chartData.push({
  //         date: currentDate.toISOString().split('T')[0], // YYYY-MM-DD format
  //         PropertyA: daySessions.length,
  //         PropertyB: daySessions.reduce((acc, session) => acc + session.duration, 0)
  //       });

  //       currentDate.setDate(currentDate.getDate() + 1);
  //     }
  //   }

  //   return {
  //     summary,
  //     chartData
  //   };
  // }


    public static async getPropertyCreditsWarningStatus(propertyId: string): Promise<boolean> {
        const property = await Property.findById(propertyId);
        if (!property) {
            throw new Error('Property not found');
        }
        return property.currentCycleCredits > PropertyService.CREDITS_WARNING_THRESHOLD;
    }

    public static async deleteProperty(propertyId: string): Promise<void> {
        const property: IProperty | null = await Property.findById(propertyId);
        if (!property) {
            throw new Error('Property not found');
        }

        await VoIPNumberAllocationService.deallocateNumberForProperty(property.id);

        await this.stopAllSubscriptionsForProperty(propertyId);

        const archiveCollection = mongoose.connection.collection('deleted_properties');
        await archiveCollection.insertOne({
            ...property.toObject?.() ?? property, // ensure plain object
            _originalId: property._id,
            deletedAt: new Date(),
        });

        // Now delete the original
        await property.deleteOne();
    }

    private static async stopAllSubscriptionsForProperty(propertyId: string) {
        const subscriptions = (await UserSubscription.find({ propertyId })) || [];

        // End the subscriptions, idempotently
        for (const sub of subscriptions) {
            const stripeId = sub.stripeSubscriptionId;
            if (!stripeId) {
                // Still mark locally to prevent dangling active subs without a Stripe ref
                if (sub.status !== UserSubscriptionStatus.Ended) {
                    sub.status = UserSubscriptionStatus.Ended;
                    (sub as any).endedAt = (sub as any).endedAt ?? new Date();
                    await sub.save();
                }
                continue;
            }

            try {
                // Retrieve first to make cancellation idempotent
                const s = await stripeInstance.subscriptions.retrieve(stripeId);

                // Terminal states we consider already ended
                const terminal: Stripe.Subscription.Status[] = [
                    'canceled',
                    'incomplete_expired',
                    // optionally also treat 'unpaid' as terminal from a billing standpoint
                ];

                if (!terminal.includes(s.status)) {
                    // Cancel immediately; if you prefer end-of-period, use update({ cancel_at_period_end: true })
                    await stripeInstance.subscriptions.cancel(stripeId);
                }

                // Update local record idempotently
                if (sub.status !== UserSubscriptionStatus.Ended) {
                    sub.status = UserSubscriptionStatus.Ended;
                }
                (sub as any).endedAt = (sub as any).endedAt ?? new Date();
                await sub.save();
            } catch (err) {
                // If the subscription was already canceled/doesn't exist, mark locally and continue
                // (Optionally log `err` for observability)
                if (sub.status !== UserSubscriptionStatus.Ended) {
                    sub.status = UserSubscriptionStatus.Ended;
                }
                (sub as any).endedAt = (sub as any).endedAt ?? new Date();
                await sub.save();
            }
        }
    }


}

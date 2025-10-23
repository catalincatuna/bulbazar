"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Property = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const UserSubscription_1 = require("./UserSubscription");
const libs_1 = require("@bulbazar/libs");
const PropertySchema = new mongoose_1.Schema({
    userId: {
        type: String,
        ref: 'User',
        required: true
    },
    country: {
        type: String,
        required: true,
        trim: true,
        default: 'ro',
    },
    defaultLanguage: {
        type: String,
        required: true,
        default: libs_1.LanguageCode.EN,
    },
    externalPropertyUrl: {
        type: String,
        required: false,
        trim: true,
        lowercase: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['apartment'], // restrict to "apartment"
        required: true,
        trim: true
    },
    thumbnail: {
        type: Object, // you may use a more specific schema if StoredFile is defined as such
        required: false
    },
    facilities: {
        type: mongoose_1.Schema.Types.Mixed, // or define a dedicated Schema if needed
        required: true
    },
    rules: {
        type: mongoose_1.Schema.Types.Mixed, // or define a dedicated Schema if needed
        required: true
    },
    instructions: {
        type: mongoose_1.Schema.Types.Mixed, // or define a dedicated Schema if needed
        required: false
    },
    description: {
        type: String,
        required: false
    },
    phoneAllocationStatus: {
        type: String,
        enum: ['no_allocation', 'allocated', 'waiting_allocation'],
        default: 'no_allocation',
        required: true
    },
    hostPhoneNumber: {
        type: String,
        required: false,
        trim: true
    },
    unprocessedDataVersion: {
        type: Number,
        required: false,
        trim: true
    },
    processedDataVersion: {
        type: Number,
        required: false,
        trim: true
    },
    processedData: {
        type: mongoose_1.Schema.Types.Mixed, // or define a dedicated Schema if needed
        required: false
    },
    //  Subscription fields
    subscriptionStatus: {
        type: String,
        enum: Object.values(UserSubscription_1.UserSubscriptionStatus),
        default: undefined,
        required: false
    },
    subscriptionStartedAt: {
        type: Number,
        required: false
    },
    subscriptionEndedAt: {
        type: Number,
        required: false
    }
}, {
    timestamps: true,
    minimize: false, // otherwise empty objects like rules would be not saved at all
});
PropertySchema.index({ userId: 1, createdOn: -1 });
exports.Property = mongoose_1.default.model('Property', PropertySchema);

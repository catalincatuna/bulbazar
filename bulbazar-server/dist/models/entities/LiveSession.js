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
exports.LiveSession = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const LiveSessionStatus_1 = require("./LiveSessionStatus");
// Create a schema for CallPropertyContext
const CallPropertyContextSchema = new mongoose_1.Schema({
    propertyName: { type: String, required: true },
    propertyAddress: { type: String, required: true },
    userInstructions: { type: [String], required: true },
    hostPhoneNumber: { type: String, required: true }
});
const LiveSessionSchema = new mongoose_1.Schema({
    propertyId: {
        type: String,
        required: true,
        trim: true
    },
    propertyContext: {
        type: CallPropertyContextSchema,
        required: true
    },
    calledPhoneNumber: {
        type: String,
        required: false,
        trim: true
    },
    callerPhoneNumber: {
        type: String,
        required: false,
        trim: true
    },
    status: {
        type: String,
        enum: Object.values(LiveSessionStatus_1.LiveSessionStatus),
        required: true
    },
    startedOn: {
        type: Number,
        required: true
    },
    endedOn: {
        type: Number,
        required: false
    },
    duration: {
        type: Number,
        required: true
    },
    credits: {
        type: Number,
        required: true
    },
    transcription: {
        type: [Object],
        required: true
    }
}, {
    timestamps: true
});
LiveSessionSchema.index({ propertyId: 1 });
exports.LiveSession = mongoose_1.default.model('LiveSession', LiveSessionSchema, 'live_session');

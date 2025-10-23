"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectToMongoose = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("./env");
const connectToMongoose = async () => {
    const uri = env_1.env.MONGO_URI || 'mongodb://localhost:27017';
    await mongoose_1.default.connect(uri);
    console.log('✅ Connected to MongoDB with Mongoose on ' + uri);
};
exports.connectToMongoose = connectToMongoose;

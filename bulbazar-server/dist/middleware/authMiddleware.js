"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const env_1 = require("../config/env");
// List of public routes that don't require authentication
const publicRoutes = [
    '/api/auth/login',
    '/api/auth/oauth-login',
    '/api/auth/register',
    '/api/auth/forgot-password',
    '/api/auth/reset-password',
    '/api/property/updateProperty',
    '/api/model/getSession',
    '/api/twilio/twiml',
    '/api/twilio/redirect',
];
const authenticateToken = async (req, res, next) => {
    if (req.method === 'OPTIONS') {
        return next(); // Skip token check for CORS preflight requests
    }
    // Check if the current route is in the public routes list
    if (req.path.startsWith('/api/public') || publicRoutes.includes(req.path)) {
        return next();
    }
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            res.status(401).json({ message: 'Access denied. No token provided.' });
            console.log('Access denied. No token provided.');
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET || 'your-secret-key');
        const user = await User_1.User.findById(decoded.userId);
        if (!user) {
            res.status(404).json({ message: 'User not found.' });
            console.log('User not found.');
            return;
        }
        req.principal = user;
        next();
    }
    catch (error) {
        console.log(error);
        res.status(401).json({ message: 'Invalid token.' });
        return;
    }
};
exports.authenticateToken = authenticateToken;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityUtils = void 0;
class SecurityUtils {
    static assertIsAdmin(principal) {
        if (!principal?.isAdmin) {
            throw new Error("Permission Denied");
        }
    }
    static assertAdminRequest(req) {
        const principal = req.principal;
        SecurityUtils.assertIsAdmin(principal);
    }
}
exports.SecurityUtils = SecurityUtils;

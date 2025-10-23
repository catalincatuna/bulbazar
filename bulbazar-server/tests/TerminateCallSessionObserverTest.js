"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// testTerminateCall.ts
const readline_1 = __importDefault(require("readline"));
const libs_1 = require("@bulbazar/libs");
const observer = new libs_1.TerminateCallSessionMonitor({
    idleTimeoutMs: 10000, // 10s no activity
    noUserResponseMs: 5000, // 5s after assistant speaks
    maxCallDurationMs: 20000, // 20s total
    evalIntervalMs: 1000,
});
console.log("=== WebRTC Termination Policy Test ===");
console.log("Controls:");
console.log("  q -> simulate inbound (user speaks)");
console.log("  w -> simulate outbound (assistant speaks)");
console.log("  x -> exit manually");
console.log("--------------------------------------");
observer
    .onDecision("stop_call", ({ reason, at_ms }) => {
    console.log(`\n⚠️  CALL SHOULD END: reason=${reason}, at=${at_ms}`);
    console.log("Exiting...");
    process.exit(0);
});
observer.start();
console.log("✅ Call started");
const rl = readline_1.default.createInterface({
    input: process.stdin,
    output: process.stdout,
});
rl.on("line", (line) => {
    const now = new Date().toLocaleTimeString();
    switch (line.trim()) {
        case "q":
            console.log(`[${now}] Inbound: user said something`);
            observer.handleInboundMessage("hi from user");
            break;
        case "w":
            console.log(`[${now}] Outbound: assistant finished speaking`);
            observer.handleOutboundMessage("hi from assistant");
            break;
        case "x":
            console.log("Exiting manually...");
            process.exit(0);
            break;
        default:
            console.log("Type q (inbound), w (outbound), x (exit).");
    }
});

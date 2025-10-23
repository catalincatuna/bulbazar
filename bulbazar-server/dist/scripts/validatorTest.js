"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// validatorTest.ts
const zod_1 = require("zod");
const GenericValidator_1 = require("../core/validator/GenericValidator");
// PATCH-style rules (top-level fields optional)
const rules /* Rules for Partial<IProperty> */ = {
    name: zod_1.z.string().trim().min(3).max(60).optional(),
    address: zod_1.z.string().trim().min(3).max(120).optional(),
    description: zod_1.z.string().trim().max(1000).optional(),
    // You can leave out "country" to demonstrate strict blocking of unknown fields
};
// Some sample payloads
const okPayload = {
    name: "Sunset Loft",
    address: "Strada Exemplu 12",
    description: "Nice place.",
};
const badPayload = {
    name: "x", // too short
    address: "", // too short
    description: "ok",
    unknown: 123, // should be rejected if strict
};
const partialPayload = {
    description: "Only this should update",
};
// Helper to pretty-print results
function print(label, val) {
    console.log(`\n=== ${label} ===`);
    console.dir(val, { depth: null });
}
async function run() {
    // 1) Collect errors (never throws)
    const res1 = GenericValidator_1.GenericValidator.validate(okPayload, rules, {
        partial: true,
        strict: true, // reject keys not listed in "rules"
    });
    print("validate(okPayload)", res1);
    const res2 = GenericValidator_1.GenericValidator.validate(badPayload, rules, {
        partial: true,
        strict: true,
    });
    print("validate(badPayload)", res2); // expect ok:false + issues for name/address + unknown
    const res3 = GenericValidator_1.GenericValidator.validate(partialPayload, rules, {
        partial: true,
        strict: true,
    });
    print("validate(partialPayload)", res3); // should be ok:true
    // 2) Throwing variant (middleware-friendly)
    try {
        const data = GenericValidator_1.GenericValidator.assertValid(badPayload, rules, {
            partial: true,
            strict: true,
        });
        print("assert(badPayload) data", data); // won't reach here
    }
    catch (e) {
        if (e instanceof GenericValidator_1.ValidationError) {
            print("assert(badPayload) caught ValidationError. issues:", e.issues);
        }
        else {
            console.error(e);
        }
    }
}
run().catch(console.error);

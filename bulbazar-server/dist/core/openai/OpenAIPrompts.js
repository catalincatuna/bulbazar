"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractDescriptionPrompt = exports.extractAddressPrompt = exports.extractPoliciesPrompt = exports.extractFacilitiesPrompt = void 0;
const extractFacilitiesPrompt = (type) => {
    return `
    Trebuie sa extragi toate facilitatile disponibile pentru un hotel si sa populezi un JSON valid fara markdown sau alte caractere.
    
    IMPORTANT: Returneaza DOAR JSON-ul valid, fara text suplimentar, fara markdown, fara explicatii.
    
    Fiecare facilitate trebuie sa aiba structura: {"enabled": true/false, "description": "text"}
    Pentru "beds" foloseste un array de string-uri: ["bed1", "bed2"]
    
    Returneaza doar JSON-ul in acest format exact:
    ${type}
    
    Exemplu de format corect:
    {
      "parking": {"enabled": true, "description": "Parking gratuit"},
      "wifi": {"enabled": true, "description": "WiFi gratuit"},
      "beds": ["pat matrimonial", "canapea extensibila"]
    }
    `;
};
exports.extractFacilitiesPrompt = extractFacilitiesPrompt;
const extractPoliciesPrompt = (type) => {
    return `
    Trebuie sa extragi toate politicile disponibile pentru un hotel si sa populezi un JSON valid fara markdown sau alte caractere.
    
    IMPORTANT: Returneaza DOAR JSON-ul valid, fara text suplimentar, fara markdown, fara explicatii.
    
    Pentru campurile boolean (smokingAllowed, partiesAllowed, petsAllowed) foloseste true/false, nu string-uri.
    Pentru campurile text (checkin, checkout, parking, paymentOptions, quietHours) foloseste string-uri sau string gol "".
    
    Returneaza doar JSON-ul in acest format exact:
    ${type}
    
    Exemplu de format corect:
    {
      "checkin": "14:00",
      "checkout": "11:00", 
      "parking": "Parking gratuit",
      "smokingAllowed": false,
      "paymentOptions": "Card, numerar",
      "partiesAllowed": false,
      "petsAllowed": true,
      "quietHours": "22:00-08:00"
    }
    `;
};
exports.extractPoliciesPrompt = extractPoliciesPrompt;
const extractAddressPrompt = () => {
    return `
    Trebuie sa extragi adresa completa a hotelului.
    Returneaza doar adresa fara alte texte.
    `;
};
exports.extractAddressPrompt = extractAddressPrompt;
const extractDescriptionPrompt = () => {
    return `
    Returneaza rezumatul descrierii apartamentului fara alte texte.
    `;
};
exports.extractDescriptionPrompt = extractDescriptionPrompt;

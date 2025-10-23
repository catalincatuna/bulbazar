export interface TwimlQueryParams {
    CallSid: string; // call id
    From: string; // caller number
    FromCountry: string; // caller country
    To: string; // twilio number where the call was done
    ToState: string;
    ToCountry: string;
    Called: string; // twilio number where the call was done
    CalledState: string;
    CalledCountry: string;
    CallerCountry: string;
}
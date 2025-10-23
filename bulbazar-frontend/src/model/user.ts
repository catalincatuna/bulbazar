export interface User {
    id: string;
    email: string;
    name: string;
    isAdmin: boolean;
    trialSecondsLeft: number;
    emailConfirmed: boolean;

    googleProfile?: any;
    facebookProfile?: any;
}
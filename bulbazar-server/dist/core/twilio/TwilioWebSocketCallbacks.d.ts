import { TwilioConnectionParams } from "./TwilioConnectionParams";
export interface TwilioWebSocketCallbacks {
    onStart?: (params: TwilioConnectionParams) => void;
    onMedia?: (msg: any) => void;
    onClose?: (msg?: any) => void;
}

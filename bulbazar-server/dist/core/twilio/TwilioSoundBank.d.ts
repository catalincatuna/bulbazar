import { TwilioSound } from './TwilioSound';
export declare class TwilioSoundBank {
    private static loaded;
    private static sounds;
    static load(): void;
    static get(name: TwilioSound): Buffer;
}

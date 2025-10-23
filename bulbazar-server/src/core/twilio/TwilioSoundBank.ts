import * as fs from 'fs';
import * as path from 'path';
import { TwilioSound } from './TwilioSound';

export class TwilioSoundBank {
    private static loaded = false;
    private static sounds = new Map<TwilioSound, Buffer>();

    static load() {
        const map: Record<TwilioSound, string> = {
            [TwilioSound.Ring]: './assets/sounds/raw/ring.ulaw'
        };
        if (this.loaded) return;
        for (const key of Object.keys(map) as (keyof typeof map)[]) {
            const p = path.resolve(map[key]);
            this.sounds.set(key as TwilioSound, fs.readFileSync(p));
        }
        this.loaded = true;
    }

    static get(name: TwilioSound): Buffer {
        const buf = this.sounds.get(name);
        if (!buf) throw new Error(`Sound not loaded: ${name}`);
        return buf;
    }
}

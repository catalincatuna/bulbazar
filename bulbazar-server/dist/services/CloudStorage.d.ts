import { Readable } from 'stream';
import { StoredFile } from '../models/StoredFile';
export declare class CloudStorage {
    static saveFile(path: string, buffer: Buffer, contentType: string): Promise<StoredFile>;
    static saveStream(path: string, stream: Readable, contentType?: string): Promise<StoredFile>;
    static deleteFile(path: string): Promise<void>;
    static delete(storedFile: StoredFile): Promise<void>;
}

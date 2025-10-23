"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloudStorage = void 0;
// services/CloudStorage.ts
const storage_1 = require("@google-cloud/storage");
const env_1 = require("../config/env");
const storage = new storage_1.Storage({}); // uses GOOGLE_APPLICATION_CREDENTIALS env var
const bucketName = env_1.env.GOOGLE_CLOUD_BUCKET_NAME;
const GOOGLE_BASE_URL = 'https://storage.googleapis.com';
class CloudStorage {
    static async saveFile(path, buffer, contentType) {
        const bucket = storage.bucket(bucketName);
        const file = bucket.file(path);
        await file.save(buffer, {
            metadata: { contentType: contentType },
            resumable: false
        });
        return {
            id: path,
            url: `${GOOGLE_BASE_URL}/${bucketName}/${path}`,
            filename: file.name,
            properties: { size: buffer.length, contentType: contentType || 'application/octet-stream' },
        };
    }
    static async saveStream(path, stream, contentType) {
        const bucket = storage.bucket(bucketName);
        const file = bucket.file(path);
        const writeStream = file.createWriteStream({
            metadata: { contentType },
            resumable: false
        });
        return new Promise((resolve, reject) => {
            stream.pipe(writeStream)
                .on('error', reject)
                .on('finish', async () => {
                resolve({
                    id: path,
                    url: `${GOOGLE_BASE_URL}/${bucketName}/${path}`,
                    filename: file.name,
                    properties: { size: -1, contentType: contentType || 'application/octet-stream' },
                });
            });
        });
    }
    static async deleteFile(path) {
        const bucket = storage.bucket(bucketName);
        await bucket.file(path).delete({ ignoreNotFound: true });
    }
    static async delete(storedFile) {
        if (!storedFile) {
            return;
        }
        const fileId = storedFile.id;
        const bucket = storage.bucket(bucketName);
        const file = bucket.file(fileId);
        try {
            await file.delete();
            console.log(`Deleted file from GCS: ${fileId}`);
        }
        catch (error) {
            if (error.code === 404) {
                console.warn(`File not found in GCS: ${fileId}`);
            }
            else {
                console.error(`Failed to delete file from GCS:`, error);
                throw error;
            }
        }
    }
}
exports.CloudStorage = CloudStorage;

import * as crypto from "crypto";
import {Transform} from "stream";
import {StreamingDecryption, StreamingEncryption} from "../StreamingAes";

const KEY = crypto.randomBytes(32);

const run = (stream: Transform, input: Buffer, chunkSize: number): Promise<Buffer> =>
    new Promise((resolve, reject) => {
        const output: Buffer[] = [];
        stream.on("data", (chunk) => output.push(chunk));
        stream.on("end", () => resolve(Buffer.concat(output)));
        stream.on("error", reject);
        for (let i = 0; i < input.length; i += chunkSize) {
            stream.write(input.slice(i, i + chunkSize));
        }
        stream.end();
    });

//The document header is stripped before the decryption stream sees the data, so leave it empty
const encrypt = (data: Buffer) => run(new StreamingEncryption(KEY, Buffer.alloc(0)).getEncryptionStream(), data, 7);
const decrypt = (data: Buffer, chunkSize: number) => run(new StreamingDecryption(KEY).getDecryptionStream(), data, chunkSize);

describe("UNIT StreamingAes", () => {
    test.each([0, 1, 15, 16, 17, 100])("roundtrips %d bytes", async (length) => {
        const data = crypto.randomBytes(length);
        const encrypted = await encrypt(data);
        for (const chunkSize of [1, 13, encrypted.length]) {
            expect(await decrypt(encrypted, chunkSize)).toEqual(data);
        }
    });

    test("fails when short data was changed", async () => {
        const encrypted = await encrypt(Buffer.from("short"));
        for (let i = 0; i < encrypted.length; i++) {
            const changed = Buffer.from(encrypted);
            changed[i] ^= 1;
            await expect(decrypt(changed, changed.length)).rejects.toThrow("failed to authenticate");
        }
    });

    test("fails when short data was cut off", async () => {
        const encrypted = await encrypt(Buffer.from("short"));
        for (let length = 0; length < encrypted.length; length++) {
            await expect(decrypt(encrypted.slice(0, length), encrypted.length)).rejects.toThrow();
        }
    });
});

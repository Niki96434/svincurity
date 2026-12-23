import { Buffer } from 'node:buffer';
import fs from 'node:fs/promises';

export async function fileReader() {
  try {
    const pathToUploads = './../uploads/';
    const files = await fs.readdir(pathToUploads);

    for (let file of files) {
      const buffer = Buffer.alloc(16384);
      const result = await fs.readFile(pathToUploads + file, { buffer });
      console.log(result.toString('utf-8'));
    }
  } catch (err) {
    console.error(err);
  }
}

fileReader();

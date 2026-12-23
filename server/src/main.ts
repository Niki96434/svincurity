import express, { type Express, type Request, type Response } from 'express';
import fs from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import path from 'node:path';

const app: Express = express();
const port = 3000;
const pathToUploads = path.resolve(import.meta.dirname, '..', 'uploads');

app.get('/api/uploads', async (req: Request, res: Response) => {
  const files = await fs.readdir(pathToUploads);
  res.status(200).json({ files });
});

app.get('/api/uploads/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const files = await fs.readdir(pathToUploads);
  const fileById = files.find((file) => files.indexOf(file) === id);
  res.status(200).json({ file: fileById });
  return;
});

app.post('/api/uploads', (req: Request, res: Response) => {
  const filename = req.headers['x-filename'];
  let chunks: Buffer[] = [];
  req
    .on('data', (chunk: Buffer) => chunks.push(chunk))
    .on('error', () => {
      if (!res.headersSent)
        res.status(500).json({ error: 'Upload stream error' });
    })
    .on('end', async () => {
      try {
        await fs.writeFile(
          pathToUploads + '/' + filename,
          Buffer.concat(chunks),
        );
        res.status(201).json({ filename });
      } catch (err) {
        res.status(500).json({ error: 'Failed to save file' });
      }
    });
});

app.listen(port, () => {
  console.error(`Server is running on port ${port}`);
});

import express, { type Express, type Request, type Response } from 'express';
import fs from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import path from 'node:path';
import cors from 'cors';

const app: Express = express();
const port = 3000;
const pathToUploads = path.resolve(import.meta.dirname, '..', 'uploads');

app.use(cors());

app.get('/api/uploads', async (req: Request, res: Response) => {
  const files = await fs.readdir(pathToUploads);
  res.status(200).json({ files });
});

app.get('/api/uploads/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const files = await fs.readdir(pathToUploads);
  const fileById = files.find((file) => files.indexOf(file) === id);

  if (req.query.raw === '1') {
    const name = String(req.query.name ?? fileById ?? '');
    try {
      const data = await fs.readFile(pathToUploads + '/' + name);
      res.status(200).type('text/plain').send(data);
    } catch {
      res.status(404).json({ error: 'Not found' });
    }
    return;
  }

  res.status(200).json({ file: fileById });
});

app.post('/api/uploads', (req: Request, res: Response) => {
  const filename = req.headers['x-filename'];
  /*
  // исправление уязвимости:
  убрать ../ в имени при загрузке
  const name = path.basename(filename)
  if (!name || !/^[\w.-]+$/.test(name)) {
    return res.status(400).json({ error: 'Bad filename' });
  }
  */
  let chunks: Buffer[] = [];
  req
    .on('data', (chunk: Buffer) => chunks.push(chunk))
    .on('error', () => {
      if (!res.headersSent)
        res.status(500).json({ error: 'Upload stream error' });
    })
    .on('end', async () => {
      try {
        /*
          // исправление уязвимости:
          const target = path.resolve(pathToUploads, name);
          if (!target.startsWith(pathToUploads + path.sep)) { // проверка на путь к файлу (должен содержать директорию /uploads)
            return res.status(400).json({ error: 'Path traversal' });
          }
          await fs.writeFile(
          target,
          Buffer.concat(chunks),
        );
          res.status(201).json({ name });
    */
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

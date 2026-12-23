import express, { type Express, type Request, type Response } from "express";
import fs from 'node:fs/promises'

const app: Express =  express()
const port = 3000
const pathToUploads = './../uploads/'

app.get('/api/uploads', async (req: Request, res: Response)=> {
    const files = await fs.readdir(pathToUploads)
    res.status(200).json({ files })
})

app.get('/api/uploads/:id', async (req: Request, res: Response)=> {
  const id = Number(req.params.id)
  const files = await fs.readdir(pathToUploads)
  const fileById = files.find((file) => files.indexOf(file) === id)
  res.status(200).json({ file: fileById })
  return
})

app.post('/api/uploads', (req: Request, res: Response) => {
  // загружать все форматы файлов и выполнять их
})

app.listen(port, () => {
  console.error(`Server is running on port ${port}`)
})

import express, { type Express, type Request, type Response } from "express";

const app: Express =  express()
const port = 3000

app.get('/api/uploads', (req: Request, res: Response)=> {
    // получить все файлы в веб-папке
})

app.get('/api/uploads/:id', (req: Request, res: Response)=> {
  // получить файл по айди
})

app.post('/api/uploads', (req: Request, res: Response) => {
  // загружать все форматы файлов и выполнять их
})

app.listen(port, () => {
  console.error(`Server is running on port ${port}`)
})

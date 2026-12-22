import express, { type Express, type Request, type Response } from "express";

const app: Express =  express()
const port = 3000

app.get('/', (req: Request, res: Response)=> {
  res.send('Hello world')
})

app.listen(port, () => {
  console.error(`Server is running on port ${port}`)
})

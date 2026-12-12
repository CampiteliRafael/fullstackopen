require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')

const app = express()

app.use(express.json())

const blogSchema = new mongoose.Schema({
  title: String,
  author: String,
  url: String,
  likes: Number,
})

const Blog = mongoose.model('Blog', blogSchema)

app.get('/api/blogs', async (request, response) => {
  const blogs = await Blog.find({})
  response.json(blogs)
})

const start = async () => {
  const mongoUri = process.env.MONGODB_URI

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in the environment')
  }

  await mongoose.connect(mongoUri)

  const port = process.env.PORT || 3003

  app.listen(port, () => {
    console.log(`Server running on port ${port}`)
  })
}

start().catch((error) => {
  console.error('Failed to start the application:', error.message)
  process.exit(1)
})

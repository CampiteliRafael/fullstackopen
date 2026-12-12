const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const middleware = require('../utils/middleware')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', {
    username: 1,
    name: 1,
  })

  response.json(blogs)
})

blogsRouter.post('/', middleware.userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body

  const blog = new Blog({
    title,
    author,
    url,
    likes,
    user: request.user._id,
  })

  const savedBlog = await blog.save()
  request.user.blogs = request.user.blogs.concat(savedBlog._id)
  await request.user.save()

  response.status(201).json(savedBlog)
})

blogsRouter.put('/:id', async (request, response) => {
  const allowedFields = ['title', 'author', 'url', 'likes']
  const updates = Object.fromEntries(
    Object.entries(request.body).filter(([key, value]) =>
      allowedFields.includes(key) && value !== undefined
    )
  )

  if (Object.keys(updates).length === 0) {
    return response.status(400).json({ error: 'no valid fields to update' })
  }

  const updatedBlog = await Blog.findByIdAndUpdate(
    request.params.id,
    updates,
    { new: true, runValidators: true }
  )

  if (!updatedBlog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  response.json(updatedBlog)
})

blogsRouter.delete('/:id', middleware.userExtractor, async (request, response) => {
  const blog = await Blog.findById(request.params.id)

  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  if (!blog.user || blog.user.toString() !== request.user._id.toString()) {
    return response.status(403).json({
      error: 'only the creator can delete this blog',
    })
  }

  await Blog.findByIdAndDelete(request.params.id)
  request.user.blogs = request.user.blogs.filter(
    (blogId) => blogId.toString() !== blog._id.toString()
  )
  await request.user.save()

  response.status(204).end()
})

module.exports = blogsRouter

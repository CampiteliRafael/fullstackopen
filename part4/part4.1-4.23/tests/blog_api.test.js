const { before, after, beforeEach, describe, test } = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const supertest = require('supertest')
const app = require('../backend/app')
const Blog = require('../backend/models/blog')
const User = require('../backend/models/user')
const { SECRET } = require('../backend/utils/config')
const {
  testDatabaseAvailable,
  connectToDatabase,
  closeDatabase,
  clearDatabase,
} = require('./test_helper')

const api = supertest(app)

describe('Blog API', { skip: !testDatabaseAvailable }, () => {
  let owner
  let ownerToken

  before(async () => {
    await connectToDatabase()
  })

  after(async () => {
    await closeDatabase()
  })

  beforeEach(async () => {
    await clearDatabase()

    const passwordHash = await bcrypt.hash('secret', 10)
    owner = await new User({
      username: 'blog-owner',
      name: 'Blog Owner',
      passwordHash,
    }).save()

    ownerToken = jwt.sign({
      username: owner.username,
      id: owner._id.toString(),
    }, SECRET, { expiresIn: '1h' })
  })

  const createBlog = async (token = ownerToken, blog = {}) => {
    const newBlog = {
      title: 'A blog title',
      author: 'A blog author',
      url: 'https://example.com/blog',
      likes: 5,
      ...blog,
    }

    return api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
  }

  test('returns blogs as JSON and an empty list when no blogs exist', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.deepStrictEqual(response.body, [])
  })

  test('creates a blog for the authenticated user', async () => {
    const response = await createBlog().expect(201)

    assert.strictEqual(response.body.title, 'A blog title')
    assert.strictEqual(response.body.author, 'A blog author')
    assert.strictEqual(response.body.likes, 5)
    assert.strictEqual(response.body.user, owner._id.toString())

    const blogs = await Blog.find({})
    assert.strictEqual(blogs.length, 1)
  })

  test('returns the correct number of blogs in the list', async () => {
    await createBlog().expect(201)
    await createBlog(ownerToken, {
      title: 'Another blog',
      url: 'https://example.com/another',
    }).expect(201)

    const response = await api.get('/api/blogs').expect(200)

    assert.strictEqual(response.body.length, 2)
  })

  test('uses id instead of _id in blog responses', async () => {
    const response = await createBlog().expect(201)

    assert.ok(response.body.id)
    assert.strictEqual(response.body._id, undefined)
    assert.strictEqual(response.body.__v, undefined)
  })

  test('defaults likes to zero when likes is omitted', async () => {
    const response = await createBlog(ownerToken, { likes: undefined }).expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  test('rejects a blog without a title', async () => {
    const response = await createBlog(ownerToken, { title: undefined }).expect(400)

    assert.ok(response.body.error)
  })

  test('rejects a blog without a URL', async () => {
    const response = await createBlog(ownerToken, { url: undefined }).expect(400)

    assert.ok(response.body.error)
  })

  test('rejects blog creation when no token is provided', async () => {
    await api
      .post('/api/blogs')
      .send({
        title: 'Unauthorized blog',
        author: 'Unknown',
        url: 'https://example.com/unauthorized',
      })
      .expect(401)
  })

  test('allows blog listing without a token and populates the creator', async () => {
    await createBlog().expect(201)

    const response = await api.get('/api/blogs').expect(200)

    assert.strictEqual(response.body.length, 1)
    assert.deepStrictEqual(response.body[0].user, {
      username: owner.username,
      name: owner.name,
      id: owner._id.toString(),
    })
  })

  test('deletes a blog when requested by its creator', async () => {
    const created = await createBlog().expect(201)

    await api
      .delete(`/api/blogs/${created.body.id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(204)

    assert.strictEqual(await Blog.countDocuments({}), 0)
  })

  test('does not allow another user to delete the blog', async () => {
    const created = await createBlog().expect(201)
    const passwordHash = await bcrypt.hash('secret', 10)
    const otherUser = await new User({
      username: 'another-user',
      passwordHash,
    }).save()
    const otherToken = jwt.sign({
      username: otherUser.username,
      id: otherUser._id.toString(),
    }, SECRET)

    await api
      .delete(`/api/blogs/${created.body.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403)

    assert.strictEqual(await Blog.countDocuments({}), 1)
  })

  test('does not allow deleting a blog without a token', async () => {
    const created = await createBlog().expect(201)

    await api.delete(`/api/blogs/${created.body.id}`).expect(401)
  })

  test('updates blog information', async () => {
    const created = await createBlog().expect(201)

    const response = await api
      .put(`/api/blogs/${created.body.id}`)
      .send({ likes: 25 })
      .expect(200)

    assert.strictEqual(response.body.likes, 25)
  })

  test('returns 404 when updating a blog that does not exist', async () => {
    await api
      .put('/api/blogs/507f1f77bcf86cd799439011')
      .send({ likes: 25 })
      .expect(404)
  })
})

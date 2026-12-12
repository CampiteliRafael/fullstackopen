const { before, after, beforeEach, describe, test } = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcryptjs')
const supertest = require('supertest')
const app = require('../backend/app')
const User = require('../backend/models/user')
const Blog = require('../backend/models/blog')
const {
  testDatabaseAvailable,
  connectToDatabase,
  closeDatabase,
  clearDatabase,
} = require('./test_helper')

const api = supertest(app)

describe('User API', { skip: !testDatabaseAvailable }, () => {
  before(async () => {
    await connectToDatabase()
  })

  after(async () => {
    await closeDatabase()
  })

  beforeEach(async () => {
    await clearDatabase()
  })

  test('creates a user and stores a password hash instead of the password', async () => {
    const response = await api
      .post('/api/users')
      .send({
        username: 'new-user',
        name: 'New User',
        password: 'secret',
      })
      .expect(201)

    assert.strictEqual(response.body.username, 'new-user')
    assert.strictEqual(response.body.passwordHash, undefined)

    const userInDatabase = await User.findOne({ username: 'new-user' })
    assert.ok(userInDatabase.passwordHash)
    assert.notStrictEqual(userInDatabase.passwordHash, 'secret')
    assert.strictEqual(await bcrypt.compare('secret', userInDatabase.passwordHash), true)
  })

  test('returns users without password hashes', async () => {
    await api
      .post('/api/users')
      .send({
        username: 'listed-user',
        name: 'Listed User',
        password: 'secret',
      })
      .expect(201)

    const response = await api.get('/api/users').expect(200)

    assert.strictEqual(response.body.length, 1)
    assert.strictEqual(response.body[0].username, 'listed-user')
    assert.strictEqual(response.body[0].passwordHash, undefined)
  })

  test('rejects a user without a username', async () => {
    const response = await api
      .post('/api/users')
      .send({ name: 'Missing username', password: 'secret' })
      .expect(400)

    assert.ok(response.body.error)
    assert.strictEqual(await User.countDocuments({}), 0)
  })

  test('rejects a username shorter than three characters', async () => {
    await api
      .post('/api/users')
      .send({ username: 'ab', password: 'secret' })
      .expect(400)

    assert.strictEqual(await User.countDocuments({}), 0)
  })

  test('rejects a user without a password', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'valid-user' })
      .expect(400)

    assert.ok(response.body.error)
    assert.strictEqual(await User.countDocuments({}), 0)
  })

  test('rejects a password shorter than three characters', async () => {
    await api
      .post('/api/users')
      .send({ username: 'valid-user', password: 'ab' })
      .expect(400)

    assert.strictEqual(await User.countDocuments({}), 0)
  })

  test('rejects duplicate usernames', async () => {
    await api
      .post('/api/users')
      .send({ username: 'same-user', password: 'secret' })
      .expect(201)

    const response = await api
      .post('/api/users')
      .send({ username: 'same-user', password: 'another-secret' })
      .expect(400)

    assert.ok(response.body.error)
    assert.strictEqual(await User.countDocuments({ username: 'same-user' }), 1)
  })

  test('populates the blogs created by each user', async () => {
    const userResponse = await api
      .post('/api/users')
      .send({
        username: 'blog-author',
        name: 'Blog Author',
        password: 'secret',
      })
      .expect(201)

    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'blog-author', password: 'secret' })
      .expect(200)

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${loginResponse.body.token}`)
      .send({
        title: 'User blog',
        author: 'Blog Author',
        url: 'https://example.com/user-blog',
      })
      .expect(201)

    const usersResponse = await api.get('/api/users').expect(200)
    const user = usersResponse.body.find((item) => item.id === userResponse.body.id)

    assert.strictEqual(user.blogs.length, 1)
    assert.strictEqual(user.blogs[0].title, 'User blog')
  })
})

const { before, after, beforeEach, describe, test } = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')
const supertest = require('supertest')
const app = require('../backend/app')
const User = require('../backend/models/user')
const Blog = require('../backend/models/blog')
const { SECRET } = require('../backend/utils/config')
const {
  testDatabaseAvailable,
  connectToDatabase,
  closeDatabase,
  clearDatabase,
} = require('./test_helper')

const api = supertest(app)

describe('Login API', { skip: !testDatabaseAvailable }, () => {
  before(async () => {
    await connectToDatabase()
  })

  after(async () => {
    await closeDatabase()
  })

  beforeEach(async () => {
    await clearDatabase()
    await api
      .post('/api/users')
      .send({
        username: 'login-user',
        name: 'Login User',
        password: 'correct-password',
      })
      .expect(201)
  })

  test('returns a valid token when credentials are correct', async () => {
    const response = await api
      .post('/api/login')
      .send({
        username: 'login-user',
        password: 'correct-password',
      })
      .expect(200)

    const decodedToken = jwt.verify(response.body.token, SECRET)

    assert.strictEqual(decodedToken.username, 'login-user')
    assert.ok(decodedToken.id)
    assert.strictEqual(response.body.username, 'login-user')
    assert.strictEqual(response.body.name, 'Login User')
  })

  test('rejects an incorrect password', async () => {
    const response = await api
      .post('/api/login')
      .send({
        username: 'login-user',
        password: 'wrong-password',
      })
      .expect(401)

    assert.ok(response.body.error)
  })

  test('rejects an unknown username', async () => {
    await api
      .post('/api/login')
      .send({
        username: 'unknown-user',
        password: 'correct-password',
      })
      .expect(401)
  })
})

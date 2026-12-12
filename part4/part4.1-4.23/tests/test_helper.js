require('dotenv').config()

const mongoose = require('mongoose')
const Blog = require('../backend/models/blog')
const User = require('../backend/models/user')

const testDatabaseAvailable = Boolean(process.env.MONGODB_URI_TEST)

const connectToDatabase = async () => {
  if (!testDatabaseAvailable) {
    throw new Error('MONGODB_URI_TEST must be configured to run API tests')
  }

  await mongoose.connect(process.env.MONGODB_URI_TEST)
  await Promise.all([Blog.init(), User.init()])
}

const closeDatabase = async () => {
  await mongoose.connection.close()
}

const clearDatabase = async () => {
  await Promise.all([
    Blog.deleteMany({}),
    User.deleteMany({}),
  ])
}

module.exports = {
  testDatabaseAvailable,
  connectToDatabase,
  closeDatabase,
  clearDatabase,
}

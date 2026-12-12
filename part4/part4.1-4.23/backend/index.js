const mongoose = require('mongoose')
const app = require('./app')
const config = require('./utils/config')
const logger = require('./utils/logger')

const start = async () => {
  if (!config.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured')
  }

  if (!config.SECRET) {
    throw new Error('SECRET is not configured')
  }

  await mongoose.connect(config.MONGODB_URI)

  const port = config.PORT
  const server = app.listen(port, () => {
    logger.info(`Server running on port ${port}`)
  })

  return server
}

if (require.main === module) {
  start().catch((error) => {
    logger.error('Failed to start the application:', error.message)
    process.exit(1)
  })
}

module.exports = { start }

/**
 * Configuration de l'application Express
 */

import express from 'express'
import { errorHandler } from './utils/responses.js'
import { logger } from './utils/logger.js'
import bookRoutes from './routes/bookRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import eventRoutes from './routes/eventRoutes.js'

export function createApp () {
  const app = express()

  // CORS middleware
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*')
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200)
    }
    next()
  })

  // Middlewares
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  // Logging des requêtes (simple)
  app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`)
    next()
  })

  // Routes
  app.use('/api/books', bookRoutes)
  app.use('/api/orders', orderRoutes)
  app.use('/api/events', eventRoutes)

  // Route de santé
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
  })

  // Route 404
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: 'Endpoint non trouvé',
      code: 'NOT_FOUND'
    })
  })

  // Middleware de gestion des erreurs (doit être en dernier)
  app.use(errorHandler)

  return app
}

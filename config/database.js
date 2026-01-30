import mongoose from 'mongoose'
import { logger } from '../src/utils/logger.js'

/**
 * Connexion à la base de données MongoDB
 */
export async function connectDB () {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/librairie-web'
    await mongoose.connect(mongoUri)
    logger.info(`Connecté à MongoDB: ${mongoUri}`)
  } catch (error) {
    logger.error(`Erreur de connexion MongoDB: ${error.message}`)
    process.exit(1)
  }
}

/**
 * Déconnexion de la base de données
 */
export async function disconnectDB () {
  try {
    await mongoose.disconnect()
    logger.info('Déconnecté de MongoDB')
  } catch (error) {
    logger.error(`Erreur de déconnexion MongoDB: ${error.message}`)
  }
}

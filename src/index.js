/**
 * Point d'entrée de l'application
 */

import 'dotenv/config'
import { createApp } from './app.js'
import { connectDB } from '../config/database.js'
import { config } from '../config/config.js'
import { logger } from './utils/logger.js'

async function startServer () {
  try {
    // Connexion à la base de données
    logger.info('Connexion à la base de données...')
    await connectDB()

    // Création et démarrage du serveur
    const app = createApp()
    app.listen(config.port, () => {
      logger.info(`Serveur démarré sur le port ${config.port}`)
      logger.info(`Environnement: ${config.environment}`)
      logger.info(`Accédez à l'API sur http://localhost:${config.port}`)
    })
  } catch (error) {
    logger.error(`Erreur au démarrage du serveur: ${error.message}`)
    process.exit(1)
  }
}

startServer()

import { config } from '../../config/config.js'

/**
 * Logger simple pour l'application
 */
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
}

const currentLogLevel = logLevels[config.logLevel] || logLevels.info

function formatLog (level, message) {
  const timestamp = new Date().toISOString()
  return `[${timestamp}] [${level.toUpperCase()}] ${message}`
}

export const logger = {
  error: (message) => {
    if (logLevels.error <= currentLogLevel) {
      console.error(formatLog('error', message))
    }
  },
  warn: (message) => {
    if (logLevels.warn <= currentLogLevel) {
      console.warn(formatLog('warn', message))
    }
  },
  info: (message) => {
    if (logLevels.info <= currentLogLevel) {
      console.log(formatLog('info', message))
    }
  },
  debug: (message) => {
    if (logLevels.debug <= currentLogLevel) {
      console.log(formatLog('debug', message))
    }
  }
}

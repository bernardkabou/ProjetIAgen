/**
 * Modèle Event - Schéma Mongoose pour les événements
 *
 * Champs:
 * - name: Nom de l'événement (requis)
 * - date: Date de l'événement (requis)
 * - description: Description de l'événement (optionnel)
 * - status: Statut de l'événement: 'open' ou 'closed' (défaut: 'open')
 */

import mongoose from 'mongoose'

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom de l\'événement est requis'],
      trim: true,
      minlength: [1, 'Le nom ne peut pas être vide'],
      maxlength: [255, 'Le nom ne peut pas dépasser 255 caractères']
    },
    date: {
      type: Date,
      required: [true, 'La date de l\'événement est requise'],
      validate: {
        validator: function (value) {
          return value > new Date()
        },
        message: 'La date de l\'événement doit être dans le futur'
      }
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'La description ne peut pas dépasser 1000 caractères'],
      default: ''
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'closed'],
        message: 'Le statut doit être soit "open" soit "closed"'
      },
      default: 'open'
    }
  },
  {
    timestamps: true
  }
)

// Indices pour les recherches courantes
eventSchema.index({ status: 1 })
eventSchema.index({ date: 1 })
eventSchema.index({ status: 1, date: 1 })
eventSchema.index({ name: 'text', description: 'text' })

/**
 * Méthode statique pour récupérer les événements ouverts
 * @returns {Promise<Array>}
 */
eventSchema.statics.findOpenEvents = async function () {
  return this.find({ status: 'open' }).sort({ date: 1 })
}

/**
 * Méthode statique pour récupérer les événements fermés
 * @returns {Promise<Array>}
 */
eventSchema.statics.findClosedEvents = async function () {
  return this.find({ status: 'closed' }).sort({ date: -1 })
}

/**
 * Méthode pour fermer un événement
 * @returns {Promise<Object>}
 */
eventSchema.methods.closeEvent = async function () {
  if (this.status === 'closed') {
    throw new Error('L\'événement est déjà fermé')
  }
  this.status = 'closed'
  return this.save()
}

/**
 * Méthode pour ouvrir un événement
 * @returns {Promise<Object>}
 */
eventSchema.methods.openEvent = async function () {
  if (this.status === 'open') {
    throw new Error('L\'événement est déjà ouvert')
  }
  this.status = 'open'
  return this.save()
}

/**
 * Méthode pour vérifier si l'événement est ouvert
 * @returns {boolean}
 */
eventSchema.methods.isOpen = function () {
  return this.status === 'open'
}

/**
 * Méthode pour vérifier si l'événement est fermé
 * @returns {boolean}
 */
eventSchema.methods.isClosed = function () {
  return this.status === 'closed'
}

export const Event = mongoose.model('Event', eventSchema)

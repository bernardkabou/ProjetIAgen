/**
 * Modèle Book - Schéma Mongoose pour les livres
 *
 * Champs:
 * - title: Titre du livre (requis)
 * - author: Auteur du livre (requis)
 * - isbn: Numéro ISBN unique (requis, unique)
 * - year: Année de publication (requis)
 * - stock: Nombre d'exemplaires en stock (requis, minimum 0)
 */

import mongoose from 'mongoose'

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre du livre est requis'],
      trim: true,
      minlength: [1, 'Le titre ne peut pas être vide'],
      maxlength: [255, 'Le titre ne peut pas dépasser 255 caractères']
    },
    author: {
      type: String,
      required: [true, 'L\'auteur du livre est requis'],
      trim: true,
      minlength: [1, 'Le nom de l\'auteur ne peut pas être vide'],
      maxlength: [255, 'Le nom de l\'auteur ne peut pas dépasser 255 caractères']
    },
    isbn: {
      type: String,
      required: [true, 'L\'ISBN est requis'],
      unique: true,
      trim: true,
      match: [/^\d{10}(\d{3})?$/, 'L\'ISBN doit contenir 10 ou 13 chiffres']
    },
    year: {
      type: Number,
      required: [true, 'L\'année de publication est requise'],
      min: [1000, 'L\'année doit être valide'],
      max: [new Date().getFullYear(), 'L\'année ne peut pas être dans le futur']
    },
    stock: {
      type: Number,
      required: [true, 'Le stock est requis'],
      default: 0,
      min: [0, 'Le stock ne peut pas être négatif'],
      validate: {
        validator: Number.isInteger,
        message: 'Le stock doit être un nombre entier'
      }
    }
  },
  {
    timestamps: true
  }
)

// Indices pour les recherches courantes
bookSchema.index({ title: 'text', author: 'text' })
bookSchema.index({ isbn: 1 })
bookSchema.index({ author: 1 })
bookSchema.index({ year: 1 })

/**
 * Méthode statique pour vérifier la disponibilité du stock
 * @param {string} bookId - ID du livre
 * @param {number} quantity - Quantité demandée
 * @returns {Promise<boolean>}
 */
bookSchema.statics.isStockAvailable = async function (bookId, quantity) {
  const book = await this.findById(bookId)
  return book && book.stock >= quantity
}

/**
 * Méthode pour décrémenter le stock
 * @param {number} quantity - Quantité à décrémenter
 * @returns {Promise<Object>}
 */
bookSchema.methods.decrementStock = async function (quantity) {
  if (this.stock < quantity) {
    throw new Error('Stock insuffisant')
  }
  this.stock -= quantity
  return this.save()
}

/**
 * Méthode pour incrémenter le stock
 * @param {number} quantity - Quantité à incrémenter
 * @returns {Promise<Object>}
 */
bookSchema.methods.incrementStock = async function (quantity) {
  this.stock += quantity
  return this.save()
}

export const Book = mongoose.model('Book', bookSchema)

/**
 * Modèle Order - Schéma Mongoose pour les commandes
 *
 * Champs:
 * - items: Tableau des articles commandés [{bookId, quantity}] (requis, non vide)
 * - date: Date de la commande (défaut: maintenant)
 * - status: Statut de la commande (défaut: 'pending')
 *   - pending: En attente
 *   - confirmed: Confirmée
 *   - shipped: Expédiée
 *   - delivered: Livrée
 *   - cancelled: Annulée
 */

import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema(
  {
    items: [
      {
        bookId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Book',
          required: [true, 'Le bookId est requis pour chaque article']
        },
        quantity: {
          type: Number,
          required: [true, 'La quantité est requise pour chaque article'],
          min: [1, 'La quantité doit être au minimum 1'],
          validate: {
            validator: Number.isInteger,
            message: 'La quantité doit être un nombre entier'
          }
        }
      }
    ],
    date: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
        message: 'Le statut doit être l\'une des valeurs: pending, confirmed, shipped, delivered, cancelled'
      },
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
)

// Validation: items ne doit pas être vide
orderSchema.pre('save', function (next) {
  if (!this.items || this.items.length === 0) {
    next(new Error('Une commande doit contenir au moins un article'))
  } else {
    next()
  }
})

// Indices pour les recherches courantes
orderSchema.index({ status: 1 })
orderSchema.index({ date: -1 })
orderSchema.index({ status: 1, date: -1 })
orderSchema.index({ 'items.bookId': 1 })

/**
 * Méthode statique pour récupérer les commandes par statut
 * @param {string} status - Le statut à rechercher
 * @returns {Promise<Array>}
 */
orderSchema.statics.findByStatus = async function (status) {
  return this.find({ status }).sort({ date: -1 }).populate('items.bookId')
}

/**
 * Méthode statique pour récupérer les commandes en attente
 * @returns {Promise<Array>}
 */
orderSchema.statics.findPendingOrders = async function () {
  return this.find({ status: 'pending' }).sort({ date: 1 }).populate('items.bookId')
}

/**
 * Méthode pour mettre à jour le statut de la commande
 * @param {string} newStatus - Le nouveau statut
 * @returns {Promise<Object>}
 */
orderSchema.methods.updateStatus = async function (newStatus) {
  const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
  if (!validStatuses.includes(newStatus)) {
    throw new Error(`Statut invalide. Doit être l'une de: ${validStatuses.join(', ')}`)
  }
  this.status = newStatus
  return this.save()
}

/**
 * Méthode pour confirmer une commande
 * @returns {Promise<Object>}
 */
orderSchema.methods.confirm = async function () {
  if (this.status !== 'pending') {
    throw new Error('Seules les commandes en attente peuvent être confirmées')
  }
  return this.updateStatus('confirmed')
}

/**
 * Méthode pour expédier une commande
 * @returns {Promise<Object>}
 */
orderSchema.methods.ship = async function () {
  if (this.status !== 'confirmed') {
    throw new Error('Seules les commandes confirmées peuvent être expédiées')
  }
  return this.updateStatus('shipped')
}

/**
 * Méthode pour livrer une commande
 * @returns {Promise<Object>}
 */
orderSchema.methods.deliver = async function () {
  if (this.status !== 'shipped') {
    throw new Error('Seules les commandes expédiées peuvent être livrées')
  }
  return this.updateStatus('delivered')
}

/**
 * Méthode pour annuler une commande
 * @returns {Promise<Object>}
 */
orderSchema.methods.cancel = async function () {
  if (['delivered', 'cancelled'].includes(this.status)) {
    throw new Error('Cette commande ne peut pas être annulée')
  }
  return this.updateStatus('cancelled')
}

/**
 * Méthode pour calculer le nombre total d'articles
 * @returns {number}
 */
orderSchema.methods.getTotalQuantity = function () {
  return this.items.reduce((total, item) => total + item.quantity, 0)
}

/**
 * Méthode pour obtenir le nombre d'articles distincts
 * @returns {number}
 */
orderSchema.methods.getItemCount = function () {
  return this.items.length
}

export const Order = mongoose.model('Order', orderSchema)

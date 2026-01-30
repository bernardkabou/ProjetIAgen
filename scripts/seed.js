/**
 * Script d'initialisation - Ajoute des livres de démo à la base de données
 * 
 * Usage: node scripts/seed.js
 */

import 'dotenv/config'
import mongoose from 'mongoose'
import { Book } from '../src/models/Book.js'
import { config } from '../config/config.js'

const booksData = [
  {
    title: 'Le Seigneur des Anneaux',
    author: 'J.R.R. Tolkien',
    isbn: '9780544003415',
    year: 1954,
    stock: 5
  },
  {
    title: 'Le Hobbit',
    author: 'J.R.R. Tolkien',
    isbn: '9780547928227',
    year: 1937,
    stock: 3
  },
  {
    title: '1984',
    author: 'George Orwell',
    isbn: '9780451524935',
    year: 1949,
    stock: 7
  },
  {
    title: 'Fondation',
    author: 'Isaac Asimov',
    isbn: '9780553293357',
    year: 1951,
    stock: 4
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    isbn: '9780441172719',
    year: 1965,
    stock: 6
  },
  {
    title: 'Harry Potter à l\'école des sorciers',
    author: 'J.K. Rowling',
    isbn: '9782253045243',
    year: 1998,
    stock: 10
  },
  {
    title: 'Le Coin du Feu',
    author: 'Agatha Christie',
    isbn: '9782253051589',
    year: 1942,
    stock: 2
  },
  {
    title: 'Orgeuil et Préjugé',
    author: 'Jane Austen',
    isbn: '9780141439518',
    year: 1813,
    stock: 8
  },
  {
    title: 'Le Seigneur des Mouches',
    author: 'William Golding',
    isbn: '9780571191475',
    year: 1954,
    stock: 3
  },
  {
    title: 'Fahrenheit 451',
    author: 'Ray Bradbury',
    isbn: '9780451524934',
    year: 1953,
    stock: 5
  }
]

async function seedDatabase() {
  try {
    // Connexion à MongoDB
    const mongoUri = process.env.MONGODB_URI || config.mongodbUri
    await mongoose.connect(mongoUri)
    console.log('✅ Connecté à MongoDB')

    // Vérifier s'il y a déjà des livres
    const existingBooks = await Book.countDocuments()
    if (existingBooks > 0) {
      console.log(`⚠️  Il y a déjà ${existingBooks} livre(s) dans la base de données`)
      console.log('Voulez-vous continuer? (Les doublons d\'ISBN seront ignorés)')
    }

    // Ajouter les livres
    let added = 0
    let skipped = 0

    for (const bookData of booksData) {
      const existing = await Book.findOne({ isbn: bookData.isbn })
      if (existing) {
        console.log(`⏭️  Ignoré: ${bookData.title} (ISBN existant)`)
        skipped++
      } else {
        const book = new Book(bookData)
        await book.save()
        console.log(`✅ Ajouté: ${bookData.title}`)
        added++
      }
    }

    console.log(`\n📊 Résumé: ${added} livre(s) ajouté(s), ${skipped} ignoré(s)`)

    // Afficher le total
    const total = await Book.countDocuments()
    console.log(`📚 Total de livres dans la base: ${total}`)

    await mongoose.disconnect()
    console.log('✅ Déconnecté de MongoDB')
  } catch (error) {
    console.error('❌ Erreur:', error.message)
    process.exit(1)
  }
}

seedDatabase()

<template>
  <div class="events-page">
    <h1>🎉 Gestion des Événements</h1>

    <!-- Formulaire de création -->
    <div class="form-card">
      <h2>Créer un événement</h2>
      <form @submit.prevent="createEvent" class="event-form">
        <div class="form-group">
          <input
            v-model="newEvent.name"
            type="text"
            placeholder="Nom de l'événement"
            required
            class="input"
          />
        </div>

        <div class="form-group">
          <input
            v-model="newEvent.date"
            type="datetime-local"
            required
            class="input"
          />
        </div>

        <div class="form-group">
          <textarea
            v-model="newEvent.description"
            placeholder="Description (optionnel)"
            rows="4"
            class="input"
          ></textarea>
        </div>

        <button type="submit" :disabled="eventStore.loading" class="btn btn-primary">
          {{ eventStore.loading ? 'Création en cours...' : '✅ Créer l\'événement' }}
        </button>
      </form>
    </div>

    <!-- Messages -->
    <div v-if="eventStore.error" class="alert alert-error">
      ❌ {{ eventStore.error }}
    </div>

    <div v-if="successMessage" class="alert alert-success">
      ✅ {{ successMessage }}
    </div>

    <!-- Contrôles -->
    <div class="controls">
      <button @click="loadEvents" :disabled="eventStore.loading" class="btn btn-secondary">
        🔄 Tous les événements
      </button>
      <button @click="loadOpenEvents" :disabled="eventStore.loading" class="btn btn-secondary">
        📅 Événements ouverts
      </button>
    </div>

    <!-- Loader -->
    <div v-if="eventStore.loading" class="loading">
      ⏳ Chargement...
    </div>

    <!-- Liste des événements -->
    <div v-else class="events-section">
      <h2>Événements ({{ eventStore.totalEvents }})</h2>

      <div v-if="eventStore.events.length === 0" class="empty-state">
        <p>📭 Aucun événement</p>
      </div>

      <div v-else class="events-grid">
        <div v-for="event in eventStore.events" :key="event._id" class="event-card">
          <div class="event-badge" :class="`status-${event.status}`">
            {{ event.status === 'open' ? '🟢 Ouvert' : '🔴 Fermé' }}
          </div>

          <h3>{{ event.name }}</h3>

          <div class="event-info">
            <p class="date">
              📅 {{ formatDate(event.date) }}
            </p>
            <p v-if="event.description" class="description">
              {{ event.description }}
            </p>
          </div>

          <div class="event-actions">
            <button
              v-if="event.status === 'open'"
              @click="closeEvent(event._id)"
              class="btn btn-small btn-close"
            >
              🔒 Fermer
            </button>
            <button
              @click="deleteEvent(event._id)"
              class="btn btn-small btn-delete"
            >
              🗑️ Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useEventStore } from '@/stores/eventStore.js'

const eventStore = useEventStore()
const successMessage = ref('')

const newEvent = ref({
  name: '',
  date: '',
  description: ''
})

/**
 * Charger tous les événements
 */
const loadEvents = async () => {
  try {
    await eventStore.fetchEvents()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Charger les événements ouverts
 */
const loadOpenEvents = async () => {
  try {
    await eventStore.fetchOpenEvents()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Créer un événement
 */
const createEvent = async () => {
  if (!newEvent.value.name || !newEvent.value.date) {
    alert('Veuillez remplir tous les champs requis')
    return
  }

  try {
    await eventStore.createEvent({
      name: newEvent.value.name,
      date: new Date(newEvent.value.date).toISOString(),
      description: newEvent.value.description
    })

    successMessage.value = '✅ Événement créé avec succès!'
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)

    newEvent.value = {
      name: '',
      date: '',
      description: ''
    }

    await loadEvents()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Fermer un événement
 */
const closeEvent = async (id) => {
  try {
    await eventStore.closeEvent(id)
    successMessage.value = '✅ Événement fermé!'
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Supprimer un événement
 */
const deleteEvent = async (id) => {
  if (confirm('Êtes-vous sûr de vouloir supprimer cet événement?')) {
    try {
      await eventStore.deleteEvent(id)
      successMessage.value = '✅ Événement supprimé!'
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    } catch (error) {
      console.error('Erreur:', error)
    }
  }
}

/**
 * Formater une date
 */
const formatDate = (date) => {
  const d = new Date(date)
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Charger au montage
onMounted(() => {
  loadEvents()
})
</script>

<style scoped>
.events-page {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

h1 {
  color: #fff;
  margin-bottom: 2rem;
  font-size: 2rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

h2 {
  color: #fff;
  margin-bottom: 1.5rem;
  font-size: 1.3rem;
}

.form-card,
.events-section {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.event-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.input {
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
  transition: border-color 0.3s ease;
}

.input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

textarea.input {
  resize: vertical;
  min-height: 100px;
}

/* Button styles */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  width: 100%;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #e0e0e0;
}

.btn-small {
  padding: 0.4rem 0.8rem;
  font-size: 0.9rem;
}

.btn-close {
  background-color: #ff9800;
  color: white;
}

.btn-delete {
  background-color: #f44336;
  color: white;
}

/* Alert styles */
.alert {
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateX(-20px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.alert-error {
  background-color: #ffebee;
  color: #c62828;
  border-left: 4px solid #c62828;
}

.alert-success {
  background-color: #e8f5e9;
  color: #2e7d32;
  border-left: 4px solid #2e7d32;
}

/* Controls */
.controls {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 2rem;
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* Loading */
.loading {
  background: white;
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
  font-size: 1.2rem;
  color: #666;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* Events grid */
.events-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.event-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 8px;
  padding: 1.5rem;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.event-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.event-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
}

.status-open {
  background-color: rgba(76, 175, 80, 0.2);
  color: #2e7d32;
}

.status-closed {
  background-color: rgba(244, 67, 54, 0.2);
  color: #c62828;
}

.event-card h3 {
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 1.3rem;
  padding-right: 80px;
}

.event-info {
  margin-bottom: 1rem;
}

.date {
  font-weight: 600;
  color: #667eea;
  margin: 0.5rem 0;
}

.description {
  color: #666;
  font-size: 0.95rem;
  line-height: 1.5;
  margin: 0.5rem 0;
}

.event-actions {
  display: flex;
  gap: 0.5rem;
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #999;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .events-grid {
    grid-template-columns: 1fr;
  }

  .controls {
    flex-direction: column;
  }

  .controls .btn {
    width: 100%;
  }
}
</style>

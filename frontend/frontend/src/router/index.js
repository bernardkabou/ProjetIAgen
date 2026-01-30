import { createRouter, createWebHistory } from 'vue-router'
import BooksPage from '@/pages/BooksPage.vue'
import OrdersPage from '@/pages/OrdersPage.vue'
import EventsPage from '@/pages/EventsPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Books',
      component: BooksPage
    },
    {
      path: '/orders',
      name: 'Orders',
      component: OrdersPage
    },
    {
      path: '/events',
      name: 'Events',
      component: EventsPage
    }
  ]
})

export default router

import { createRouter, createWebHistory } from 'vue-router'
import PrizesView from '../views/PrizesView.vue'
import LaureatesView from '../views/LaureatesView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/prizes'
    },
    {
      path: '/prizes',
      name: 'Prizes',
      component: PrizesView
    },
    {
      path: '/laureates',
      name: 'Laureates',
      component: LaureatesView
    }
  ]
})

export default router
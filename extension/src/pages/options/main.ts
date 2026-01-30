import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import '../../assets/main.css'

console.log('[Options Page] Initializing...')

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('./views/HomeView.vue'),
    },
    {
      path: '/trigger',
      name: 'trigger',
      component: () => import('./views/TriggerView.vue'),
    },
    {
      path: '/topics',
      name: 'topics',
      component: () => import('./views/TopicsView.vue'),
    },
    {
      path: '/whitelist',
      name: 'whitelist',
      component: () => import('./views/WhitelistView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('./views/AboutView.vue'),
    },
  ],
})

const app = createApp(App)
app.use(router)
app.mount('#app')

console.log('[Options Page] App mounted with router')

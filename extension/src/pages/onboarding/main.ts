import { createApp } from 'vue'
import App from './App.vue'
import '../../assets/main.css'
import { DarkModeService } from '../../services/DarkModeService'

// Initialize dark mode
DarkModeService.initialize()

createApp(App).mount('#app')

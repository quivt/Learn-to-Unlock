import { createApp } from 'vue'
import App from './App.vue'
import '../../assets/main.css'
import { DarkModeService } from '../../services/DarkModeService'
import { OfflineService } from '../../services/OfflineService'
import ErrorBoundary from '../../components/ErrorBoundary.vue'

// Initialize dark mode
DarkModeService.initialize()

// Initialize offline detection
OfflineService.initialize()

const app = createApp(App)
app.component('ErrorBoundary', ErrorBoundary)
app.mount('#app')

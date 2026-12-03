import 'primeicons/primeicons.css'
import './styles/main.scss'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './providers/router'
import { registerServices } from './providers/services'
import { setupUI } from './providers/ui'
import { useThemeStore } from '@/features/theme-switcher'

registerServices()

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
app.use(pinia)
app.use(router)
setupUI(app)

const themeStore = useThemeStore(pinia)
themeStore.applyTheme()

app.mount('#app')

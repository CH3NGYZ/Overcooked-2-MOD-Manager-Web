import { createApp } from 'vue'
import App from './App.vue'
import { readBootstrap } from './bootstrap.ts'
import './styles/base.css'

createApp(App, { bootstrap: readBootstrap() }).mount('#app')

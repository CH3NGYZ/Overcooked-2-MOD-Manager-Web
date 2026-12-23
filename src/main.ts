import { createApp } from 'vue'
import App from './App.vue'
import { readBootstrap, siteBootstrapKey } from './bootstrap.ts'
import './styles/base.css'

createApp(App).provide(siteBootstrapKey, readBootstrap()).mount('#app')

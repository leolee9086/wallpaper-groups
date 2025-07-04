import { createApp } from 'vue'
import VueKonva from 'vue-konva'
// @ts-ignore
import './index.css'
import App from './App.vue'

const app = createApp(App)
app.use(VueKonva)
app.mount('#app') 
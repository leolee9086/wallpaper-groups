<template>
  <div id="app">
    <h1>Wallpaper Groups Visualization (Vue + Konva)</h1>
    <div class="canvas-grid">
      <div v-for="group in wallpaperData" :key="group.name" class="canvas-container">
        <h2>{{ group.name.toUpperCase() }}</h2>
        <WallpaperCanvas
          :calculator="group.calculator"
          :basis="group.basis"
          :width="400"
          :height="400"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import WallpaperCanvas from './components/WallpaperCanvas.vue';
import { wallpaperData } from './wallpaper-data';
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}

.canvas-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
  padding: 20px;
}

.canvas-container {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

h2 {
  margin-top: 0;
}
</style> 
<template>
  <div id="app">
    <h1>Wallpaper Groups Visualization (Vue + Konva)</h1>
    <div class="canvas-grid">
      <div v-for="group in wallpaperData" :key="group.name" class="canvas-container">
        <h2>{{ group.name.toUpperCase() }}</h2>


        <WallpaperCanvasWithController v-if="group.schema" :groupName="group.name" :schema="group.schema"
          :defaultParams="group.defaultParams" :toBasis="group.toBasis" :calculator="group.calculator" :width="400"
          :height="400" />
        <WallpaperCanvas v-else :calculator="group.calculator" :basis="group.basis" :width="400" :height="400" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import WallpaperCanvas from './components/WallpaperCanvas.vue';
import WallpaperCanvasWithController from './components/WallpaperCanvasWithController.vue';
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
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

h2 {
  margin-top: 0;
}

.parameter-controls {
  margin-bottom: 16px;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 6px;
  text-align: left;
}

.param-group {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.param-group label {
  min-width: 80px;
  font-weight: 500;
}

.param-group input,
.param-group select {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 100px;
}

.reset-btn {
  margin-top: 8px;
  padding: 6px 12px;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.reset-btn:hover {
  background-color: #5a6268;
}
</style>
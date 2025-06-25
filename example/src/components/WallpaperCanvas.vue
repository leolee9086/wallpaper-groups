<template>
  <v-stage :config="stageConfig" @pointerleave="handleMouseLeave">
    <v-layer @mouseleave="handleMouseLeave">
      <!-- A Group for global transformations like centering -->
      <v-group :config="{ x: width / 2, y: height / 2 }">
        <!-- Loop through all entities and render them -->
        <template v-for="entity in renderables" :key="entity.id">
          <!-- Render as Path -->
          <v-path v-if="entity.type === 'path'" :config="entity.config" @mouseenter="handleMouseEnter(entity.entityId)" />
          <!-- Render as Line -->
          <v-line v-else-if="entity.type === 'line'" :config="entity.config" @mouseenter="handleMouseEnter(entity.entityId)" />
          <!-- Render as Circle -->
          <v-circle v-else-if="entity.type === 'circle'" :config="entity.config" @mouseenter="handleMouseEnter(entity.entityId)" />
          <!-- Render as Text -->
          <v-text v-else-if="entity.type === 'text'" :config="entity.config" @mouseenter="handleMouseEnter(entity.entityId)" />
        </template>
      </v-group>
    </v-layer>
  </v-stage>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import type { Point2D } from '../../../src/common/types';
import type { WallpaperCalculator } from '../wallpaper-data';
import { useWallpaperEngine } from '../ecs-engine/vue/engine';

// --- PROPS ---
const props = defineProps<{
  calculator: WallpaperCalculator;
  basis: {
    basis1: Point2D;
    basis2: Point2D;
    [key: string]: any;
  };
  width: number;
  height: number;
}>();

// --- ENGINE HOOK ---
const {
  renderables,
  handleMouseEnter,
  handleMouseLeave,
} = useWallpaperEngine(props);

// --- CONFIGS ---
const stageConfig = computed(() => ({
  width: props.width,
  height: props.height,
  style: 'border: 1px solid #ccc;',
}));
</script> 
<template>
  <v-stage :config="stageConfig">
    <v-layer>
      <!-- A Group for global transformations like centering -->
      <v-group :config="{ x: width / 2, y: height / 2 }">
        <!-- Loop through all entities and render them -->
        <template v-for="entity in renderables" :key="entity.id">
          <!-- Render as Path -->
          <v-path v-if="entity.type === 'path'" :config="entity.config" />
          <!-- Render as Line -->
          <v-line v-else-if="entity.type === 'line'" :config="entity.config" />
          <!-- Render as Circle -->
          <v-circle v-else-if="entity.type === 'circle'" :config="entity.config" />
          <!-- Render as Text -->
          <v-text v-else-if="entity.type === 'text'" :config="entity.config" />
        </template>
      </v-group>
    </v-layer>
  </v-stage>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Point2D } from '../../../src/common/types';
import type { WallpaperCalculator } from '../wallpaper-data';
import { createWorld, runSystems } from '../ecs-engine/engine';
import { instantiateBlueprint } from '../ecs-engine/instantiation';
import * as Vec2 from '../../../src/common/vector';
import * as Transform from '../../../src/common/transform';
import type { KonvaRenderable } from '../ecs-engine/systems/geometry.render.system';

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

// --- CONFIGS ---
const stageConfig = computed(() => ({
  width: props.width,
  height: props.height,
  style: 'border: 1px solid #ccc;',
}));

// --- REACTIVE STATE ---
// The entities to be rendered by Konva. This is our "view model".
const renderables = ref<KonvaRenderable[]>([]);

// --- LOGIC ---
// This function is no longer needed, its logic is now in the systems.
// function updateEntities(engine: Engine) { ... }

function calculateGridRange(width: number, height: number, basis1: Point2D, basis2: Point2D): { minI: number, maxI: number, minJ: number, maxJ: number } {
    // Inverse of the basis matrix [[b1.x, b2.x], [b1.y, b2.y]]
    // This matrix transforms from world space to grid space (i, j)
    const det = basis1.x * basis2.y - basis2.x * basis1.y;
    // Avoid division by zero for degenerate lattices
    if (Math.abs(det) < 1e-6) {
        return { minI: -2, maxI: 2, minJ: -2, maxJ: 2 };
    }
    const invDet = 1 / det;
    const invBasis = [
        [invDet * basis2.y, -invDet * basis2.x],
        [-invDet * basis1.y, invDet * basis1.x]
    ];

    const toGridCoords = (p: Point2D) => {
        return {
            i: invBasis[0][0] * p.x + invBasis[0][1] * p.y,
            j: invBasis[1][0] * p.x + invBasis[1][1] * p.y,
        };
    };

    // World coordinates of the 4 corners, relative to the center
    const corners = [
        { x: -width / 2, y: -height / 2 },
        { x:  width / 2, y: -height / 2 },
        { x:  width / 2, y:  height / 2 },
        { x: -width / 2, y:  height / 2 },
    ];

    // Convert corners to grid coordinates
    const gridCorners = corners.map(toGridCoords);

    // Find the min/max i and j values
    const minI = Math.floor(Math.min(...gridCorners.map(c => c.i)));
    const maxI = Math.ceil(Math.max(...gridCorners.map(c => c.i)));
    const minJ = Math.floor(Math.min(...gridCorners.map(c => c.j)));
    const maxJ = Math.ceil(Math.max(...gridCorners.map(c => c.j)));

    // Add a small buffer to be safe
    return { minI: minI - 1, maxI: maxI + 1, minJ: minJ - 1, maxJ: maxJ + 1 };
}

// Watch for prop changes to re-calculate and re-render
watch(() => [props.calculator, props.basis, props.width, props.height], () => {
  const world = createWorld();
  // Pass the entire basis object to the calculator.
  const assetBlueprint = props.calculator(props.basis);

  const gridRange = calculateGridRange(props.width, props.height, props.basis.basis1, props.basis.basis2);

  for (let i = gridRange.minI; i <= gridRange.maxI; i++) {
    for (let j = gridRange.minJ; j <= gridRange.maxJ; j++) {
      const latticeTranslation = Vec2.add(Vec2.scale(props.basis.basis1, i), Vec2.scale(props.basis.basis2, j));
      const rootEntityId = instantiateBlueprint(world, assetBlueprint);
      const transform = world.components.transforms.get(rootEntityId)!;
      transform.matrix = Transform.multiply(
        Transform.createTranslation(latticeTranslation.x, latticeTranslation.y),
        transform.matrix
      );
    }
  }
  
  // Run all systems and get the final renderable objects
  renderables.value = runSystems(world);

}, { immediate: true });

</script> 
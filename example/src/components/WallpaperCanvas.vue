<template>
  <v-stage :config="stageConfig" @pointermove="handlePointerMove" @pointerleave="handlePointerLeave">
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
import { createWorld, runSystems, updateInputState } from '../ecs-engine/engine';
import { instantiateBlueprint } from '../ecs-engine/instantiation';
import * as Vec2 from '../../../src/common/vector';
import * as Transform from '../../../src/common/transform';
import type { KonvaRenderable } from '../ecs-engine/core/render-types';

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
const world = ref(createWorld());
const renderables = ref<KonvaRenderable[]>([]);

// --- EVENT HANDLERS ---
function handlePointerMove(event: any) {
  const stage = event.target.getStage();
  if (!stage) return;
  
  const pointerPos = stage.getPointerPosition();
  if (!pointerPos) return;

  // Transform from stage coordinates to world coordinates (relative to center)
  const worldPos = {
    x: pointerPos.x - props.width / 2,
    y: pointerPos.y - props.height / 2,
  };

  updateInputState(world.value, worldPos);
  renderables.value = runSystems(world.value);
}

function handlePointerLeave() {
  updateInputState(world.value, null);
  renderables.value = runSystems(world.value);
}

// --- LOGIC ---
function calculateGridRange(width: number, height: number, basis1: Point2D, basis2: Point2D): { minI: number, maxI: number, minJ: number, maxJ: number } {
    const det = basis1.x * basis2.y - basis2.x * basis1.y;
    if (Math.abs(det) < 1e-6) {
        return { minI: -2, maxI: 2, minJ: -2, maxJ: 2 };
    }
    const invDet = 1 / det;
    const invBasis = [
        [invDet * basis2.y, -invDet * basis2.x],
        [-invDet * basis1.y, invDet * basis1.x]
    ];
    const toGridCoords = (p: Point2D) => ({
        i: invBasis[0][0] * p.x + invBasis[0][1] * p.y,
        j: invBasis[1][0] * p.x + invBasis[1][1] * p.y,
    });
    const corners = [
        { x: -width / 2, y: -height / 2 },
        { x:  width / 2, y: -height / 2 },
        { x:  width / 2, y:  height / 2 },
        { x: -width / 2, y:  height / 2 },
    ];
    const gridCorners = corners.map(toGridCoords);
    const minI = Math.floor(Math.min(...gridCorners.map(c => c.i)));
    const maxI = Math.ceil(Math.max(...gridCorners.map(c => c.i)));
    const minJ = Math.floor(Math.min(...gridCorners.map(c => c.j)));
    const maxJ = Math.ceil(Math.max(...gridCorners.map(c => c.j)));
    return { minI: minI - 1, maxI: maxI + 1, minJ: minJ - 1, maxJ: maxJ + 1 };
}

// Watch for prop changes to re-calculate and re-render
watch(() => [props.calculator, props.basis, props.width, props.height], () => {
  const newWorld = createWorld();
  const assetBlueprint = props.calculator(props.basis);
  const gridRange = calculateGridRange(props.width, props.height, props.basis.basis1, props.basis.basis2);

  for (let i = gridRange.minI; i <= gridRange.maxI; i++) {
    for (let j = gridRange.minJ; j <= gridRange.maxJ; j++) {
      const latticeTranslation = Vec2.add(Vec2.scale(props.basis.basis1, i), Vec2.scale(props.basis.basis2, j));
      const rootEntityId = instantiateBlueprint(newWorld, assetBlueprint);
      const transform = newWorld.components.transforms.get(rootEntityId)!;
      transform.matrix = Transform.multiply(
        Transform.createTranslation(latticeTranslation.x, latticeTranslation.y),
        transform.matrix
      );
    }
  }
  
  world.value = newWorld;
  renderables.value = runSystems(world.value);

}, { immediate: true });
</script> 
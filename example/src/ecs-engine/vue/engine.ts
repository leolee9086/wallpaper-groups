import { ref, watch, toRefs } from 'vue';
import type { Point2D } from '../../../../src/common/types';
import type { KonvaRenderable, System, World, ComponentName } from '../core/types';
import type { WallpaperCalculator } from '../../wallpaper-data';

// ECS Core
import { createWorld } from '../core/world';
import { createEngine } from '../engine';

// ECS Systems
import { transformSystem } from '../systems/transform.system';
import { hitTestSystem } from '../systems/hittest.system';
import { geometrySystem } from '../systems/geometry.system';
import { indicatorSystem } from '../systems/indicator.system';
import { hoverIndicatorSystem } from '../systems/hover_indicator.system';
import { motifSystem } from '../systems/motif.system';

// Vue Manager
import { rebuildWorldFromProps, updateHoveredEntity } from './manager';
import { updateRenderablesList } from './updater';

// Props type definition, matching the component's props
interface WallpaperProps {
  calculator: WallpaperCalculator;
  basis: {
    basis1: Point2D;
    basis2: Point2D;
    [key: string]: any;
  };
  width: number;
  height: number;
}

export function useWallpaperEngine(props: WallpaperProps) {
    const world = ref(createWorld());
    const renderables = ref<KonvaRenderable[]>([]);
    const { calculator, basis, width, height } = toRefs(props);

    const systems: System[] = [
        transformSystem,
        hitTestSystem,
        geometrySystem,
        indicatorSystem,
        hoverIndicatorSystem,
        motifSystem,
    ];
    const engine = createEngine(systems);

    watch(
        [calculator, basis, width, height],
        () => {
            rebuildWorldFromProps(world.value, calculator.value, basis.value, width.value, height.value);
            // After a full rebuild, all renderable entities are dirty by default
            engine.update(world.value); 
            // So we do a full, clean render
            renderables.value = []; // Clear the list first
            updateRenderablesList(world.value, renderables);
        },
        { immediate: true, deep: true }
    );

    function handleMouseEnter(entityId: number) {
        const dirtyComponent = updateHoveredEntity(world.value, entityId);
        engine.update(world.value, new Set([dirtyComponent]));
        updateRenderablesList(world.value, renderables);
    }

    function handleMouseLeave() {
        const dirtyComponent = updateHoveredEntity(world.value, null);
        engine.update(world.value, new Set([dirtyComponent]));
        updateRenderablesList(world.value, renderables);
    }

    return {
        renderables,
        handleMouseEnter,
        handleMouseLeave,
    };
} 
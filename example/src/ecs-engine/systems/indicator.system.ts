import type { System, World } from '../core/types';
import type { RenderPrimitive } from '../core/types';
import * as EntityManager from '../core/entityManager';
import { 
  createPointPrimitive, 
  createLinePrimitive, 
  createRotationLabelPrimitives, 
  createInternalAxesPrimitives,
  createMirrorSymbolPrimitive,
  createGlideReflectionPrimitive,
} from '../factory/GeomPrimitivesFactory';

const INDICATOR_PRIMITIVE_PREFIX = 'indicator-'; // Common prefix for cleanup

/**
 * Processes IndicatorComponents to create visual primitives like labels or points.
 * This system is now idempotent.
 */
function execute(world: World): void {
  for (const entityId of world.entities) {
    // This system only operates on entities that have an indicator component.
    if (!EntityManager.hasComponent(world, entityId, 'indicators')) {
      continue;
    }

    const indicator = EntityManager.getComponent(world, entityId, 'indicators')!;
    const style = EntityManager.getComponent(world, entityId, 'styles') ?? {};
    const newPrimitives: RenderPrimitive[] = [];

    switch (indicator.shape) {
      case 'point':
        newPrimitives.push(createPointPrimitive(indicator.data, style, `${INDICATOR_PRIMITIVE_PREFIX}point`));
        break;
      case 'line':
        newPrimitives.push(createLinePrimitive(indicator.data, style, `${INDICATOR_PRIMITIVE_PREFIX}line`));
        break;
      case 'rotation_label':
        // Assuming the factory also uses the prefix
        newPrimitives.push(...createRotationLabelPrimitives(indicator.data, style));
        break;
      case 'internal_axes':
        newPrimitives.push(...createInternalAxesPrimitives(indicator.data));
        break;
      case 'mirror_symbol':
        newPrimitives.push(...createMirrorSymbolPrimitive(indicator.data, style, `${INDICATOR_PRIMITIVE_PREFIX}mirror`));
        break;
      case 'glide_reflection':
        newPrimitives.push(...createGlideReflectionPrimitive(indicator.data, style, `${INDICATOR_PRIMITIVE_PREFIX}glide`));
        break;
    }

    const renderableComponent = EntityManager.getComponent(world, entityId, 'renderables') ?? { primitives: [] };
    
    // Idempotency: remove old indicator primitives before adding new ones.
    const otherPrimitives = renderableComponent.primitives.filter(p => !p.idSuffix.startsWith(INDICATOR_PRIMITIVE_PREFIX));
    
    renderableComponent.primitives = [...otherPrimitives, ...newPrimitives];
    
    // Only set the component if there are any primitives to render.
    if (renderableComponent.primitives.length > 0) {
      EntityManager.setComponent(world, entityId, 'renderables', renderableComponent);
      EntityManager.setComponent(world, entityId, 'dirtyRenders', true);
    } else {
      // If no primitives are left, remove the component to keep the world clean.
      // Also mark as dirty so the renderer knows to remove the old visuals.
      if (EntityManager.hasComponent(world, entityId, 'renderables')) {
          EntityManager.removeComponent(world, entityId, 'renderables');
          EntityManager.setComponent(world, entityId, 'dirtyRenders', true);
    }
  }
  }
}

export const indicatorSystem: System = {
    name: 'indicator',
    inputs: ['indicators', 'styles'] as const,
    outputs: ['renderables', 'dirtyRenders'] as const,
    execute
}; 
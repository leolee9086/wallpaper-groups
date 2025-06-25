import type { World } from '../core/world';
import type { RenderPrimitive } from '../core/component';
import { 
  createPointPrimitive, 
  createLinePrimitive, 
  createRotationLabelPrimitives, 
  createInternalAxesPrimitives 
} from '../factory/PrimitiveFactory';

/**
 * Processes IndicatorComponents to create RenderableComponents for each entity.
 * This system is responsible for creating visual indicators like axes, labels, etc.
 * All created primitives are in the entity's local coordinate space.
 * @param world The ECS world.
 */
export function updateIndicatorSystem(world: World): void {
  for (const entityId of world.entities) {
    if (!world.components.indicators.has(entityId)) {
      continue;
    }

    const indicator = world.components.indicators.get(entityId)!;
    const style = world.components.styles.get(entityId) ?? {};
    const primitives: RenderPrimitive[] = [];

    switch (indicator.shape) {
      case 'point':
        primitives.push(createPointPrimitive(indicator.data, style, 'indicator-point'));
        break;

      case 'line':
        primitives.push(createLinePrimitive(indicator.data, style, 'indicator-line'));
        break;

      case 'rotation_label':
        primitives.push(...createRotationLabelPrimitives(indicator.data, style));
        break;

      case 'internal_axes':
        primitives.push(...createInternalAxesPrimitives(indicator.data));
        break;
    }

    if (primitives.length > 0) {
      // Get existing renderables or create a new component
      const renderableComponent = world.components.renderables.get(entityId) ?? { primitives: [] };
      renderableComponent.primitives.push(...primitives);
      world.components.renderables.set(entityId, renderableComponent);
    }
  }
} 
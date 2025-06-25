import type { World } from '../core/world';
import type { KonvaRenderable } from './geometry.render.system';
import {
  createPointRenderable,
  createLineRenderable,
  createRotationLabelRenderable,
  createInternalAxesRenderable
} from '../factory/KonvaRenderableFactory';

export function updateIndicatorSystem(world: World): KonvaRenderable[] {
  const renderables: KonvaRenderable[] = [];

  for (const entityId of world.entities) {
    if (world.components.indicators.has(entityId)) {
      const indicator = world.components.indicators.get(entityId)!;
      const transform = world.components.transforms.get(entityId);
      const style = world.components.styles.get(entityId) ?? {};
      const entityIdStr = entityId.toString();

      switch (indicator.shape) {
        case 'point':
          renderables.push(createPointRenderable(indicator, style, transform, entityIdStr, 'indicator-point'));
          break;
        
        case 'line':
          renderables.push(createLineRenderable(indicator, style, transform, entityIdStr, 'indicator-line'  ));
          break;
        
        case 'rotation_label':
          renderables.push(...createRotationLabelRenderable(indicator, style, transform, entityIdStr));
          break;
        
        case 'internal_axes':
          renderables.push(...createInternalAxesRenderable(indicator, transform, entityIdStr));
          break;
        
        // @TODO: Handle other shapes like path, circle for indicators
      }
    }
  }

  return renderables;
} 
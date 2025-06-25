import type { World } from '../core/world';
import type { RenderPrimitive } from '../core/component';
import { 
  createPathPrimitive,
  createPolygonPrimitive,
  createLineGeomPrimitive,
  createPointGeomPrimitive
} from '../factory/PrimitiveFactory';

/**
 * Processes GeometryComponents to create RenderableComponents for each entity.
 * This system is responsible for interpreting geometric data and converting it
 * into a list of primitive shapes that can be rendered later.
 * It does not deal with transforms, which are handled by the RenderSystem.
 * @param world The ECS world.
 */
export function updateGeometrySystem(world: World): void {
  for (const entityId of world.entities) {
    if (world.components.geometries.has(entityId)) {
      const geometry = world.components.geometries.get(entityId)!;
      const primitives: RenderPrimitive[] = [];

      switch (geometry.shape) {
        case 'path':
          primitives.push(createPathPrimitive(geometry.data));
          break;
        case 'polygon':
          primitives.push(createPolygonPrimitive(geometry.data));
          break;
        case 'line':
          primitives.push(createLineGeomPrimitive(geometry.data));
          break;
        case 'point':
          primitives.push(createPointGeomPrimitive(geometry.data));
          break;
      }

      if (primitives.length > 0) {
        // For now, we overwrite. A more robust implementation might append.
        world.components.renderables.set(entityId, { primitives });
      }
    }
  }
} 
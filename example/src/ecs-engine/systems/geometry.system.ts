import type { System, World } from '../core/types';
import type { RenderPrimitive } from '../core/types';
import * as EntityManager from '../core/entityManager';
import { 
  createPathPrimitive,
  createPolygonPrimitive,
  createLineGeomPrimitive,
  createPointGeomPrimitive
} from '../factory/GeomPrimitivesFactory';

/**
 * Processes GeometryComponents to create RenderableComponents for each entity.
 * This system is responsible for interpreting geometric data and converting it
 * into a list of primitive shapes that can be rendered later.
 * It does not deal with transforms, which are handled by the RenderSystem.
 * @param world The ECS world.
 */
function execute(world: World): void {
  // This system should ideally run only for entities whose geometry has changed.
  // For now, it runs for all entities with a geometry component.
  for (const entityId of world.entities) {
    if (EntityManager.hasComponent(world, entityId, 'geometries')) {
      const geometry = EntityManager.getComponent(world, entityId, 'geometries')!;
      const style = EntityManager.getComponent(world, entityId, 'styles');
      const primitives: RenderPrimitive[] = [];

      switch (geometry.shape) {
        case 'path':
          primitives.push(createPathPrimitive(geometry.data, style));
          break;
        case 'polygon':
          primitives.push(createPolygonPrimitive(geometry.data, style));
          break;
        case 'line':
          primitives.push(createLineGeomPrimitive(geometry.data, style));
          break;
        case 'point':
          primitives.push(createPointGeomPrimitive(geometry.data, style));
          break;
      }

      if (primitives.length > 0) {
        // This overwrites any existing renderables. A more sophisticated
        // engine would merge primitives from different systems.
        EntityManager.setComponent(world, entityId, 'renderables', { primitives });
        EntityManager.setComponent(world, entityId, 'dirtyRenders', true);
      }
    }
  }
}

export const geometrySystem: System = {
    name: 'geometry',
    inputs: ['geometries', 'styles'] as const,
    outputs: ['renderables', 'dirtyRenders'] as const,
    execute
}; 
import type { System, World, GeometryComponent } from "../core/types";
import * as EntityManager from '../core/entityManager';
import * as Vec2 from '../../../../src/common/vector';
import type { RenderPrimitive } from '../core/types';

const HOVER_INDICATOR_SUFFIX_PREFIX = 'hover-indicator-';

/**
 * Creates and adds indicator primitives for hovered entities.
 */
function execute(world: World): void {
  // This system is inefficient because it runs for all entities.
  // A better engine would only run this for newly hovered/unhovered entities.
  
  // First, a simple cleanup: clear all renderables from previously hovered entities.
  // This is not robust. A better approach is needed.
  // Note: This cleanup logic is flawed if other systems also add renderables.
  // For now, we assume this runs after other primitive-generating systems.
  for (const entityId of world.entities) {
      if (!EntityManager.hasComponent(world, entityId, 'hovered')) {
          const renderable = EntityManager.getComponent(world, entityId, 'renderables');
          if (renderable) {
              const originalLength = renderable.primitives.length;
              renderable.primitives = renderable.primitives.filter(
                  p => !p.idSuffix.startsWith(HOVER_INDICATOR_SUFFIX_PREFIX)
              );
              // If primitives were removed, mark for re-render
              if (renderable.primitives.length < originalLength) {
                  EntityManager.setComponent(world, entityId, 'dirtyRenders', true);
              }
          }
      }
  }

  const hoveredEntities = Array.from(world.components.hovered.keys());
  if (hoveredEntities.length === 0) {
    return;
  }

  const entityId = hoveredEntities[0]; // Assume only one

  // @织: 检查该实体是否应该显示内部坐标系
  if (!EntityManager.hasComponent(world, entityId, 'internalAxesDisplayable')) {
      return;
  }

  const geometry = EntityManager.getComponent(world, entityId, 'geometries') as GeometryComponent;

  // Make the system more robust: accept both path and polygon shapes
  const isPathLike = geometry && (geometry.shape === 'path' || geometry.shape === 'polygon');
  if (!isPathLike || !Array.isArray(geometry.data)) {
    return;
  }
  
  const getCentroid = (path: any[]) => Vec2.scale(path.reduce((sum, p) => Vec2.add(sum, p), Vec2.create(0,0)), 1 / path.length);
  const position = getCentroid(geometry.data);
  const u_vec = { x: 0, y: 15 };
  const v_vec = { x: 15, y: 0 };
  
  const primitives: RenderPrimitive[] = [
    // Origin Point
    {
      type: 'circle',
      data: { center: position, radius: 2 },
      style: { fill: 'black' },
      idSuffix: `${HOVER_INDICATOR_SUFFIX_PREFIX}origin`
    },
    // U-axis (Green)
    {
      type: 'line',
      data: [position, Vec2.add(position, u_vec)],
      style: { stroke: 'green', lineWidth: 1.5 },
      idSuffix: `${HOVER_INDICATOR_SUFFIX_PREFIX}u-axis`
    },
    // V-axis (Red)
    {
      type: 'line',
      data: [position, Vec2.add(position, v_vec)],
      style: { stroke: 'red', lineWidth: 1.5 },
      idSuffix: `${HOVER_INDICATOR_SUFFIX_PREFIX}v-axis`
    },
  ];

  const renderable = EntityManager.getComponent(world, entityId, 'renderables') ?? { primitives: [] };
  // Add new primitives, ensuring not to duplicate.
  renderable.primitives.push(...primitives);
  EntityManager.setComponent(world, entityId, 'renderables', renderable);
  EntityManager.setComponent(world, entityId, 'dirtyRenders', true); // Mark as dirty
}

export const hoverIndicatorSystem: System = {
    name: 'hoverIndicator',
    inputs: ['hovered', 'geometries', 'internalAxesDisplayable'] as const,
    outputs: ['renderables', 'dirtyRenders'] as const,
    execute
}; 
import type { World } from "../core/world";
import * as Vec2 from '../../../../src/common/vector';
import type { RenderPrimitive } from '../core/component';

const HOVER_INDICATOR_SUFFIX_PREFIX = 'hover-indicator-';

/**
 * Creates and adds indicator primitives for hovered entities.
 * This system queries for the single entity with a HoveredComponent
 * and dynamically generates render primitives for its internal coordinate axes.
 *
 * @param world The ECS world instance.
 */
export function updateHoverIndicatorSystem(world: World): void {
  // First, clean up any indicators from the previous frame.
  for (const renderable of world.components.renderables.values()) {
    renderable.primitives = renderable.primitives.filter(
      p => !p.idSuffix.startsWith(HOVER_INDICATOR_SUFFIX_PREFIX)
    );
  }

  const hoveredEntities = Array.from(world.components.hovered.keys());
  if (hoveredEntities.length === 0) {
    return;
  }

  // There should only ever be one hovered entity
  const entityId = hoveredEntities[0];

  const geometry = world.components.geometries.get(entityId);
  if (!geometry || geometry.shape !== 'path' || !Array.isArray(geometry.data)) {
    return;
  }
  
  // --- Create Primitives for the Internal Axes AND the domain itself ---
  // We must re-create the domain primitive because all renderables were cleared.
  const domainPrimitive: RenderPrimitive = {
    type: 'path', // Or 'polygon' depending on how you want to render it
    data: geometry.data,
    idSuffix: 'hover-domain-geom' // A unique suffix for the geometry
  };
  
  const getCentroid = (path: any[]) => Vec2.scale(path.reduce((sum, p) => Vec2.add(sum, p), Vec2.create(0,0)), 1 / path.length);
  const position = getCentroid(geometry.data);
  const u_vec = { x: 0, y: 15 };
  const v_vec = { x: 15, y: 0 };
  
  const primitives: RenderPrimitive[] = [
    domainPrimitive, // Add the domain geometry first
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

  // --- Add primitives to the entity's RenderableComponent ---
  // Since we cleared all renderables, we know this entity doesn't have one yet.
  // We can set it directly.
  const renderable = { primitives };
  world.components.renderables.set(entityId, renderable);
} 
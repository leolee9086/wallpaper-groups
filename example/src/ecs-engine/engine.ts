import { World } from "./core/world";
import { updateTransformSystem } from "./systems/transform.system";
import { updateGeometrySystem, type KonvaRenderable } from './systems/geometry.render.system';
import { updateIndicatorSystem } from './systems/indicator.render.system';
import { updateMotifLabelSystem } from './systems/motif.render.system';

/**
 * Runs all data-processing systems in the correct order.
 * This function takes the world state, processes it, and returns a
 * final, flat array of objects ready for rendering.
 * @param world The ECS world instance.
 * @returns An array of KonvaRenderable objects.
 */
export function runSystems(world: World): KonvaRenderable[] {
    // 1. Mutates world state to calculate world matrices
    updateTransformSystem(world);
    
    // 2. Read world state to produce renderable objects
    const geometryRenderables = updateGeometrySystem(world);
    const indicatorRenderables = updateIndicatorSystem(world);
    const motifRenderables = updateMotifLabelSystem(world);

    // 3. Combine and return the results
    return [...geometryRenderables, ...indicatorRenderables, ...motifRenderables];
}

/**
 * Creates a new, empty World object.
 * The Engine class was removed in favor of a functional approach.
 * This utility function replaces the need for an engine instance just to get a world.
 * @returns A new World instance.
 */
export function createWorld(): World {
    return new World();
} 
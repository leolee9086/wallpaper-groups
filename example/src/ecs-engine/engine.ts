import { World } from "./core/world";
import { updateTransformSystem } from "./systems/transform.system";
import { updateGeometrySystem } from './systems/geometry.system';
import { updateIndicatorSystem } from './systems/indicator.system';
import { updateMotifSystem } from './systems/motif.system';
import { updateRenderSystem } from './systems/render.system';
import type { KonvaRenderable } from './core/render-types';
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
    
    // 2. Process data and create renderable primitives
    updateGeometrySystem(world);
    updateIndicatorSystem(world);
    updateMotifSystem(world);

    // 3. Run the final render system to convert primitives to Konva objects
    return updateRenderSystem(world);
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
import { World } from "./core/world";
import { updateTransformSystem } from "./systems/transform.system";
import { updateGeometrySystem } from './systems/geometry.system';
import { updateIndicatorSystem } from './systems/indicator.system';
import { updateMotifSystem } from './systems/motif.system';
import { updateHitTestSystem } from './systems/hittest.system';
import { updateHoverIndicatorSystem } from './systems/hover_indicator.system';
import { updateRenderSystem } from './systems/render.system';
import type { KonvaRenderable } from './core/render-types';
import type { Point2D } from "../../../src/common/types";

const INPUT_STATE_ENTITY_ID = -1; // A special, reserved ID for the singleton

/**
 * Updates the global input state in the ECS world.
 * @param world The ECS world instance.
 * @param newPos The new mouse position, or null if the mouse left the area.
 */
export function updateInputState(world: World, newPos: Point2D | null): void {
    if (!world.entities.has(INPUT_STATE_ENTITY_ID)) {
        world.entities.add(INPUT_STATE_ENTITY_ID);
    }
    world.components.inputState.set(INPUT_STATE_ENTITY_ID, { mousePosition: newPos });
}

/**
 * Runs all data-processing systems in the correct order.
 * This function takes the world state, processes it, and returns a
 * final, flat array of objects ready for rendering.
 * @param world The ECS world instance.
 * @returns An array of KonvaRenderable objects.
 */
export function runSystems(world: World): KonvaRenderable[] {
    // 0. Clear all ephemeral renderable data from the previous frame.
    // This ensures that each system generates primitives from a clean slate.
    world.components.renderables.clear();

    // 1. Mutates world state to calculate world matrices
    updateTransformSystem(world);
    
    // 2. Determine which entity is being hovered over
    updateHitTestSystem(world);
    
    // 3. Process data and create renderable primitives
    updateGeometrySystem(world);
    updateIndicatorSystem(world);
    updateMotifSystem(world);

    // 4. Add additional primitives for hovered indicators
    updateHoverIndicatorSystem(world);

    // 5. Run the final render system to convert primitives to Konva objects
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
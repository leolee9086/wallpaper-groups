import type { World } from "./world";

/**
 * The interface for all systems in the ECS.
 * A system contains the logic that operates on entities and their components.
 */
export interface ISystem {
    /**
     * Executes the system's logic on the given world.
     * @param world The game world.
     * @param args Any additional arguments the system might need (e.g., delta time, rendering context).
     */
    update(world: World, ...args: any[]): void;
} 
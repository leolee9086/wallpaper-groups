import type { World } from "./types";

/**
 * Creates a new, empty World object.
 * This is the central data store for the entire ECS.
 * @returns An initialized World object.
 */
export function createWorld(): World {
    return {
        nextEntityId: 0,
        entities: new Set(),
        components: {
            metadatas: new Map(),
            geometries: new Map(),
            styles: new Map(),
            transforms: new Map(),
            hierarchies: new Map(),
            indicators: new Map(),
            motifs: new Map(),
            hoverables: new Map(),
            hovered: new Map(),
            internalAxesDisplayable: new Map(),
            inputState: new Map(),
            // Ensure all component maps defined in types.ts are initialized here.
            renderables: new Map(),
            dirtyRenders: new Map(),
        }
    };
} 
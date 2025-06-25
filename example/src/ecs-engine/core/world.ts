import type {
    GeometryComponent,
    HierarchyComponent,
    MetadataComponent,
    MotifComponent,
    StyleComponent,
    TransformComponent,
    IndicatorComponent,
    RenderableComponent,
    HoverableComponent,
    HoveredComponent,
    InputStateComponent
} from "./component";

export type EntityId = number;

/**
 * The central storage for all components, organized by type.
 */
export interface ComponentManager {
    geometries: Map<EntityId, GeometryComponent>;
    hierarchies: Map<EntityId, HierarchyComponent>;
    metadatas: Map<EntityId, MetadataComponent>;
    motifs: Map<EntityId, MotifComponent>;
    styles: Map<EntityId, StyleComponent>;
    transforms: Map<EntityId, TransformComponent>;
    indicators: Map<EntityId, IndicatorComponent>;
    renderables: Map<EntityId, RenderableComponent>;
    hoverables: Map<EntityId, HoverableComponent>;
    hovered: Map<EntityId, HoveredComponent>;
    inputState: Map<EntityId, InputStateComponent>;
}

/**
 * The World class encapsulates the entire ECS state, including all entities
 * and their components. Systems operate on the world.
 */
export class World {
    public entities: Set<EntityId> = new Set();
    public components: ComponentManager = {
        geometries: new Map(),
        hierarchies: new Map(),
        metadatas: new Map(),
        motifs: new Map(),
        styles: new Map(),
        transforms: new Map(),
        indicators: new Map(),
        renderables: new Map(),
        hoverables: new Map(),
        hovered: new Map(),
        inputState: new Map(),
    };

    private _nextEntityId: EntityId = 0;

    /**
     * Creates a new, empty entity.
     * @returns The unique ID of the newly created entity.
     */
    public createEntity(): EntityId {
        const entityId = this._nextEntityId++;
        this.entities.add(entityId);
        return entityId;
    }

    /**
     * Destroys an entity and all its associated components.
     * @param entityId The ID of the entity to destroy.
     */
    public destroyEntity(entityId: EntityId): void {
        if (!this.entities.has(entityId)) {
            return;
        }

        for (const componentMap of Object.values(this.components)) {
            componentMap.delete(entityId);
        }
        this.entities.delete(entityId);
    }
} 
import type { World } from '../core/world';
import * as Transform from '../../../../src/common/transform';
import type { KonvaRenderable } from '../core/render-types';
import * as KonvaFactory from '../factory/KonvaRenderableFactory';

/**
 * The main rendering system. It iterates through all entities with a RenderableComponent
 * and a TransformComponent, applies transformations, and converts them into a flat
 * list of KonvaRenderable objects ready for the rendering engine.
 * @param world The ECS world.
 * @returns An array of `KonvaRenderable` objects.
 */
export function updateRenderSystem(world: World): KonvaRenderable[] {
    const renderables: KonvaRenderable[] = [];

    for (const entityId of world.entities) {
        if (!world.components.renderables.has(entityId) || !world.components.transforms.has(entityId)) {
            continue;
        }

        const renderableComponent = world.components.renderables.get(entityId)!;
        const transformComponent = world.components.transforms.get(entityId)!;
        const entityStyle = world.components.styles.get(entityId) ?? {};
        const m = transformComponent.worldMatrix ?? Transform.createIdentity();

        for (const primitive of renderableComponent.primitives) {
            const id = `render-${entityId}-${primitive.idSuffix}`;
            const style = { ...entityStyle, ...primitive.style };

            let konvaRenderable: KonvaRenderable | null = null;

            switch (primitive.type) {
                case 'circle':
                    konvaRenderable = KonvaFactory.createKonvaCircle(id, primitive, m, style);
                    break;
                case 'line':
                    konvaRenderable = KonvaFactory.createKonvaLine(id, primitive, m, style);
                    break;
                case 'path':
                    konvaRenderable = KonvaFactory.createKonvaPath(id, primitive, m, style);
                    break;
                case 'rect':
                    konvaRenderable = KonvaFactory.createKonvaRect(id, primitive, m, style);
                    break;
                case 'polygon':
                    konvaRenderable = KonvaFactory.createKonvaPolygon(id, primitive, m, style);
                    break;
                case 'text':
                    konvaRenderable = KonvaFactory.createKonvaText(id, primitive, m, style);
                    break;
            }
            if (konvaRenderable) {
                renderables.push(konvaRenderable);
            }
        }
    }

    return renderables;
} 
import type { RendererAdapter } from "../RendererAdapter";
import type { World, EntityId, KonvaRenderable } from "../../core/types";
import { generateKonvaObjectsForEntity } from "../../systems/rendering";

/**
 * Konva 渲染适配器：复用现有的 `generateKonvaObjectsForEntity`，实现 RendererAdapter 接口。
 */
export const konvaAdapter: RendererAdapter<KonvaRenderable> = {
  createRenderablesForEntity(world: World, entityId: EntityId): KonvaRenderable[] {
    return generateKonvaObjectsForEntity(world, entityId);
  },
};


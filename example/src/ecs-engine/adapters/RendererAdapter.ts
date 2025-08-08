import type { EntityId, World } from "../core/types";

/**
 * 渲染适配器接口：将 ECS 世界中的一个实体转换为目标渲染器可消费的渲染对象数组。
 * 通过该接口，可以在不修改系统与数据结构的前提下，切换不同渲染后端（Konva/Canvas/WebGL/SVG等）。
 */
export interface RendererAdapter<TRenderable> {
  /**
   * 为指定实体创建渲染对象数组。
   * - 输入：ECS 的 `world` 与 `entityId`
   * - 输出：目标渲染后端的对象数组；若该实体无需渲染，返回空数组
   */
  createRenderablesForEntity: (world: World, entityId: EntityId) => TRenderable[];
}


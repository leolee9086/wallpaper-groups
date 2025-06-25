# 这个区段由开发者编写,未经允许禁止AI修改

---

## 织的修改记录

### 2025-06-25 - 创建 KonvaRenderable 工厂

- **文件**: `KonvaRenderableFactory.ts`
- **初始创建**:
    1.  创建了 `KonvaRenderableFactory.ts` 文件，用于集中管理 `KonvaRenderable` 对象的创建逻辑。
    2.  从 `systems/indicator.render.system.ts` 迁移了 `createPointRenderable`, `createLineRenderable`, `createRotationLabelRenderable`, `createInternalAxesRenderable` 四个函数。
- **目的**: 建立一个专门的工厂，负责将 ECS 组件数据转换为 Konva.js 可以渲染的配置对象，以实现关注点分离，并提高渲染逻辑的可重用性和可维护性。 
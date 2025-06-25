# 这个区段由开发者编写,未经允许禁止AI修改

---

## 织的修改记录

### 2025-06-25 - 重构 Indicator 渲染逻辑

- **文件**: `indicator.render.system.ts`
- **修改**:
    1.  将 `createPointRenderable`, `createLineRenderable`, `createRotationLabelRenderable`, `createInternalAxesRenderable` 等函数移至 `factory/KonvaRenderableFactory.ts`。
    2.  清理了该文件中不再需要的 `Transform`, `Vec2`, `Point2D` 等导入。
    3.  现在该文件只包含 `updateIndicatorSystem`，其依赖于从工厂导入的创建函数。
- **原因**: 将渲染对象的创建逻辑集中到工厂模块中，使 `indicator.render.system.ts` 更专注于系统层面的更新循环，提高了代码的模块化和可维护性。

### 2025-06-25 - 分离 Path 和 Polygon 渲染逻辑

- **文件**: `geometry.render.system.ts`
- **修改**:
    1.  将 `shape: 'path'` 的渲染配置修改为 `closed: false` 并设置 `fill: 'transparent'`，使其作为开放路径渲染。
    2.  修正了 `shape: 'polygon'` 的渲染逻辑，移除了多余的手动闭合路径点的操作，仅依赖 `closed: true` 配置项进行渲染。
- **原因**: 为了在渲染层实现 `path` (开放路径) 和 `polygon` (封闭多边形) 的语义和行为分离。此修改解决了 `path`被错误渲染为封闭图形的问题，并优化了 `polygon` 的渲染实现，使其更简洁和正确。 
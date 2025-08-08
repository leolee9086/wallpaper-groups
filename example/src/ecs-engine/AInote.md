# 这个区段由开发者编写,未经允许禁止AI修改

---

## 织的修改记录

### 2025-06-25 - 修正实例化类型错误

- **文件**: `instantiation.ts`
- **修改**: 将处理 `indicator` 属性时的类型断言从 `GeometryComponent` 修正为 `IndicatorComponent`。
- **原因**: 修复了由于类型不匹配导致的 TypeScript 编译错误。原先的 `prop.data as GeometryComponent` 是一个复制粘贴错误，导致无法将支持更多 shape 类型的 `GeometryComponent` 赋值给 `IndicatorComponent`。

### 2025-06-26 - ECS 架构分层与 Vue 适配器重构

- **概述**: 对整个 ECS 引擎进行了一次彻底的架构重构，将其划分为三个清晰的层次：`core` (框架无关核心), `systems` (原子化系统), 和 `vue` (Vue 适配器)。
- **目标**: 解决性能问题，理清数据流，并实现业务逻辑与视图的完全解耦。

- **主要修改**:
    1.  **净化 `WallpaperCanvas.vue`**: 移除了所有业务逻辑、状态管理和系统调用，使其成为一个纯粹的"傻瓜"渲染组件。
    2.  **创建 `vue/` 适配器层**:
        -   `vue/manager.ts`: 封装了所有对 `World` 的写操作（如根据 props 重建世界、处理 UI 事件更新悬停状态等）。
        -   `vue/engine.ts`: 创建了 `useWallpaperEngine` 这个 Vue Composable，它作为视图和核心引擎之间的唯一桥梁。它负责管理响应式状态，监听 `props` 变化，编排 `manager` 和 `engine` 的调用，并向视图层暴露干净的 `renderables` 数据和事件处理器。
    3.  **统一类型定义**: 将所有 ECS 相关的类型定义（包括 `Component`, `World`, `KonvaRenderable` 等）统一到 `core/types.ts` 中，删除了冗余的类型文件。
    4.  **重构所有 `System`**: 将 `systems/` 目录下的所有文件改造成符合统一 `System` 接口的模块，明确了其输入输出依赖。
    5.  **明确数据流**: 在 `useWallpaperEngine` 中，将渲染逻辑从隐式的 `computed` 改为显式的 `ref` 和命令式的更新流程，确保了数据流的稳定性和可预测性。

- **成果**:
    - 实现了彻底的关注点分离。
    - 核心引擎逻辑与 Vue 框架完全解耦，增强了可移植性。
    - 为未来实现更智能的、基于依赖分析的系统调度奠定了基础。 

### 2025-08-08 - 引入通用渲染适配器接口，完成 Konva 适配

- 新增 `adapters/RendererAdapter.ts` 定义渲染适配器接口，使渲染后端可插拔。
- 新增 `adapters/konva/adapter.ts`，基于现有 `systems/rendering.ts` 的 `generateKonvaObjectsForEntity` 实现 Konva 适配器。
- 调整 `vue/updater.ts` 使用适配器生成渲染对象，默认注入 Konva 实现，后续可替换为 Canvas/WebGL/SVG。
- 未改动领域库与系统行为，仅解耦渲染输出路径，保持示例行为一致。
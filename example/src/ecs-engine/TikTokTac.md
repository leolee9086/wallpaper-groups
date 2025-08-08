## 📏 TikTokTac 管理规则

### 🔄 滚动规则
- 文档长度限制: 最大200行，建议150行内
- 已完成循环: 最多保留3个，其余移至 `archive/completed-cycles.md`
- 问题池: 每类最多保留10个，解决的问题移至归档
- 技术债务: 已清理项目移至归档，保持当前视图简洁

### 📋 滚动触发条件
必须滚动 (任一条件满足):
- 文档行数 > 200行
- 已完成循环 > 3个
- 问题池单类 > 10个

滚动操作:
1. 已完成循环 → `archive/completed-cycles-[YYYY-MM].md`
2. 解决的问题 → `archive/solved-issues-[YYYY-MM].md`  
3. 清理的技术债务 → `archive/tech-debt-cleared-[YYYY-MM].md`
4. 在本文档末尾记录归档时间和位置

### ⏰ 维护周期
- 每日: 更新当前Tik状态
- 每周: 检查行数，必要时执行滚动
- 每月: 整理归档，清理无效链接

---

## 🔄 当前循环状态

### 🔥 Tik (执行中🔧)
计划阶段，仅制定“ECS 通用化与清晰化”改造方案，不修改代码

目标: 让 `example/src/ecs-engine` 更加通用、清晰、可移植，减少对 Konva/Vue 的耦合，明确输入输出边界。

范围:
- 不改 `src/` 领域库，仅限 `example/src/ecs-engine`。
- 不引入新三方库。

产出物（本循环交付）:
- 抽象渲染接口 `RendererAdapter` 与 `RenderPrimitive` 规范化文档
- 渲染适配层重命名与目录清晰化（Konva 适配层 → `adapters/konva`）
- 系统依赖声明补全，系统粒度收敛（仅数据→数据，不含渲染）
- `useWallpaperEngine` 对外 API 明确（输入 props/输出 renderables/事件）

### ⏳ Tok (待定执行)
任务: 通用化改造落地实现与最小回归验证
问题: 需要确保 Vue 组件与示例页面无感知变更
预计时间: 3小时 | 开始时间: [待填]
执行状态: 待开始

🎯 核心目标:
- [ ] 明确 `RendererAdapter` 接口并实现 `konva` 版本
- [ ] 将渲染系统解耦为“生成渲染图元数据”与“适配器转UI对象”两步
- [ ] 梳理系统 inputs/outputs，删除隐式副作用

📋 详细执行计划:
- 阶段1: 接口与类型梳理 (1h) 待开始
  - [ ] 整理并固定 `RenderPrimitive`、`KonvaRenderable` 的映射关系
  - [ ] 补齐 `systems/*` 的 inputs/outputs 注解
  > 📄 详细说明: → `docs/ecs-refactor-interfaces.md`

- 阶段2: 适配层落地 (1h) 待开始
  - [x] 新增 `adapters/konva/adapter.ts` 并接入 updater
  - [ ] `rendering.ts` 仅输出 `RenderPrimitive` 队列，不直接产出 Konva 对象（下一步）

- 阶段3: 集成与回归 (1h) 待开始
  - [x] 更新 `vue/updater.ts` 使用适配器
  - [ ] 运行示例并验证 17 群渲染

🔗 相关文档:
- 技术方案: → `docs/ecs-refactor-interfaces.md`
- 问题分析: → `docs/ecs-refactor-problems.md`  
- 测试计划: → `docs/ecs-refactor-tests.md`

### 📋 Tak (修正)
执行后的小调整，优化命名与目录结构

## ✅ 已完成循环 (最多保留3个)
（无）

## 📋 问题池 (每类最多10个)

### 🔴 高优先级 (当前: 0/10)
- [ ] 

### 🟡 中优先级 (当前: 0/10)
- [ ] 

### 🟢 低优先级 (当前: 0/10)
- [ ] 

### ✅ 已解决 (最近3个)
- [x] 初始化本循环规划 (本文件)


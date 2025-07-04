# 这个区段由开发者编写,未经允许禁止AI修改

## 开发者要求
- 将PrimitiveFactory.ts拆分为多个专门的文件，一个预设类型一个文件
- 禁止使用类，使用函数式编程风格
- 补充渲染对称群符号需要的预设
- 保持与原有PrimitiveFactory.ts中函数的一致性

---

## 修改记录

### 2025-07-04 16:35:01 - GeomPrimitivesFactory重构
**问题**: PrimitiveFactory.ts文件过长（198行），功能混合，难以维护和扩展。需要为对称群符号渲染添加专门的预设。

**重构内容**:
1. **创建GeomPrimitivesFactory目录结构**:
   - `basic.ts`: 基础图元（point, line, path, polygon）
   - `geometry.ts`: 几何图元（geom-* 系列）
   - `indicators.ts`: 指示器图元（rotation_label, internal_axes, mirror_symbol, glide_reflection）
   - `motif.ts`: 主题图元（motif_label, motif_symbol, motif_geometry）
   - `index.ts`: 统一导出

2. **新增对称群符号预设**:
   - `createMirrorSymbolPrimitive`: 镜像标记（实线+箭头+标签）
   - `createGlideReflectionPrimitive`: 滑移反射标记（虚线+箭头+标签）
   - 支持不同的标记类型和样式配置

3. **函数式设计**:
   - 所有函数都是纯函数
   - 统一的参数接口：`(data, style?, idSuffix?)`
   - 清晰的类型定义和注释

**技术说明**:
- 镜像标记使用实线+箭头+文字标签的组合
- 滑移反射标记使用虚线+箭头+文字标签的组合
- 所有预设都支持自定义样式和ID后缀
- 保持了与原有PrimitiveFactory.ts函数的完全兼容性

**文件结构**:
```
example/src/ecs-engine/factory/
├── GeomPrimitivesFactory/          # 几何图元工厂
│   ├── basic.ts                    # 基础图元
│   ├── geometry.ts                 # 几何图元
│   ├── indicators.ts               # 指示器图元
│   ├── motif.ts                    # 主题图元
│   └── index.ts                    # 统一导出
├── RenderableFactory/              # 渲染对象工厂
│   ├── forKonva/                   # Konva渲染器
│   │   ├── basic.ts                # 基础图元渲染器
│   │   ├── geometry.ts             # 几何图元渲染器
│   │   ├── motif.ts                # 主题图元渲染器
│   │   └── index.ts                # 统一导出
│   └── index.ts                    # 主工厂入口
├── PrimitiveFactory.ts.old         # 备份文件
└── KonvaRenderableFactory.ts.old   # 备份文件
```

### 2025-07-04 16:42:54 - RenderableFactory重构
**问题**: KonvaRenderableFactory.ts是单文件，包含所有渲染器函数，没有考虑多渲染器支持，文件组织不够清晰，难以扩展。

**重构内容**:
1. **创建RenderableFactory目录结构**:
   - `forKonva/`: Konva渲染器子目录
     - `basic.ts`: 基础图元渲染器（circle, line, path, polygon）
     - `geometry.ts`: 几何图元渲染器（rect）
     - `motif.ts`: 主题图元渲染器（text）
     - `index.ts`: 统一导出
   - `index.ts`: 主工厂入口，提供统一接口

2. **统一接口设计**:
   - `createKonvaRenderable()`: 创建Konva渲染对象的主工厂函数
   - `createRenderable()`: 支持多渲染器的主工厂函数
   - 渲染器类型枚举：`'konva' | 'webgl' | 'canvas2d'`

3. **简化调用方式**:
   - 将rendering.ts中的switch语句简化为单一函数调用
   - 统一的参数接口和错误处理
   - 为未来多渲染器支持奠定基础

**技术说明**:
- 保持了与原有KonvaRenderableFactory.ts函数的完全兼容性
- 简化了rendering.ts中的渲染逻辑
- 为WebGL、Canvas2D等渲染器预留了扩展空间
- 统一的错误处理和类型安全 
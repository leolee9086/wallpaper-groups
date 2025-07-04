## 📏 TikTokTac 管理规则

### 🔄 滚动规则
- **文档长度限制**: 最大200行，建议150行内
- **已完成循环**: 最多保留3个，其余移至 `archive/completed-cycles.md`
- **问题池**: 每类最多保留10个，解决的问题移至归档
- **技术债务**: 已清理项目移至归档，保持当前视图简洁

### 📋 滚动触发条件
**必须滚动** (任一条件满足):
- 文档行数 > 200行
- 已完成循环 > 3个
- 问题池单类 > 10个

**滚动操作**:
1. 已完成循环 → `archive/completed-cycles-[YYYY-MM].md`
2. 解决的问题 → `archive/solved-issues-[YYYY-MM].md`  
3. 清理的技术债务 → `archive/tech-debt-cleared-[YYYY-MM].md`
4. 在本文档末尾记录归档时间和位置

### ⏰ 维护周期
- **每日**: 更新当前Tik状态
- **每周**: 检查行数，必要时执行滚动
- **每月**: 整理归档，清理无效链接

---

## 🔄 当前循环状态

### 🔥 **Tik** (已完成✅) 
- [x] **任务**: 重构所有壁纸群组的 `calculator`
- [x] **问题**: 旧的 `calculator` 实现不统一，返回数据结构不一致，难以维护和扩展，并且缺少对交互的支持。
- [x] **核心目标**:
  - [x] 将所有 `calculator` 函数重构为统一返回 `GraphicBlueprint` 类型。
  - [x] 在 `GraphicBlueprint` 中添加必要的 `transform`、`style`、`hoverable` 和 `displays_internal_axes_on_hover` 属性。
  - [x] 在 `wallpaper-data.ts` 中重新注册所有 `calculator`。
  - [x] 清理所有无用的 `.old.ts`, `.fix.ts` 和 `.copy` 文件。

### ⏳ **Tok** (已完成✅)
**任务**: 重构所有壁纸群组的 `calculator` (执行完毕)
**执行状态**: ✅已完成

### 📋 **Tak** (待定)  
- [ ] 检查所有壁纸群在界面上的显示是否正确。
- [ ] 检查所有基本域的悬停效果和坐标轴显示是否正确。

## ✅ 已完成循环 (最多保留3个)

### **循环 #2**: 重构所有壁纸群组的 `calculator` ✅
**任务**: 将所有 `calculator` 函数重构为统一返回 `GraphicBlueprint`。
**完成状态**: ✅ 所有 17 个壁纸群的 `calculator` 都已重构完毕，并清理了项目中的无用文件。
**成果**:
- ✅ 代码结构更清晰、统一、易于维护。
- ✅ 为后续实现更复杂的交互功能（如选中、拖拽）打下了坚实的基础。
- ✅ 修复了之前多个群组悬停无效的 BUG。
**完成时间**: 2025-06-26 02:08

### **循环 #[1]**: 项目初始化与核心数据结构定义 + 完整README文档体系 ✅
**任务**: 搭建项目基本框架，定义核心数据结构，并创建详细的README文档。
**完成状态**: ✅ 项目基础稳固，文档体系完整。
**成果**:
- ✅ 创建了包含 `src`, `test`, `docs` 的标准项目结构。
- ✅ 定义了 `Vector`, `Point`, `TransformMatrix` 等核心数据结构。
- ✅ **完成了全部17种壁纸群的README文档**，包含详细的数学和实现说明。
**完成时间**: 2024-06-24 23:04

> 📁 **更多历史循环**: → `archive/completed-cycles-[YYYY-MM].md`

---

## 📋 问题池 (每类最多10个)

### 🔴 高优先级 (当前: 0/10)
- [ ] 

### 🟡 中优先级 (当前: 0/10)
- [ ] 

### 🟢 低优先级 (当前: 0/10)
- [ ] 

### ✅ 已解决 (最近3个)
- [x] **RenderableFactory重构**: 将KonvaRenderableFactory.ts拆分为RenderableFactory目录结构，创建了forKonva子目录，按图元类型组织文件（basic.ts、geometry.ts、motif.ts），为多渲染器支持奠定基础 (2025-07-04 16:42)
- [x] **GeomPrimitivesFactory重构**: 将PrimitiveFactory.ts拆分为多个专门的文件，创建了GeomPrimitivesFactory目录结构，包含basic.ts、geometry.ts、indicators.ts、motif.ts，并补充了镜像标记、滑移反射等对称群符号的预设 (2025-07-04 16:35)
- [x] **cmm群indicator数据结构不匹配**: 修复了cmm.calculator.ts中rotation_label indicator的数据结构，从`{ center, order }`改为`{ position, startAngle, endAngle }`，解决了渲染时的`Cannot read properties of undefined (reading 'x')`错误 (2025-07-04 14:54)

### 🔧 正在解决
- [ ] 核心数据结构定义 (当前循环进行中)

--- 
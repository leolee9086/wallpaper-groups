# 这个区段由开发者编写,未经允许禁止AI修改

---

## 2024-07-04 p2群组schema和toBasis支持 by 织

### 本次修改内容
1. **添加p2Schema**：定义了用户友好的参数输入schema，包括晶格参数和基本域分割类型
2. **添加createP2BasisFromUserInput函数**：将用户输入转换为标准basis格式
3. **重构P2UserInput接口**：简化用户输入接口，使用divisionType替代嵌套的division对象
4. **更新wallpaper-data.ts配置**：为p2群组添加schema、toBasis和defaultParams配置
5. **统一参数输入界面**：p2群组现在支持schema驱动的用户友好参数输入

### 修改原因
- 统一所有群组的参数输入方式，提升用户体验
- 为p2群组提供直观的参数控制界面
- 简化用户输入接口，避免复杂的嵌套对象
- 支持条件显示预览画布功能（正交晶格时显示，斜晶格时隐藏）

### 参数说明
- **cellWidth**: 晶格宽度（basis1的x分量），范围10-300，默认100
- **cellHeight**: 晶格高度（basis2的y分量），范围10-300，默认100  
- **offset**: x方向偏移（basis2的x分量），范围-100到100，默认20
- **divisionType**: 基本域分割类型，可选'triangle'、'parallelogram'、'irregular'，默认'triangle'
- **ratio**: 不规则分割比例，范围0.1-0.9，默认0.25（仅在divisionType为'irregular'时使用）

### 技术实现
- 使用zod进行参数验证和类型安全
- 保持与现有calculateP2Asset函数的兼容性
- 智能处理ratio参数（仅在irregular类型时使用）
- 支持条件预览画布显示（基于tilingUnitNode存在性）

### 分割类型说明
- **triangle**: 三角形分割，基本域为三角形
- **parallelogram**: 平行四边形分割，基本域为平行四边形
- **irregular**: 不规则分割，通过ratio参数控制分割线位置

---

如需详细实现思路或遇到问题，可查阅本文件历史或联系织~ 
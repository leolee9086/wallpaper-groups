# 这个区段由开发者编写,未经允许禁止AI修改

---

## 2024-07-04 p1群组schema和toBasis支持 by 织

### 本次修改内容
1. **添加p1Schema**：定义了用户友好的参数输入schema，包括cellWidth（晶格宽度）、cellHeight（晶格高度）、offset（x方向偏移）
2. **添加createP1BasisFromUserInput函数**：将用户输入转换为标准basis格式
3. **更新wallpaper-data.ts配置**：为p1群组添加schema、toBasis和defaultParams配置
4. **统一参数输入界面**：p1群组现在支持schema驱动的用户友好参数输入

### 修改原因
- 统一所有群组的参数输入方式，提升用户体验
- 为p1群组提供直观的参数控制界面
- 支持条件显示预览画布功能（正交晶格时显示，斜晶格时隐藏）

### 参数说明
- **cellWidth**: 晶格宽度（basis1的x分量），范围10-300，默认100
- **cellHeight**: 晶格高度（basis2的y分量），范围10-300，默认100  
- **offset**: x方向偏移（basis2的x分量），范围-100到100，默认20

### 技术实现
- 使用zod进行参数验证和类型安全
- 保持与现有calculateP1Asset函数的兼容性
- 支持条件预览画布显示（基于tilingUnitNode存在性）

---

如需详细实现思路或遇到问题，可查阅本文件历史或联系织~ 
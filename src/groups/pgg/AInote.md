# 这个区段由开发者编写,未经允许禁止AI修改

---

## 2024-12-19 (织)

### 为pgg群组添加schema和toBasis支持

- **目标**: 让pgg群组支持用户友好的参数输入界面，与其他群组保持一致的接口模式
- **修改内容**:
  - 在 `pgg.calculator.ts` 中添加了 `pggSchema` 函数，定义用户输入参数验证规则
  - 添加了 `createPggBasisFromUserInput` 函数，用于将用户输入转换为basis向量
  - 在 `wallpaper-data.ts` 中为pgg配置添加了schema、toBasis和defaultParams
- **参数设计**:
  - 使用 `width` 和 `height` 参数控制矩形晶格的宽高（范围10-500，默认150x100）
  - 与pm、cm、cmm、pg等矩形群组保持一致的参数命名和范围
  - 确保basis计算逻辑与现有的 `createPggFromUserInput` 函数一致
- **接口一致性**: 现在pgg与其他已有schema的群组（pm、cm、cmm、p31m、p3m1、p4、p4m、p4g、p6、p6m、pg）保持一致的接口模式 
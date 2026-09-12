# 📐 @domain/wallpaper-groups

一个用于计算几何的领域核心库，致力于精确实现全部17种平面晶体群（壁纸群）的对称性算法。

## 🎯 项目目标

本项目旨在提供一套高性能、高精度、经过充分测试的计算工具，用于识别、分类和生成具有特定壁纸群对称性的二维图案。它是所有需要进行平面周期性图案分析与生成的上层应用的"数学引擎"。

## 🏛️ 架构定位

- **层级**: `领域集开发`
- **上游依赖**: `工具集开发` (例如：`@foundation/vector-math`)
- **下游服务**: `应用层开发` (例如：`@app/aigc-pattern-generator`)

## ✨ 特性

- **完整实现**: 覆盖全部17种壁纸群，从 `p1` 到 `p6m`。
- **核心算法**:
  - 对称操作检测 (平移、旋转、反射、滑移反射)
  - 晶格识别与基本域提取
  - 基于对称性的图案生成
- **高精度**: 使用浮点数容差处理，确保计算的鲁棒性。
- **TypeScript First**: 提供完整的类型定义，保证类型安全。

## 🚀 快速开始 (预期)

```typescript
import { WallpaperGroupAnalyzer } from '@domain/wallpaper-groups';

// 示例：分析一个图案的对称性
const analyzer = new WallpaperGroupAnalyzer(patternData);
const groupType = analyzer.identifyGroup(); // e.g., "p4g"

console.log(`Detected wallpaper group: ${groupType}`);
```

## 📚 文档

详细的算法说明和API参考，请参见 `/docs` 目录。

## 赞赏

如果这个项目帮到了你，可以请我喝杯咖啡：

![赞赏码](assets/sponsor-qr.png)

也欢迎通过 [爱发电](https://afdian.net/a/leolee9086) 支持。
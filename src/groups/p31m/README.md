# Wallpaper Group: p31m

## 1. 核心特征

`p31m` 群组代表"六角晶格上的3重旋转与镜面反射（不通过旋转中心）"(Hexagonal lattice with 3-fold Rotation and Mirror reflections not through rotation centers)。它包含平移对称性、3重旋转对称性和特定方向的镜面反射，是p3m1群的对偶群。

- **IUC 标识**: `p31m`
- **Orbifold 标识**: `3*3`
- **对称性**: 平移 + 3重旋转 + 镜面反射
- **晶格要求**: 必须是六角晶格（基向量等长，60度夹角）
- **镜面特征**: 镜面线不通过3重旋转中心

## 2. 对称元素清单

在一个原胞（Primitive Cell）内，`p31m` 群组包含以下对称操作：

- **平移 (Translation)**: 由六角晶格基向量定义的基础重复
- **3重旋转 (3-fold Rotation)**: 绕特定中心120度、240度旋转
- **镜面反射 (Mirror Reflection)**: 不通过3重旋转中心的反射线
- **镜面配置**: 镜面线垂直于晶格的某些方向
- **反射轴方向**: 镜面线垂直于晶格的主要边

## 3. 晶格类型

- **六角晶格 (Hexagonal Lattice)**
  - 基向量 `basis1` 和 `basis2` 长度必须相等：`|basis1| = |basis2|`
  - 基向量之间的角度必须是60度或120度
  - 镜面线与晶格边有特定的垂直关系

## 4. 基本域 (Fundamental Domain)

- 基本域是原胞的六分之一
- 形状为不规则三角形（不等边三角形）
- 边界由镜面线和旋转中心的影响区域定义
- 通过旋转和反射可以生成完整的六角形原胞

## 5. 平铺与变换逻辑

计算 `p31m` 图案的核心思想是"旋转与垂直镜面的组合"：
1. **从基元到基本域**: 将基础图案放置在不规则三角形内
2. **应用镜面反射**: 通过不通过旋转中心的镜面线生成反射副本
3. **应用3重旋转**: 通过120度旋转完成原胞
4. **从原胞到全图**: 将完整原胞按照六角晶格重复

### 5.1. 原胞生成 (Motif -> Primitive Cell)

假设我们有一个基元 (Motif) `M`，并将其放置在基本域内。

1. **单位操作 (Identity)**:
   - 基元 `M` 本身
   - 变换矩阵为单位矩阵 `[1, 0, 0, 1, 0, 0]`

2. **镜面反射操作**:
   - 沿垂直于晶格边的镜面线反射
   - 镜面线不通过3重旋转中心
   - 产生基元的镜像副本

3. **3重旋转操作**:
   - 120度旋转：应用于所有镜面反射的结果
   - 240度旋转：应用于所有镜面反射的结果

### 5.2. 镜面线配置

#### 5.2.1. 镜面线特征
- **垂直于晶格边**: 镜面线垂直于六角晶格的边
- **不通过旋转中心**: 这是p31m群的关键特征
- **中点通过**: 镜面线通过晶格边的中点

#### 5.2.2. 与p3m1的对比
```typescript
// p31m群的镜面线（垂直于晶格边）
const p31mMirrors = [
  { direction: "perpendicular to basis1", throughCenter: false },
  { direction: "perpendicular to basis2", throughCenter: false },
  { direction: "perpendicular to (basis1-basis2)", throughCenter: false }
];

// p3m1群的镜面线（平行于晶格轴）
const p3m1Mirrors = [
  { direction: "parallel to basis1", throughCenter: true },
  { direction: "parallel to basis2", throughCenter: true },
  { direction: "parallel to (basis1+basis2)", throughCenter: true }
];
```

### 5.3. 对称操作关系

p31m群中的对称操作关系：
```
R₁₂₀³ = I (3重旋转的立方等于恒等)
M₁² = I, M₂² = I, M₃² = I (镜面反射的平方等于恒等)
镜面线与旋转中心的位置关系不同于p3m1
```

### 5.4. 晶格平铺 (Primitive Cell -> Full Pattern)

1. **确定网格范围**:
   - 根据视口和六角基向量计算整数网格范围

2. **遍历与平移**:
   - 遍历所有网格位置 `(i, j)`
   - 计算平移向量 `T = i * basis1 + j * basis2`
   - 应用平移到完整的六重对称原胞

### 5.5. 对称元素的可视化

- **网格线**:
  - 绘制六角网格，突出对称性

- **3重旋转中心标记**:
  - 用"3"符号标记旋转中心
  - 显示120度旋转箭头

- **镜面反射线**:
  - 绘制垂直于晶格边的实线
  - 强调不通过旋转中心的特征

## 6. 数学性质

### 6.1. 群结构

- **群阶**: 每个原胞包含6个对称操作
- **生成元**: 两个平移 + 一个120度旋转 + 一个镜面反射
- **非交换性**: 旋转与反射操作不完全交换

### 6.2. 对称操作关系

```
R³ = I (旋转操作的三次方)
M² = I (镜面反射的平方)
镜面与旋转中心的位置关系产生特殊的群结构
包含p3群作为指标2的子群
```

### 6.3. 与p3m1的对偶关系

- **镜面位置对偶**: p31m的镜面垂直于p3m1的镜面方向
- **相同群阶**: 两个群具有相同的对称操作数量
- **不同基本域**: 基本域形状不同但面积相等

## 7. 应用场景

`p31m` 群的图案常见于：

- **传统工艺**: 某些陶瓷和纺织品图案
- **建筑装饰**: 特殊的六角瓷砖图案
- **自然界**: 某些矿物晶体、生物结构
- **现代设计**: 具有特殊镜面对称的装饰图案
- **科学可视化**: 某些物理现象的图形表示
- **艺术创作**: 探索镜面对称性的艺术作品

## 8. 识别特征

如何识别一个图案是否为p31m群：

1. **寻找3重旋转中心**: 查找120度旋转对称点
2. **确认镜面线位置**: 寻找不通过旋转中心的镜面线
3. **验证垂直关系**: 镜面线应该垂直于晶格的主要边
4. **检查六角晶格**: 基向量应该等长且成60度角
5. **区分p3m1**: 确认镜面线不是通过旋转中心

## 9. 与其他六角群的区别

### 9.1. p31m vs p3m1
| 特征 | p31m群 | p3m1群 |
|------|--------|--------|
| 镜面线位置 | 不通过旋转中心 | 通过旋转中心 |
| 镜面线方向 | 垂直于晶格边 | 平行于晶格轴 |
| 基本域形状 | 不等边三角形 | 等边三角形 |
| 设计特征 | 边缘镜面对称 | 中心镜面对称 |

### 9.2. p31m vs p3
| 特征 | p31m群 | p3群 |
|------|--------|------|
| 反射 | 镜面反射 | 无 |
| 对称操作数 | 6个 | 3个 |
| 基本域大小 | 1/6原胞 | 1/3原胞 |
| 设计约束 | 高 | 中等 |

### 9.3. p31m vs p6m
| 特征 | p31m群 | p6m群 |
|------|--------|-------|
| 旋转对称 | 仅3重 | 3重+6重 |
| 镜面线数 | 3条 | 6条 |
| 对称操作数 | 6个 | 12个 |
| 镜面配置 | 不通过旋转中心 | 混合配置 |

## 10. 计算实现要点

### 10.1. p31m群对称操作生成

```typescript
function generateP31mSymmetries(
  motif: Motif, 
  rotationCenter: Point,
  basis1: Vector,
  basis2: Vector
): Motif[] {
  const operations = [];
  
  // Identity
  operations.push(motif);
  
  // 镜面反射（垂直于晶格边）
  const mirrorPerpendiculars = [
    { x: basis1.y, y: -basis1.x },  // 垂直于basis1
    { x: basis2.y, y: -basis2.x },  // 垂直于basis2
    { x: (basis1.y - basis2.y), y: -(basis1.x - basis2.x) }  // 垂直于basis1-basis2
  ];
  
  for (const perpDir of mirrorPerpendiculars) {
    // 镜面线通过晶格边的中点，不通过旋转中心
    const mirrorPoint = calculateMidpoint(basis1, basis2);
    operations.push(mirrorReflection(motif, mirrorPoint, perpDir));
  }
  
  // 120度和240度旋转
  for (let i = 1; i < 3; i++) {
    const angle = i * 2 * Math.PI / 3;
    operations.push(rotate(motif, rotationCenter, angle));
  }
  
  return operations;
}
```

### 10.2. 镜面线计算（垂直配置）

```typescript
function calculateP31mMirrorLines(
  basis1: Vector,
  basis2: Vector,
  origin: Point
): Line[] {
  // 计算垂直于晶格边的镜面线
  return [
    {
      point: { x: origin.x + basis1.x/2, y: origin.y + basis1.y/2 },
      direction: { x: basis1.y, y: -basis1.x }  // 垂直于basis1
    },
    {
      point: { x: origin.x + basis2.x/2, y: origin.y + basis2.y/2 },
      direction: { x: basis2.y, y: -basis2.x }  // 垂直于basis2
    },
    {
      point: { x: origin.x + (basis1.x-basis2.x)/2, y: origin.y + (basis1.y-basis2.y)/2 },
      direction: { x: (basis1.y-basis2.y), y: -(basis1.x-basis2.x) }  // 垂直于差向量
    }
  ];
}
```

### 10.3. 基本域验证

```typescript
function validateP31mBasicDomain(motif: Motif): boolean {
  // 验证基本域是否为合适的不等边三角形
  const boundingShape = calculateBoundingShape(motif);
  return isTriangle(boundingShape) && 
         !isEquilateral(boundingShape) &&
         hasCorrectP31mShape(boundingShape);
}
```

## 11. 设计考虑

### 11.1. 镜面位置的影响
- **边缘对称**: 镜面线在边缘位置产生不同的视觉效果
- **非中心镜面**: 不通过旋转中心的镜面要求特殊的设计处理

### 11.2. 视觉特征
- **边界强调**: 镜面线位置使得晶格边界成为视觉焦点
- **非对称基元**: 基本域的不规则形状提供了独特的设计机会

## 12. 特殊性质

### 12.1. 对偶群特性
- p31m与p3m1形成对偶关系，在群论中具有重要意义
- 相同的群阶但不同的几何实现

### 12.2. 镜面配置的独特性
- 镜面线不通过旋转中心的配置相对罕见
- 这种配置在晶体学中有特殊的物理意义

### 12.3. 设计挑战
- 不规则基本域提供了设计挑战和机会
- 边缘镜面对称产生独特的视觉效果

## 13. 与其他壁纸群的关系

- **子群关系**: 包含p1、p3群作为子群
- **对偶关系**: 与p3m1群形成严格的对偶关系
- **扩展关系**: 可以通过添加6重旋转扩展为p6m群
- **六角族**: 在六角晶格族中与p3m1互补

## 14. 实用建议

### 14.1. 设计策略
- **边界处理**: 重点关注镜面线位置的设计元素
- **非对称利用**: 充分利用基本域的不规则性
- **对称平衡**: 在边缘镜面约束下寻找视觉平衡

### 14.2. 常见应用技巧
- **边缘强化**: 在镜面线位置使用强化的设计元素
- **旋转焦点**: 虽然镜面不通过旋转中心，但旋转中心仍可以是视觉焦点
- **层次设计**: 利用镜面和旋转的不同影响区域创造层次感

## 15. 错误避免

### 15.1. 常见混淆
- **与p3m1混淆**: 确保正确识别镜面线位置
- **镜面位置错误**: 镜面线必须垂直于晶格边，不能通过旋转中心
- **基本域错误**: 基本域不是等边三角形

### 15.2. 验证要点
- **镜面线验证**: 确认镜面线的垂直配置
- **旋转中心验证**: 确认旋转中心位置正确
- **对偶关系验证**: 与p3m1群进行对比验证

---
*这份文档描述纯计算逻辑，不涉及任何具体的渲染API。* 
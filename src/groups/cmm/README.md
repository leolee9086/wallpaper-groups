# Wallpaper Group: cmm

## 1. 核心特征

`cmm` 群组代表"中心矩形晶格上的双向镜面反射"(Centered rectangular lattice with Mirror reflections in both directions)。它基于中心矩形晶格，包含两个互相垂直方向的镜面反射、滑移反射，以及由此产生的2重旋转对称性。

- **IUC 标识**: `cmm`
- **Orbifold 标识**: `2*22`
- **对称性**: 平移 + 双向镜面反射 + 滑移反射 + 2重旋转
- **晶格特征**: 中心矩形晶格（与pmm群的区别）

## 2. 对称元素清单

在一个原胞（Primitive Cell）内，`cmm` 群组包含以下对称操作：

- **平移 (Translation)**: 由晶格基向量定义的基础重复
- **镜面反射 (Mirror Reflection)**: 
  - 一个方向的镜面反射线
  - 垂直方向的镜面反射线
- **滑移反射 (Glide Reflection)**: 对角线方向的滑移反射
- **2重旋转 (2-fold Rotation)**: 在镜面线交点和其他特定位置的180度旋转
- **旋转中心分布**: 成规律性排列，密度比pmm群更高

## 3. 晶格类型

- **中心矩形晶格 (Centered Rectangular Lattice)**
  - 传统矩形晶胞，但使用菱形原胞进行计算
  - 基向量 `basis1` 和 `basis2` 长度相等，夹角60度或120度
  - 或者可以选择矩形基向量，但需要考虑中心化

## 4. 基本域 (Fundamental Domain)

- 基本域是菱形原胞的八分之一
- 由多条镜面线和滑移轴共同定义
- 形状比pmm群的基本域更复杂，通常是不规则的三角形或四边形

## 5. 平铺与变换逻辑

计算 `cmm` 图案的核心思想是"中心化对称操作"：
1. **从基元到基本域**: 在八分之一区域内放置基础图案
2. **应用镜面反射**: 通过两个方向的镜面反射生成部分对称
3. **应用滑移反射**: 通过对角线滑移反射增加复杂性
4. **应用旋转**: 通过多个2重旋转中心完成原胞
5. **晶格平铺**: 将完整原胞按照中心矩形晶格重复

### 5.1. 原胞生成 (Motif -> Primitive Cell)

假设我们有一个基元 (Motif) `M`，cmm群的生成过程：

1. **单位操作 (Identity)**:
   - 基元 `M` 本身
   - 变换矩阵为单位矩阵

2. **镜面反射操作**:
   - 水平镜面反射
   - 垂直镜面反射
   - 变换矩阵分别为 `[1, 0, 0, -1, 0, my]` 和 `[-1, 0, 0, 1, mx, 0]`

3. **滑移反射 (Diagonal Glide)**:
   - 对角线方向的滑移反射
   - 包含反射和对角线平移的组合
   - 更复杂的变换矩阵组合

4. **多个2重旋转**:
   - 在镜面线交点的旋转
   - 在其他特定位置的旋转
   - 旋转中心数量比pmm群更多

### 5.2. 关键特征解析

#### 5.2.1. 中心化晶格
- **原胞选择**: 可以选择菱形原胞或矩形传统晶胞
- **中心点**: 每个矩形晶胞的中心都有一个额外的晶格点
- **对称性影响**: 中心化导致更丰富的对称性

#### 5.2.2. 镜面线配置
- **两组镜面线**: 互相垂直的镜面反射线
- **间距关系**: 与中心矩形晶格的特殊关系
- **位置变化**: 比pmm群有更多的位置变体

#### 5.2.3. 滑移反射特征
- **对角线滑移**: 不同于pmg群的轴向滑移
- **滑移向量**: 与中心化晶格相关的特殊向量
- **组合效应**: 与镜面反射的复杂组合

### 5.3. 对称元素的可视化

- **网格线**:
  - 绘制中心矩形晶格或等价的菱形网格
  - 显示中心化特征

- **镜面反射线**:
  - 两组互相垂直的镜面线
  - 间距与中心化晶格相关

- **滑移反射轴**:
  - 对角线方向的滑移轴
  - 标记滑移方向和向量

- **旋转中心标记**:
  - 多个2重旋转中心
  - 比pmm群更密集的分布

## 6. 数学性质

### 6.1. 群结构

- **群阶**: 每个原胞包含8个对称操作
- **生成元**: 两个平移 + 两个镜面反射 + 一个滑移反射
- **中心化效应**: 由于中心化晶格产生的额外关系

### 6.2. 对称操作关系

```
M₁² = I (第一镜面反射的平方等于恒等)
M₂² = I (第二镜面反射的平方等于恒等)
G² = T_diag (对角线滑移反射的平方等于对角线平移)
R² = I (各旋转的平方等于恒等)
M₁M₂ = R (两镜面反射的组合等于某个旋转)
```

## 7. 应用场景

`cmm` 群的图案常见于：

- **传统装饰**: 某些传统文化中的几何装饰
- **纺织品**: 复杂的编织和印花图案
- **建筑元素**: 天花板、地板的复杂几何图案
- **艺术设计**: 需要丰富对称性的装饰艺术
- **科学可视化**: 某些晶体结构的投影图案

## 8. 识别特征

如何识别一个图案是否为cmm群：

1. **确认中心化晶格**: 检查是否为中心矩形晶格结构
2. **寻找双向镜面线**: 查找两组互相垂直的镜面反射线
3. **检查对角线滑移**: 确认存在对角线方向的滑移反射
4. **验证旋转中心**: 应有比pmm群更多的2重旋转中心
5. **排除其他群**: 与pmm、pgg、pmg群的区别

## 9. 与相关群的区别

### 9.1. cmm vs pmm
| 特征 | cmm群 | pmm群 |
|------|-------|-------|
| 晶格类型 | 中心矩形 | 原始矩形 |
| 滑移反射 | 对角线滑移 | 无 |
| 旋转中心数量 | 更多 | 较少 |
| 基本域大小 | 1/8原胞 | 1/4原胞 |

### 9.2. cmm vs cm
| 特征 | cmm群 | cm群 |
|------|-------|-------|
| 镜面线数量 | 两组 | 一组 |
| 旋转对称 | 多个2重旋转 | 无旋转 |
| 复杂性 | 更高 | 较低 |

## 10. 计算实现要点

### 10.1. cmm群对称操作生成

```typescript
function generateCmmSymmetries(
  motif: Motif, 
  basis1: Vector, 
  basis2: Vector,
  origin: Point
): Motif[] {
  const operations = [];
  
  // Identity
  operations.push(motif);
  
  // Mirror reflections
  operations.push(mirrorHorizontal(motif, origin.y));
  operations.push(mirrorVertical(motif, origin.x));
  
  // Diagonal glide reflection
  const diagonalGlide = calculateDiagonalGlide(basis1, basis2);
  operations.push(glideReflectionDiagonal(motif, diagonalGlide));
  
  // Multiple 2-fold rotations
  const rotationCenters = calculateCmmRotationCenters(basis1, basis2, origin);
  rotationCenters.forEach(center => {
    operations.push(rotate180(motif, center));
  });
  
  return operations;
}
```

### 10.2. 中心化晶格处理

```typescript
function handleCenteredLattice(basis1: Vector, basis2: Vector) {
  // 选择原胞还是传统晶胞
  const useRhombus = true; // 使用菱形原胞简化计算
  
  if (useRhombus) {
    // 转换为菱形基向量
    return {
      rhombusBasis1: basis1,
      rhombusBasis2: basis2,
      area: calculateRhombusArea(basis1, basis2)
    };
  } else {
    // 使用矩形传统晶胞
    return {
      rectangularBasis1: { x: basis1.x + basis2.x, y: 0 },
      rectangularBasis2: { x: 0, y: basis1.y + basis2.y },
      centerPoint: { x: (basis1.x + basis2.x)/2, y: (basis1.y + basis2.y)/2 }
    };
  }
}
```

### 10.3. 对角线滑移反射

```typescript
function glideReflectionDiagonal(
  motif: Motif, 
  glideVector: Vector
): Motif {
  // 1. 对角线反射（通过原点的45度线）
  const reflected = motif.map(point => ({
    x: point.y,
    y: point.x
  }));
  
  // 2. 应用对角线平移
  return translate(reflected, glideVector);
}

function calculateDiagonalGlide(basis1: Vector, basis2: Vector): Vector {
  // 对角线滑移向量是两基向量和的一半
  return {
    x: (basis1.x + basis2.x) / 2,
    y: (basis1.y + basis2.y) / 2
  };
}
```

## 11. 设计考虑

### 11.1. 复杂性管理
- **避免过度复杂**: 由于cmm群的高对称性，基本域内的图案不宜过于复杂
- **强调中心化**: 利用中心化晶格的特点创造独特效果
- **对角线动感**: 利用对角线滑移创造特殊的视觉效果

### 11.2. 视觉平衡
- **多重对称**: 平衡多个对称元素之间的关系
- **层次感**: 通过不同类型的对称操作创造层次
- **空间利用**: 充分利用基本域的空间

## 12. 特殊性质

### 12.1. 中心化的意义
- cmm群展示了中心化晶格如何增加图案的复杂性
- 是理解晶体学中中心化概念的好例子

### 12.2. 对称性层次
- cmm群具有丰富的对称性层次，是高对称性群的代表
- 在17种壁纸群中占据重要位置

## 13. 与其他壁纸群的关系

- **包含关系**: 包含p1、p2、pm、cm群作为子群
- **降阶关系**: 
  - 去除一组镜面 → cm群
  - 去除滑移反射 → pmm群（不同晶格）
  - 去除所有反射 → p2群
- **扩展关系**: 可以扩展为更高对称性的群

---
*这份文档描述纯计算逻辑，不涉及任何具体的渲染API。* 
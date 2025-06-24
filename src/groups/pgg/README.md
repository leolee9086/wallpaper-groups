# Wallpaper Group: pgg

## 1. 核心特征

`pgg` 群组代表"矩形晶格上的双向滑移反射"(Rectangular lattice with Glide reflections in both directions)。它包含平移对称性、两个互相垂直方向的滑移反射，以及由此产生的2重旋转对称性。

- **IUC 标识**: `pgg`
- **Orbifold 标识**: `22×`
- **对称性**: 平移 + 双向滑移反射 + 2重旋转
- **特殊性**: 没有真正的镜面反射，只有滑移反射

## 2. 对称元素清单

在一个原胞（Primitive Cell）内，`pgg` 群组包含以下对称操作：

- **平移 (Translation)**: 由晶格基向量定义的基础重复
- **水平滑移反射 (Horizontal Glide Reflection)**: 沿水平方向的滑移反射
- **垂直滑移反射 (Vertical Glide Reflection)**: 沿垂直方向的滑移反射
- **2重旋转 (2-fold Rotation)**: 在两条滑移轴交点处的180度旋转
- **无镜面反射**: 这是pgg群的关键特征——没有纯镜面反射

## 3. 晶格类型

- **矩形晶格 (Rectangular Lattice)**
  - 基向量 `basis1` 和 `basis2` 相互垂直
  - 基向量长度可以不同
  - 角度固定为90度

## 4. 基本域 (Fundamental Domain)

- 基本域是原胞的四分之一，但形状比pmm群更复杂
- 由两条滑移轴的影响区域定义
- 形状通常是"阶梯形"或"之字形"区域
- 边界不是简单的直线分割

## 5. 平铺与变换逻辑

计算 `pgg` 图案的核心思想是"双向滑移对称"：
1. **从基元到基本域**: 在四分之一区域内放置基础图案
2. **应用水平滑移**: 通过水平滑移反射生成对应部分
3. **应用垂直滑移**: 通过垂直滑移反射生成对应部分
4. **应用旋转**: 通过2重旋转完成原胞
5. **晶格平铺**: 将完整原胞在整个平面上重复

### 5.1. 原胞生成 (Motif -> Primitive Cell)

假设我们有一个基元 (Motif) `M`，pgg群的生成过程：

1. **单位操作 (Identity)**:
   - 基元 `M` 本身
   - 变换矩阵为单位矩阵 `[1, 0, 0, 1, 0, 0]`

2. **水平滑移反射 (Horizontal Glide)**:
   - 沿水平轴反射 + 水平方向半周期平移
   - 滑移向量为 `(basis1.x/2, 0)`
   - 组合变换：反射 `[1, 0, 0, -1, 0, 0]` + 平移

3. **垂直滑移反射 (Vertical Glide)**:
   - 沿垂直轴反射 + 垂直方向半周期平移
   - 滑移向量为 `(0, basis2.y/2)`
   - 组合变换：反射 `[-1, 0, 0, 1, 0, 0]` + 平移

4. **2重旋转 (2-fold Rotation)**:
   - 绕特定中心180度旋转
   - 旋转中心位于滑移轴交点
   - 变换矩阵为 `[-1, 0, 0, -1, rx, ry]`

### 5.2. 滑移反射详解

#### 5.2.1. 水平滑移反射
```
G_h = T_{(a/2,0)} ∘ M_h
其中：
- M_h 是沿水平轴的镜面反射
- T_{(a/2,0)} 是水平方向半个晶格的平移
- a 是水平方向基向量的长度
```

#### 5.2.2. 垂直滑移反射
```
G_v = T_{(0,b/2)} ∘ M_v
其中：
- M_v 是沿垂直轴的镜面反射
- T_{(0,b/2)} 是垂直方向半个晶格的平移
- b 是垂直方向基向量的长度
```

### 5.3. 关键特征

#### 5.3.1. 滑移轴配置
- **水平滑移轴**: 平行于basis1，间距为basis2长度
- **垂直滑移轴**: 平行于basis2，间距为basis1长度
- **交点**: 滑移轴交点处有2重旋转中心

#### 5.3.2. 旋转中心分布
- **位置**: 在滑移轴的交点
- **特征**: 成矩形网格排列，密度为原始晶格的两倍

### 5.4. 对称元素的可视化

- **网格线**:
  - 绘制矩形网格，基向量相互垂直

- **滑移反射轴**:
  - 水平滑移轴：用虚线表示，标记滑移方向
  - 垂直滑移轴：用虚线表示，标记滑移方向
  - 在轴上标记滑移向量（箭头）

- **旋转中心标记**:
  - 在滑移轴交点标记2重旋转中心
  - 用小圆圈或"2"符号表示

- **无镜面线**:
  - 强调没有真正的镜面反射线

## 6. 数学性质

### 6.1. 群结构

- **群阶**: 每个原胞包含4个基本对称操作
- **生成元**: 两个平移 + 两个滑移反射
- **特殊关系**: 两个滑移反射的组合产生2重旋转

### 6.2. 对称操作关系

```
G_h² = T_h (水平滑移反射的平方等于水平完整平移)
G_v² = T_v (垂直滑移反射的平方等于垂直完整平移)
G_h ∘ G_v = R (两个滑移反射的组合等于旋转)
R² = I (旋转的平方等于恒等)
```

## 7. 应用场景

`pgg` 群的图案常见于：

- **纺织品**: 复杂的编织图案，如某些地毯图案
- **瓷砖设计**: 具有流动感的几何瓷砖
- **建筑装饰**: 动态感强的墙面装饰
- **艺术图案**: 现代抽象艺术中的重复图案
- **包装材料**: 具有韵律感的包装纸设计

## 8. 识别特征

如何识别一个图案是否为pgg群：

1. **寻找双向滑移轴**: 查找两组互相垂直的滑移反射轴
2. **排除镜面反射**: 确认没有真正的镜面反射线
3. **验证旋转中心**: 在滑移轴交点寻找2重旋转中心
4. **检查滑移性质**: 确认是反射+平移的组合，而非纯反射

## 9. 与相关群的区别

### 9.1. pgg vs pmm
| 特征 | pgg群 | pmm群 |
|------|-------|-------|
| 水平对称 | 滑移反射 | 镜面反射 |
| 垂直对称 | 滑移反射 | 镜面反射 |
| 镜面线 | 无 | 两组 |
| 基本域 | 复杂形状 | 简单矩形的1/4 |

### 9.2. pgg vs pmg
| 特征 | pgg群 | pmg群 |
|------|-------|-------|
| 水平对称 | 滑移反射 | 滑移反射 |
| 垂直对称 | 滑移反射 | 镜面反射 |
| 镜面线数量 | 0 | 1组 |
| 对称性程度 | 较低 | 较高 |

## 10. 计算实现要点

### 10.1. pgg群对称操作生成

```typescript
function generatePggSymmetries(
  motif: Motif, 
  basis1: Vector, 
  basis2: Vector,
  origin: Point
): Motif[] {
  const horizontalGlide = { x: basis1.x/2, y: 0 };
  const verticalGlide = { x: 0, y: basis2.y/2 };
  
  return [
    motif,                                           // Identity
    glideReflectionH(motif, origin.y, horizontalGlide), // Horizontal glide
    glideReflectionV(motif, origin.x, verticalGlide),   // Vertical glide
    rotate180(motif, rotationCenter)                    // 2-fold rotation
  ];
}
```

### 10.2. 滑移反射实现

```typescript
function glideReflectionH(
  motif: Motif, 
  axisY: number, 
  glideVector: Vector
): Motif {
  // 1. 沿水平轴反射
  const reflected = mirrorReflectionH(motif, axisY);
  // 2. 应用滑移平移
  return translate(reflected, glideVector);
}

function glideReflectionV(
  motif: Motif, 
  axisX: number, 
  glideVector: Vector
): Motif {
  // 1. 沿垂直轴反射
  const reflected = mirrorReflectionV(motif, axisX);
  // 2. 应用滑移平移
  return translate(reflected, glideVector);
}
```

### 10.3. 旋转中心计算

```typescript
function calculatePggRotationCenters(
  basis1: Vector, 
  basis2: Vector, 
  origin: Point
): Point[] {
  // 旋转中心位于滑移轴交点
  return [
    { 
      x: origin.x + basis1.x/4, 
      y: origin.y + basis2.y/4 
    },
    { 
      x: origin.x + 3*basis1.x/4, 
      y: origin.y + 3*basis2.y/4 
    }
  ];
}
```

## 11. 设计考虑

### 11.1. 视觉效果
- **流动感**: 双向滑移创造强烈的动态效果
- **复杂性**: 比pmm群更复杂，但比某些高阶群简单
- **方向性**: 具有明显的对角线动态特征

### 11.2. 图案设计原则
- **避免静态**: 利用滑移特性创造运动感
- **平衡复杂度**: 在基本域内不要过于复杂
- **强调韵律**: 利用双向滑移的韵律感

## 12. 特殊性质

### 12.1. 唯一性
- pgg群是唯一一个只有滑移反射而没有镜面反射的矩形晶格群
- 这使它在17种壁纸群中具有独特地位

### 12.2. 对偶关系
- 与pmm群形成某种对偶关系（滑移 vs 镜面）
- 这种对偶性在群论中具有重要意义

## 13. 与其他壁纸群的关系

- **包含关系**: 包含p1、p2群作为子群
- **降阶关系**: 
  - 去除垂直滑移 → pg群
  - 去除水平滑移 → pg群（旋转90度）
  - 去除所有滑移 → p2群
- **转换关系**: 可以通过修改对称操作转换为pmm或pmg群

---
*这份文档描述纯计算逻辑，不涉及任何具体的渲染API。* 
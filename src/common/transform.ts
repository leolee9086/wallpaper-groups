import type { Point2D, TransformMatrix } from './types';
import * as Vec2 from './vector';

const IDENTITY_MATRIX: TransformMatrix = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
] as const;

/**
 * 创建一个单位变换矩阵。
 */
export function createIdentity(): TransformMatrix {
  return IDENTITY_MATRIX;
}

/**
 * 创建一个平移变换矩阵。
 */
export function createTranslation(tx: number, ty: number): TransformMatrix {
  return [
    [1, 0, tx],
    [0, 1, ty],
    [0, 0, 1],
  ];
}

/**
 * 创建一个旋转变换矩阵。
 * @param angle - 旋转角度 (弧度)
 */
export function createRotation(angle: number): TransformMatrix {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [
    [cos, -sin, 0],
    [sin,  cos, 0],
    [0,    0,   1],
  ];
}

/**
 * 创建一个缩放变换矩阵。
 */
export function createScale(sx: number, sy: number): TransformMatrix {
  return [
    [sx, 0,  0],
    [0,  sy, 0],
    [0,  0,  1],
  ];
}

/**
 * 组合两个变换矩阵 (a * b)。
 */
export function multiply(a: TransformMatrix, b: TransformMatrix): TransformMatrix {
  const r: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 1],
  ];

  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 3; j++) {
      r[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
    }
  }
  return r;
}

/**
 * 将变换应用于一个点。
 * @param m - 变换矩阵
 * @param p - 要变换的点
 * @returns 变换后的新Point2D对象
 */
export function apply(m: TransformMatrix, p: Point2D): Point2D {
  const x = m[0][0] * p.x + m[0][1] * p.y + m[0][2];
  const y = m[1][0] * p.x + m[1][1] * p.y + m[1][2];
  return Vec2.create(x, y);
}

/**
 * 创建一个绕指定点旋转的变换。
 * @param center - 旋转中心点
 * @param angle - 旋转角度 (弧度)
 */
export function createRotationAround(center: Point2D, angle: number): TransformMatrix {
  // T(c) * R(a) * T(-c)
  const T_c = createTranslation(center.x, center.y);
  const R_a = createRotation(angle);
  const T_neg_c = createTranslation(-center.x, -center.y);
  
  return multiply(T_c, multiply(R_a, T_neg_c));
}

/**
 * 创建一个沿穿过原点的指定轴线进行镜面反射的变换矩阵。
 * @param axis - 作为反射轴的向量（无需归一化）。
 * @returns 反射变换矩阵。
 */
export function createReflection(axis: Point2D): TransformMatrix {
  const axisNormalized = Vec2.normalize(axis);
  const { x, y } = axisNormalized;

  // 从轴向量推导出的反射矩阵公式
  const a = x * x - y * y;
  const b = 2 * x * y;

  return [
    [a,  b, 0],
    [b, -a, 0],
    [0,  0, 1],
  ];
}

/**
 * 创建一个沿通过两点的直线进行镜面反射的变换矩阵。
 * @param p1 - 直线上的第一个点
 * @param p2 - 直线上的第二个点
 * @returns 反射变换矩阵
 */
export function createReflectionFromLine(p1: Point2D, p2: Point2D): TransformMatrix {
  const direction = Vec2.subtract(p2, p1);
  const dirNormalized = Vec2.normalize(direction);

  // 法向量
  const a = -dirNormalized.y;
  const b = dirNormalized.x;
  // ax + by = c
  const c = a * p1.x + b * p1.y;

  const a2 = a * a;
  const b2 = b * b;
  const ab = a * b;

  return [
    [1 - 2 * a2,   -2 * ab,    2 * a * c],
    [-2 * ab,      1 - 2 * b2, 2 * b * c],
    [0,            0,          1        ]
  ];
}

/**
 * 从变换矩阵中提取平移向量。
 * @param m - 变换矩阵
 * @returns Point2D
 */
export function getTranslation(m: TransformMatrix): Point2D {
  return Vec2.create(m[0][2], m[1][2]);
}

/**
 * 从变换矩阵中提取旋转角度。
 * @param m - 变换矩阵
 * @returns 角度 (弧度)
 */
export function getRotation(m: TransformMatrix): number {
  return Math.atan2(m[1][0], m[0][0]);
}

/**
 * 从变换矩阵中提取缩放因子。
 * @param m 变换矩阵。
 * @returns 包含x和y缩放因子的Point2D对象
 */
export function getScale(m: TransformMatrix): { x: number; y: number } {
    const sx = Math.sqrt(m[0][0] * m[0][0] + m[1][0] * m[1][0]);
    // The sy calculation needs to account for handedness (determinant sign)
    const sy_abs = Math.sqrt(m[0][1] * m[0][1] + m[1][1] * m[1][1]);
    const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
    const sy = det < 0 ? -sy_abs : sy_abs;
    return { x: sx, y: sy };
}

/**
 * Checks if two transformation matrices are approximately equal.
 * @param m1 The first matrix.
 * @param m2 The second matrix.
 * @param epsilon The tolerance for comparison.
 * @returns True if the matrices are considered equal, false otherwise.
 */
export function areEqual(m1: TransformMatrix | undefined, m2: TransformMatrix | undefined, epsilon: number = 1e-6): boolean {
    if (!m1 || !m2) {
        return m1 === m2;
    }
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 2; j++) {
            if (Math.abs(m1[i][j] - m2[i][j]) > epsilon) {
                return false;
            }
        }
    }
    return true;
} 
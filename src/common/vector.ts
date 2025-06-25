/**
 * @file Vector and Point2D operations
 * @description Provides a set of functions for 2D vector mathematics.
 * All functions are pure and return new Point2D objects.
 */
import type { Point2D } from './types';

// Re-export the type so it can be used with the namespace
export type { Point2D };

/**
 * 创建一个二维点/向量。
 * @param x - x坐标
 * @param y - y坐标
 * @returns 一个Point2D对象
 */
export function create(x: number = 0, y: number = 0): Point2D {
  return { x, y };
}

/**
 * 两个向量相加。
 * @returns 新的Point2D对象
 */
export function add(a: Point2D, b: Point2D): Point2D {
  return { x: a.x + b.x, y: a.y + b.y };
}

/**
 * 两个向量相减 (a - b)。
 * @returns 新的Point2D对象
 */
export function subtract(a: Point2D, b: Point2D): Point2D {
  return { x: a.x - b.x, y: a.y - b.y };
}

/**
 * 缩放一个向量。
 * @returns 新的Point2D对象
 */
export function scale(v: Point2D, s: number): Point2D {
  return { x: v.x * s, y: v.y * s };
}

/**
 * 计算两个向量的点积。
 */
export function dot(a: Point2D, b: Point2D): number {
  return a.x * b.x + a.y * b.y;
}

/**
 * 计算向量长度的平方。
 */
export function lengthSq(v: Point2D): number {
  return v.x * v.x + v.y * v.y;
}

/**
 * 计算向量的长度。
 */
export function length(v: Point2D): number {
  return Math.sqrt(lengthSq(v));
}

/**
 * 将向量归一化。
 * @returns 新的Point2D对象
 */
export function normalize(v: Point2D): Point2D {
  const l = length(v);
  return l > 0 ? scale(v, 1 / l) : { x: 0, y: 0 };
}

/**
 * 检查两个向量是否相等（在容差范围内）。
 */
export function equals(a: Point2D, b: Point2D, epsilon: number = 1e-6): boolean {
  return (
    Math.abs(a.x - b.x) < epsilon &&
    Math.abs(a.y - b.y) < epsilon
  );
}

/**
 * 复制一个向量。
 * @returns 新的Point2D对象
 */
export function clone(v: Point2D): Point2D {
  return { x: v.x, y: v.y };
}

/**
 * 绕原点(0,0)逆时针旋转向量。
 * @param v - 要旋转的向量
 * @param angle - 旋转角度 (弧度)
 * @returns 旋转后的新Point2D对象
 */
export function rotate(v: Point2D, angle: number): Point2D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return create(
    v.x * cos - v.y * sin,
    v.x * sin + v.y * cos
  );
}

/**
 * 计算两点之间的距离。
 */
export function distanceTo(a: Point2D, b: Point2D): number {
  return length(subtract(a, b));
}

/**
 * 计算向量的角度 (弧度)。
 */
export function angle(v: Point2D): number {
  return Math.atan2(v.y, v.x);
}

/**
 * 计算从点a到点b的向量角度。
 */
export function angleTo(a: Point2D, b: Point2D): number {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

/**
 * 计算两个点之间的距离。
 */
export function distance(p1: Point2D, p2: Point2D): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}


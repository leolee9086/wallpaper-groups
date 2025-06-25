/**
 * @file 核心几何与配置数据类型定义
 * @description 定义了项目中所有几何计算和图案配置所需的基础类型。
 */

import type { ShapeConfig } from './shapes';

/**
 * 表示二维空间中的一个点。
 * 使用`readonly`确保其不可变性，提高代码健壮性。
 */
export interface Point2D {
  readonly x: number;
  readonly y: number;
}

/**
 * 表示一个2D仿射变换矩阵（3x3）。
 */
export type TransformMatrix = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
  readonly [number, number, number]
];

/**
 * 二维向量或点
 */
export interface Vector {
  x: number;
  y: number;
}

export type Point = Vector;

/**
 * 描述一个图案元素的具体摆放信息
 */
export interface MotifPlacement {
  /**
   * 图案元素的唯一标识符，例如 'node' 或 'fill'
   */
  motifId: string;
  /**
   * 应用于该元素的变换矩阵
   */
  transform: TransformMatrix;
  /**
   * 可选的裁剪路径，定义了一个多边形区域
   */
  clipPath?: Point[];
}

/**
 * 描述一条需要绘制的线段
 */
export interface Line {
  start: Point;
  end: Point;
  /**
   * 线条的类型，用于渲染时区分样式
   */
  style: 'grid' | 'mirror' | 'glide' | string;
}

/**
 * 纯计算函数返回的最终结果对象
 * 包含了所有用于渲染一个图案所需的信息
 */
export interface ComputedPattern {
  lines: Line[];
  placements: MotifPlacement[];
  /**
   * 计算所覆盖的网格范围，可用于调试
   */
  debug?: {
    gridRange: {
      minI: number;
      maxI: number;
      minJ: number;
      maxJ: number;
    }
  };
}

/**
 * 描述一个晶格的基向量
 */
export interface Lattice {
  basis1: Vector;
  basis2: Vector;
}

/**
 * 描述渲染视口的信息
 */
export interface Viewport {
  width: number;
  height: number;
  /** 视口中心在世界坐标系中的位置 */
  center: Vector;
  /** 缩放级别 */
  zoom: number;
}

/**
 * 代表在原胞内，对一个基元(Motif)进行单次对称操作后产生的结果。
 * 这是生成所有壁纸群图案的核心数据结构。
 */
export interface TransformedMotif {
  /**
   * 应用于基元的2D仿射变换矩阵。
   */
  readonly transform: TransformMatrix;

  /**
   * 该变换后基元自身的局部坐标系。
   * 设计师通常在此坐标系内放置和对齐他们的基础图案。
   * 该坐标系的原点是相对于整个原胞的中心(0,0)来定义的。
   */
  readonly coordSystem: {
    readonly origin: Point2D;
    readonly xAxis: Point2D; // 代表x轴方向的单位向量
    readonly yAxis: Point2D; // 代表y轴方向的单位向量
  };
}

export interface Region {
  /** 描述该区域边界的形状对象 (BoundaryComponent) */
  boundary: ShapeConfig;
  /**
   * (可选) 一个"子区域"的迭代器，实现无限嵌套
   */
  children?: Iterable<Region>;
  /**
   * (可选) 只属于这个区域内部的对称元素指示器 (IndicatorComponent)
   */
  indicators?: readonly ShapeConfig[];
  /**
   * (可选) 描述如何在此区域内放置和变换一个基元 (MotifPlacementComponent)
   */
  motif?: TransformedMotif;
}

/**
 * 计算器的最终输出工具包
 * 这是连接计算逻辑和渲染逻辑的核心接口
 */
export interface SymmetryInfo {
  /** 
   * 一个工厂函数，用于根据视口创建晶格迭代器。
   * 该迭代器会按需、惰性地生成所有需要被渲染的顶层区域（通常是原胞），
   * 这些区域实体已经附着了它们所需的所有组件。
   */
  createLatticeIterator(viewport: Viewport): Iterable<Region>;
} 
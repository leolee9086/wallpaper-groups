/**
 * @file 标准化的几何形状与元素定义
 * @description 该文件定义了所有与具体绘图库无关的、标准化的几何形状与元素类别，
 *              作为计算器（生产者）和渲染器（消费者）之间沟通的契约。
 *              其设计参考了Konva.js等现代绘图库，并增加了独立的"元素类别"以分离语义和表现。
 */

/**
 * 几何类别 (表现)
 * 定义了一个形状在几何上"是什么"。
 */
export type ShapeType = 'Line' | 'Path' | 'Circle' | 'RegularPolygon' | 'Text';

/**
 * 元素类别 (语义)
 * 定义了一个形状在壁纸群的对称结构中扮演"什么角色"。
 * 这使得渲染器可以根据角色应用不同的样式。
 */
export type ElementCategory = 
  | 'cell_boundary'               // 原胞边界
  | 'fundamental_domain_boundary' // 基本域边界
  | 'cell_subdivision_line'       // 原胞内部的分割线 (例如p31m中的大三角形)
  | 'mirror_axis'                 // 镜面反射轴
  | 'glide_axis'                  // 滑移反射轴
  | 'rotation_point_order_2'      // 2重旋转中心
  | 'rotation_point_order_3'      // 3重旋转中心
  | 'rotation_point_order_4'      // 4重旋转中心
  | 'rotation_point_order_6';     // 6重旋转中心


/**
 * 形状配置对象
 * 一个描述"画什么"、"它是什么"以及"它在哪"的原子对象。
 */
export interface ShapeConfig {
  /** 独一无二的ID，用于调试或作为React的key */
  id: string;
  /** 元素类别 (语义) */
  category: ElementCategory;
  /** 几何类别 (表现) */
  type: ShapeType;
  /** 
   * 与几何表现相关的其他属性，其接口设计与Konva.js等库对齐，
   * 以便未来可以轻松对接到这些绘图库。
   */
  [key: string]: any;
} 
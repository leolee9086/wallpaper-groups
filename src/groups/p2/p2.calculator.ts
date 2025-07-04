import * as Vec2 from '../../common/vector';
import * as Transform from '../../common/transform';
import type { Point2D } from '../../common/types';
import type { GraphicBlueprint } from '../../common/asset';

// p2群参数schema
export const p2Schema = (z: any) => ({
  cellWidth: z.number().min(10).max(300).default(100).describe('晶格宽度'),
  cellHeight: z.number().min(10).max(300).default(100).describe('晶格高度'),
  offset: z.number().min(-100).max(100).default(20).describe('x方向偏移'),
  divisionType: z.enum(['triangle', 'parallelogram', 'irregular']).default('triangle').describe('基本域分割类型'),
  ratio: z.number().min(0.1).max(0.9).default(0.25).describe('不规则分割比例')
});

export type P2DivisionType = 'triangle' | 'parallelogram' | 'irregular';

/**
 * 定义p2群计算器的输入参数。
 * 晶格类型是斜晶格(Oblique)，与p1相同。
 * 新增了 division 参数来控制基本域的生成方式。
 */
export interface P2CalculatorInput {
  readonly basis1: Point2D;
  readonly basis2: Point2D;
  readonly division: {
    type: P2DivisionType;
    /** For 'irregular' division, a ratio from 0 to 1 (exclusive). */
    ratio?: number;
  };
}

export interface P2UserInput {
  cellWidth: number;
  cellHeight: number;
  offset: number;
  divisionType: P2DivisionType;
  ratio?: number;
}

export function createP2FromUserInput(userInput: P2UserInput): { blueprint: GraphicBlueprint, tilingUnitNode?: GraphicBlueprint } {
  const basis1 = { x: userInput.cellWidth, y: 0 };
  const basis2 = { x: userInput.offset, y: userInput.cellHeight };
  const division = {
    type: userInput.divisionType,
    ratio: userInput.divisionType === 'irregular' ? userInput.ratio : undefined
  };
  return calculateP2Asset({ basis1, basis2, division });
}

// basis转换函数
export function createP2BasisFromUserInput(userInput: P2UserInput): { basis1: Point2D, basis2: Point2D } {
  return {
    basis1: { x: userInput.cellWidth, y: 0 },
    basis2: { x: userInput.offset, y: userInput.cellHeight }
  };
}

/**
 * Calculates the NodeBlueprint for a single tileable unit of the p2 wallpaper group.
 * p2 adds 2-fold rotation symmetry to the translations of p1.
 * This version supports multiple ways of defining the fundamental domain.
 * @param input The lattice vectors and division strategy.
 * @returns A NodeBlueprint describing the root of the p2 cell.
 */
export function calculateP2Asset(input: P2CalculatorInput): { blueprint: GraphicBlueprint, tilingUnitNode?: GraphicBlueprint } {
  let { basis1, basis2, division } = input;
  if(!division) {
    division = { type: 'triangle' }  
  }
  const origin = Vec2.create(0, 0);

  // --- 1. Calculate cell geometry and shared symmetry elements ---
  const cellVertices: Point2D[] = [origin, basis1, Vec2.add(basis1, basis2), basis2];
  const cellCenter = Vec2.scale(Vec2.add(basis1, basis2), 0.5);

/*  const rotationIndicator: GraphicBlueprint = {
    id: `indicator-rotation-2-fold-cell-center`,
    properties: [
      { type: 'metadata', data: { name: `2-fold Rotation Center`, type: 'indicator' } },
      { type: 'indicator', data: { shape: 'rotation_label', data: { position: cellCenter, startAngle: 0, endAngle: 180 } } },
      { type: 'style', data: { fill: 'green' } },
    ]
  };*/

  // --- 2. Define fundamental domain based on division strategy ---
  let fundamentalDomainPath: Point2D[];
  const transforms = [
    Transform.createIdentity(),
    Transform.createRotationAround(cellCenter, Math.PI)
  ];

  switch (division.type) {
    case 'parallelogram':
      // Divides the cell into two smaller parallelograms
      fundamentalDomainPath = [origin, basis1, Vec2.add(basis1, Vec2.scale(basis2, 0.5)), Vec2.scale(basis2, 0.5)];
      break;
      
    case 'irregular':
      // Divides the cell with a line through the center, connecting two opposite sides.
      const ratio = division.ratio ?? 0.25;
      const pA = Vec2.scale(basis1, ratio);
      const pB = Vec2.add(basis2, Vec2.scale(basis1, 1 - ratio)); // The point opposite pA through the cell center
      fundamentalDomainPath = [origin, pA, pB, basis2];
      break;

    case 'triangle':
    default:
      // Default to triangle division
      fundamentalDomainPath = [origin, basis1, basis2];
      break;
  }

  // --- 3. Define the fundamental domain and its motif ---
  const motifPosition = Vec2.scale(
    fundamentalDomainPath.reduce((sum, p) => Vec2.add(sum, p), origin),
    1 / fundamentalDomainPath.length
  );
  
  const motifBlueprint: GraphicBlueprint = {
    id: 'motif',
    properties: [
      { type: 'metadata', data: { name: 'P2 Motif', type: 'motif' } },
      { type: 'motif' },
      { type: 'transform', data: { matrix: Transform.createTranslation(motifPosition.x, motifPosition.y) } }
    ],
  };

  const fundamentalDomainNodes: GraphicBlueprint[] = transforms.map((transform, i) => ({
    id: `fd-${i}`,
    properties: [
      { type: 'metadata', data: { name: `Fundamental Domain ${i}`, type: 'fundamental_domain' } },
      { type: 'geometry', data: { shape: 'polygon', data: fundamentalDomainPath } },
      { type: 'style', data: { stroke: 'rgba(255, 165, 0, 0.7)', lineWidth: 1, dash: [4, 4], fill: 'rgba(0,0,0,0.001)' } },
      { type: 'transform', data: { matrix: transform } },
      { type: 'hoverable' },
      { type: 'displays_internal_axes_on_hover' }
    ],
    children: [motifBlueprint],
  }));

  // --- 4. Create the Root Node Blueprint (the cell) ---
  const rootNode: GraphicBlueprint = {
    id: `p2-cell-${division.type}`,
    properties: [
      { type: 'metadata', data: { name: `P2 Cell (${division.type})`, group: 'p2', type: 'cell' } },
      { type: 'geometry', data: { shape: 'path', data: cellVertices } },
      { type: 'style', data: { stroke: 'rgba(25, 25, 112, 0.6)', lineWidth: 2, fill: 'rgba(230, 240, 250, 0.3)' } },
      { type: 'transform', data: { matrix: Transform.createIdentity() } },
    ],
    children: [
      ...fundamentalDomainNodes, 
    //  rotationIndicator
    ],
  };

  // --- 5. 判断是否为正交矩形格，生成矩形平铺单元 ---
  let tilingUnitNode: GraphicBlueprint | undefined = undefined;
  try{
  const isOrthogonal = Math.abs(basis1.x * basis2.x + basis1.y * basis2.y) < 1e-6;
  const isAxisAligned = (basis1.y === 0 && basis2.x === 0);
  if (isOrthogonal && isAxisAligned) {
    const tilingUnitVertices = [
      origin,
      { x: basis1.x, y: 0 },
      { x: basis1.x, y: basis2.y },
      { x: 0, y: basis2.y }
    ];
    tilingUnitNode = {
      id: 'tiling-unit',
      properties: [
        { type: 'metadata', data: { name: 'Tiling Unit', type: 'tiling_unit' } },
        { type: 'geometry', data: { shape: 'polygon', data: tilingUnitVertices } },
        { type: 'style', data: {
          stroke: 'rgba(0, 128, 0, 0.8)',
          lineWidth: 2,
          dash: [1, 1],
          fill: 'transparent'
        }},
        { type: 'transform', data: { matrix: Transform.createIdentity() } }
      ]
    };
  }
  }catch(e){
    console.error(e);
  }
  return { blueprint: rootNode, tilingUnitNode };
} 
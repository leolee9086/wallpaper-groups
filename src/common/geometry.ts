import type { Point2D } from './types';
import * as Vec2 from './vector';

type Polygon = readonly Point2D[];

interface Projection {
  min: number;
  max: number;
}

interface Bounds {
  min: Point2D;
  max: Point2D;
  width: number;
  height: number;
  center: Point2D;
}

function getEdges(polygon: Polygon): Point2D[] {
  const edges: Point2D[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const p1 = polygon[i];
    const p2 = polygon[(i + 1) % polygon.length];
    edges.push(Vec2.subtract(p2, p1));
  }
  return edges;
}

function projectPolygon(polygon: Polygon, axis: Point2D): Projection {
  let min = Infinity;
  let max = -Infinity;
  for (const p of polygon) {
    const proj = Vec2.dot(p, axis);
    min = Math.min(min, proj);
    max = Math.max(max, proj);
  }
  return { min, max };
}

/**
 * 使用分离轴定理 (SAT) 检测两个凸多边形是否重叠。
 * @param polygon1 - 第一个多边形的顶点数组。
 * @param polygon2 - 第二个多边形的顶点数组。
 * @param epsilon - 用于比较的容差。
 * @returns 如果多边形重叠则返回 true，否则返回 false。
 */
export function doPolygonsOverlap(
  polygon1: Polygon,
  polygon2: Polygon,
  epsilon: number = 1e-9,
): boolean {
  const edges = [...getEdges(polygon1), ...getEdges(polygon2)];

  for (const edge of edges) {
    // 获取垂直于边的法线（轴）
    const axis = Vec2.normalize({ x: -edge.y, y: edge.x });

    const proj1 = projectPolygon(polygon1, axis);
    const proj2 = projectPolygon(polygon2, axis);

    // 检查投影是否分离
    if (proj1.max < proj2.min + epsilon || proj2.max < proj1.min + epsilon) {
      return false; // 找到分离轴，不重叠
    }
  }

  return true; // 没有找到任何分离轴，多边形重叠
}

/**
 * 计算一组点的边界框。
 * @param points - 顶点数组。
 * @returns 包含最小/最大点、尺寸和中心的边界对象。
 */
export function getBoundingBox(points: readonly Point2D[]): Bounds {
  if (points.length === 0) {
    const zero = Vec2.create(0, 0);
    return { min: zero, max: zero, width: 0, height: 0, center: zero };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  return {
    min: Vec2.create(minX, minY),
    max: Vec2.create(maxX, maxY),
    width: maxX - minX,
    height: maxY - minY,
    center: Vec2.create((minX + maxX) / 2, (minY + maxY) / 2),
  };
} 

/**
 * Checks if a point is inside a polygon using the ray-casting algorithm.
 * @param point The point to check.
 * @param polygon The vertices of the polygon.
 * @returns True if the point is inside the polygon, false otherwise.
 */
export function isPointInPolygon(point: Point2D, polygon: readonly Point2D[]): boolean {
  let isInside = false;
  const n = polygon.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;

    const intersect = ((yi > point.y) !== (yj > point.y))
        && (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
    if (intersect) {
      isInside = !isInside;
    }
  }
  return isInside;
} 
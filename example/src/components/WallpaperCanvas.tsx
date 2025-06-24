import React, { useRef, useEffect } from 'react';
import type { Point2D, TransformedMotif } from '../../../src/common/types';

interface WallpaperCanvasProps {
  width: number;
  height: number;
  readonly latticeVectors: readonly [Point2D, Point2D];
  readonly cellVertices: readonly Point2D[];
  readonly motifTransforms: readonly TransformedMotif[];
}

const MOTIF_TEXT = '6';
const MOTIF_COLOR = '#ff0000';
const LATTICE_COLOR = 'rgba(0, 0, 255, 0.2)';
const MOTIF_OFFSET = { x: 20, y: 10 }; // Offset to a generic position

export const WallpaperCanvas: React.FC<WallpaperCanvasProps> = ({
  width,
  height,
  latticeVectors,
  cellVertices,
  motifTransforms,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height / 2);

    drawCellOutlines(ctx);
    drawMotifs(ctx);
    
    ctx.restore();

  }, [width, height, latticeVectors, cellVertices, motifTransforms]);

  const drawCellOutlines = (ctx: CanvasRenderingContext2D) => {
    const [b1, b2] = latticeVectors;
    ctx.strokeStyle = LATTICE_COLOR;
    ctx.lineWidth = 1;

    for (let i = -10; i < 10; i++) {
      for (let j = -10; j < 10; j++) {
        const originX = i * b1.x + j * b2.x;
        const originY = i * b1.y + j * b2.y;
        
        ctx.beginPath();
        ctx.moveTo(cellVertices[0].x + originX, cellVertices[0].y + originY);
        for (let k = 1; k < cellVertices.length; k++) {
          ctx.lineTo(cellVertices[k].x + originX, cellVertices[k].y + originY);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  };

  const drawMotifs = (ctx: CanvasRenderingContext2D) => {
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const [b1, b2] = latticeVectors;

    for (let i = -5; i < 5; i++) {
      for (let j = -5; j < 5; j++) {
        const transX = i * b1.x + j * b2.x;
        const transY = i * b1.y + j * b2.y;

        motifTransforms.forEach(({ transform }) => {
          const [row1, row2] = transform;
          const a = row1[0];
          const b = row2[0];
          const c = row1[1];
          const d = row2[1];
          const e = row1[2];
          const f = row2[2];

          ctx.save();
          // Combine the motif transform with the lattice translation
          ctx.transform(
            a, b, 
            c, d, 
            e + transX, f + transY
          );
          ctx.fillStyle = MOTIF_COLOR;
          // Apply offset to move the motif to a generic position before drawing
          ctx.fillText(MOTIF_TEXT, MOTIF_OFFSET.x, MOTIF_OFFSET.y);
          ctx.restore();
        });
      }
    }
  };

  return <canvas ref={canvasRef} width={width} height={height} />;
}; 
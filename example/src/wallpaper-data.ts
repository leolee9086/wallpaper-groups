import { calculateP1Symmetry } from '../../src/groups/p1/p1.calculator';
import { calculateP2Symmetry } from '../../src/groups/p2/p2.calculator';
import { calculatePMSymmetry } from '../../src/groups/pm/pm.calculator';
import { calculatePGSymmetry } from '../../src/groups/pg/pg.calculator';
import { calculateCmSymmetry } from '../../src/groups/cm/cm.calculator';
import { calculatePMMSymmetry } from '../../src/groups/pmm/pmm.calculator';
import { calculatePmgSymmetry as calculatePmgSymmetryFixed } from '../../src/groups/pmg/pmg.calculator.fix';
import { calculatePggSymmetry as calculatePggSymmetryFixed } from '../../src/groups/pgg/pgg.calculator.fix';
import { calculateCmmSymmetry as calculateCmmSymmetryFixed } from '../../src/groups/cmm/cmm.calculator.fix';
import { calculateP4Symmetry } from '../../src/groups/p4/p4.calculator';
import { calculateP4MSymmetry } from '../../src/groups/p4m/p4m.calculator';
import { calculateP4gSymmetry as calculateP4gSymmetryFixed } from '../../src/groups/p4g/p4g.calculator.fix';
import { calculateP3Symmetry } from '../../src/groups/p3/p3.calculator';
import { calculateP3m1Symmetry } from '../../src/groups/p3m1/p3m1.calculator';
import { calculateP31mSymmetry } from '../../src/groups/p31m/p31m.calculator';
import { calculateP6Symmetry } from '../../src/groups/p6/p6.calculator';
import { calculateP6mSymmetry } from '../../src/groups/p6m/p6m.calculator';

const L = 80; // Lattice constant

// Oblique system
const obliqueBasis = { basis1: { x: L, y: 0 }, basis2: { x: L * Math.cos(Math.PI / 2.5), y: L * Math.sin(Math.PI / 2.5) } };
// Rectangular system
const rectangularBasis = { basis1: { x: L * 1.2, y: 0 }, basis2: { x: 0, y: L * 0.8 } };
const centeredRectangularBasis = { basis1: { x: L, y: -L/2 * 0.8 }, basis2: { x: L, y: L/2 * 0.8 } };
// Square system
const squareBasis = { basis1: { x: L, y: 0 }, basis2: { x: 0, y: L } };
// Hexagonal system
const hexagonalBasis = { basis1: { x: L, y: 0 }, basis2: { x: L * Math.cos(Math.PI / 3), y: L * Math.sin(Math.PI / 3) } };


export const wallpaperGroups = {
  p1: { name: 'p1', calculator: calculateP1Symmetry, params: obliqueBasis },
  p2: { name: 'p2', calculator: calculateP2Symmetry, params: obliqueBasis },
  pm: { name: 'pm', calculator: calculatePMSymmetry, params: rectangularBasis },
  pg: { name: 'pg', calculator: calculatePGSymmetry, params: rectangularBasis },
  cm: { name: 'cm', calculator: calculateCmSymmetry, params: centeredRectangularBasis },
  pmm: { name: 'pmm', calculator: calculatePMMSymmetry, params: rectangularBasis },
  pmg: { name: 'pmg (fixed)', calculator: calculatePmgSymmetryFixed, params: rectangularBasis },
  pgg: { name: 'pgg (fixed)', calculator: calculatePggSymmetryFixed, params: rectangularBasis },
  cmm: { name: 'cmm (fixed)', calculator: calculateCmmSymmetryFixed, params: centeredRectangularBasis },
  p4: { name: 'p4', calculator: calculateP4Symmetry, params: squareBasis },
  p4m: { name: 'p4m', calculator: calculateP4MSymmetry, params: squareBasis },
  p4g: { name: 'p4g (fixed)', calculator: calculateP4gSymmetryFixed, params: squareBasis },
  p3: { name: 'p3', calculator: calculateP3Symmetry, params: hexagonalBasis },
  p3m1: { name: 'p3m1', calculator: calculateP3m1Symmetry, params: hexagonalBasis },
  p31m: { name: 'p31m', calculator: calculateP31mSymmetry, params: hexagonalBasis },
  p6: { name: 'p6', calculator: calculateP6Symmetry, params: hexagonalBasis },
  p6m: { name: 'p6m', calculator: calculateP6mSymmetry, params: hexagonalBasis },
};

// This is a temporary hack because I'm creating the file in steps. I will fill in the real imports next.
Object.values(wallpaperGroups).forEach(group => {
    if(!group.calculator) {
        // @ts-ignore
        group.calculator = (p) => ({ latticeVectors: [p.basis1, p.basis2], motifTransforms: [] });
    }
}) 
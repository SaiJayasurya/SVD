/**
 * Matrix preset definitions
 */
import type { Matrix3x3, MatrixPreset } from '../types';

export const matrixPresets: MatrixPreset[] = [
    // 1. The "Clean" Geometrics
    {
        name: 'Rotation', // 60 degrees is often cleaner than 45 for visuals
        description: 'V^T and U rotate, Sigma does nothing. Preserves volume.',
        category: 'Clean Geometrics',
        matrix: [
            [0.5, -0.866, 0],
            [0.866, 0.5, 0],
            [0, 0, 1],
        ],
    },
    {
        name: 'Uniform Scale',
        description: 'Pure scaling. No rotation in U or V.',
        category: 'Clean Geometrics',
        matrix: [
            [2, 0, 0],
            [0, 2, 0],
            [0, 0, 2],
        ],
    },
    {
        name: 'The Mirror',
        description: 'Reflection (Determinant < 0). "Inside-out" effect.',
        category: 'Clean Geometrics',
        matrix: [
            [-1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
        ],
    },

    // 2. The Rank Deficient
    {
        name: 'The Pancake',
        description: 'Rank 2. Collapses 3D space to a 2D plane.',
        category: 'Rank Deficient',
        matrix: [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 0],
        ],
        autoOptions: {
            showGridPlane: true,
            showPoints: true,
            showSphere: true,
        },
    },
    {
        name: 'The Spaghetti',
        description: 'Rank 1. Collapses space to a 1D line.',
        category: 'Rank Deficient',
        matrix: [
            [1, 1, 0],
            [1, 1, 0],
            [0, 0, 0],
        ],
        autoOptions: {
            showPoints: true,
        },
    },
    {
        name: 'The Black Hole',
        description: 'Rank 0. Everything collapses to a point.',
        category: 'Rank Deficient',
        matrix: [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
        ],
    },

    // 3. The "Gotchas"
    {
        name: '2D Shear',
        description: 'Shear is Rotation + Scale + Rotation.',
        category: 'Gotchas',
        matrix: [
            [1, 1, 0],
            [0, 1, 0],
            [0, 0, 1],
        ],
        autoOptions: {
            showBasisVectors: true,
            showCube: true,
            showSphere: false, // Sphere is confusing for shear
        },
    },
    {
        name: 'Permutation',
        description: 'Swaps axes (RGB colors swap).',
        category: 'Gotchas',
        matrix: [
            [0, 1, 0],
            [1, 0, 0],
            [0, 0, 1],
        ],
    },
    {
        name: 'The Needle',
        description: 'Ill-conditioned. Extreme stretching.',
        category: 'Gotchas',
        matrix: [
            [10, 0, 0],
            [0, 0.1, 0],
            [0, 0, 1],
        ],
        autoOptions: {
            showBoundingBox: true,
        },
    },

    {
        name: 'Symmetric +',
        description: 'Symmetric Positive Definite. U equals V.',
        category: 'Special Properties',
        matrix: [
            [2, 1, 0],
            [1, 2, 0],
            [0, 0, 1],
        ],
        autoOptions: {
            showEigenvectors: true,
            showBasisVectors: true,
        },
    },
    {
        name: 'Skew Sym',
        description: 'Rotation + Projection combination.',
        category: 'Special Properties',
        matrix: [
            [0, -1, 0],
            [1, 0, 0],
            [0, 0, 0],
        ],
    },
];

/**
 * Generate a random 3x3 matrix with values between -2 and 2
 */
export function generateRandomMatrix(): Matrix3x3 {
    const random = () => (Math.random() - 0.5) * 4; // Range: -2 to 2
    return [
        [random(), random(), random()],
        [random(), random(), random()],
        [random(), random(), random()],
    ];
}

/**
 * Generate a random orthogonal (rotation) matrix
 */
export function generateRandomRotation(): Matrix3x3 {
    // Generate random axis and angle
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const angle = Math.random() * Math.PI * 2;

    const x = Math.sin(phi) * Math.cos(theta);
    const y = Math.sin(phi) * Math.sin(theta);
    const z = Math.cos(phi);

    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const t = 1 - c;

    return [
        [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
        [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
        [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
    ];
}

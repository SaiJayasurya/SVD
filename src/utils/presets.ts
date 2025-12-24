/**
 * Matrix preset definitions
 */
import type { Matrix3x3, MatrixPreset } from '../types';

export const matrixPresets: MatrixPreset[] = [
    {
        name: 'Identity',
        description: 'No transformation',
        matrix: [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
        ],
    },
    {
        name: 'Pure Shear',
        description: 'Shear in X-Y plane',
        matrix: [
            [1, 0.5, 0],
            [0.5, 1, 0],
            [0, 0, 1],
        ],
    },
    {
        name: 'Rotation 45°',
        description: 'Rotation around Z-axis',
        matrix: [
            [0.707, -0.707, 0],
            [0.707, 0.707, 0],
            [0, 0, 1],
        ],
    },
    {
        name: 'Stretch X',
        description: 'Scale 2x along X-axis',
        matrix: [
            [2, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
        ],
    },
    {
        name: 'Rank 1',
        description: 'Projection to a line',
        matrix: [
            [1, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
        ],
    },
    {
        name: 'Rank 2',
        description: 'Projection to a plane',
        matrix: [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 0],
        ],
    },
    {
        name: 'Reflection',
        description: 'Reflection across Y-Z plane',
        matrix: [
            [-1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
        ],
    },
    {
        name: 'Combined',
        description: 'Rotation + Scale + Shear',
        matrix: [
            [1.5, 0.5, 0.2],
            [-0.3, 1.2, 0.4],
            [0.1, -0.2, 0.8],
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

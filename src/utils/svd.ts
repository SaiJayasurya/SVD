/**
 * SVD calculation utilities using ml-matrix
 */
import { Matrix, SingularValueDecomposition } from 'ml-matrix';
import type { Matrix3x3, Vector3, SVDResult } from '../types';

/**
 * Compute the Singular Value Decomposition of a 3x3 matrix
 * Returns U, S (singular values), V, and V^T
 */
export function computeSVD(inputMatrix: Matrix3x3): SVDResult {
    try {
        // Create ml-matrix Matrix from input
        const m = new Matrix(inputMatrix);

        // Compute SVD
        const svd = new SingularValueDecomposition(m, { autoTranspose: true });

        // Extract U, S, V
        const U = svd.leftSingularVectors.to2DArray() as Matrix3x3;
        const S = svd.diagonal as Vector3;
        const V = svd.rightSingularVectors.to2DArray() as Matrix3x3;

        // Ensure U and V are proper rotation matrices (det = 1)
        // If det is -1, flip a column to make it a proper rotation
        const detU = determinant3x3(U);
        const detV = determinant3x3(V);

        const correctedU = detU < 0 ? flipColumn(U, 2) : U;
        const correctedV = detV < 0 ? flipColumn(V, 2) : V;
        const correctedVt = transposeMatrix(correctedV);

        // Ensure singular values are positive
        const correctedS: Vector3 = [
            Math.abs(S[0] ?? 0),
            Math.abs(S[1] ?? 0),
            Math.abs(S[2] ?? 0),
        ];

        return {
            U: correctedU,
            S: correctedS,
            V: correctedV,
            Vt: correctedVt,
        };
    } catch (error) {
        console.error('SVD computation failed:', error);
        // Return identity decomposition as fallback
        return {
            U: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
            S: [1, 1, 1],
            V: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
            Vt: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
        };
    }
}

/**
 * Transpose a 3x3 matrix
 */
export function transposeMatrix(m: Matrix3x3): Matrix3x3 {
    return [
        [m[0][0], m[1][0], m[2][0]],
        [m[0][1], m[1][1], m[2][1]],
        [m[0][2], m[1][2], m[2][2]],
    ];
}

/**
 * Compute the determinant of a 3x3 matrix
 */
export function determinant3x3(m: Matrix3x3): number {
    return (
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
        m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
        m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
}

/**
 * Flip a column of a matrix (multiply by -1)
 */
function flipColumn(m: Matrix3x3, col: number): Matrix3x3 {
    const result: Matrix3x3 = [
        [...m[0]] as [number, number, number],
        [...m[1]] as [number, number, number],
        [...m[2]] as [number, number, number],
    ];
    result[0][col] *= -1;
    result[1][col] *= -1;
    result[2][col] *= -1;
    return result;
}

/**
 * Multiply a 3x3 matrix by a 3D vector
 */
export function multiplyMatrixVector(m: Matrix3x3, v: Vector3): Vector3 {
    return [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ];
}

/**
 * Multiply two 3x3 matrices
 */
export function multiplyMatrices(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
    const result: Matrix3x3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {
                result[i][j] += a[i][k] * b[k][j];
            }
        }
    }
    return result;
}

/**
 * Create a diagonal scaling matrix from singular values
 */
export function createScalingMatrix(s: Vector3): Matrix3x3 {
    return [
        [s[0], 0, 0],
        [0, s[1], 0],
        [0, 0, s[2]],
    ];
}

/**
 * Create a rotation matrix from axis-angle representation
 */
export function createRotationMatrix(axis: Vector3, angle: number): Matrix3x3 {
    const [x, y, z] = normalizeVector(axis);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const t = 1 - c;

    return [
        [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
        [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
        [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
    ];
}

/**
 * Normalize a 3D vector
 */
export function normalizeVector(v: Vector3): Vector3 {
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    if (len === 0) return [1, 0, 0];
    return [v[0] / len, v[1] / len, v[2] / len];
}

/**
 * Linear interpolation between two values
 */
export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

/**
 * Linear interpolation between two vectors
 */
export function lerpVector(a: Vector3, b: Vector3, t: number): Vector3 {
    return [
        lerp(a[0], b[0], t),
        lerp(a[1], b[1], t),
        lerp(a[2], b[2], t),
    ];
}

/**
 * Linear interpolation between two matrices (element-wise)
 */
export function lerpMatrix(a: Matrix3x3, b: Matrix3x3, t: number): Matrix3x3 {
    return [
        [lerp(a[0][0], b[0][0], t), lerp(a[0][1], b[0][1], t), lerp(a[0][2], b[0][2], t)],
        [lerp(a[1][0], b[1][0], t), lerp(a[1][1], b[1][1], t), lerp(a[1][2], b[1][2], t)],
        [lerp(a[2][0], b[2][0], t), lerp(a[2][1], b[2][1], t), lerp(a[2][2], b[2][2], t)],
    ];
}

/**
 * Get the identity matrix
 */
export function identityMatrix(): Matrix3x3 {
    return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
}

/**
 * Compute the transformation matrix at a given progress value
 * Progress ranges from 0 to 3:
 * - 0: Original (identity)
 * - 1: After V^T
 * - 2: After Σ
 * - 3: After U (complete A = UΣV^T)
 */
export function getTransformationAtProgress(
    svd: SVDResult,
    progress: number
): Matrix3x3 {
    const { U, S, Vt } = svd;
    const sigmaMatrix = createScalingMatrix(S);
    const I = identityMatrix();

    // Clamp progress to [0, 3]
    const p = Math.max(0, Math.min(3, progress));

    if (p <= 1) {
        // Interpolate from Identity to V^T
        const t = p;
        return lerpMatrix(I, Vt, t);
    } else if (p <= 2) {
        // Interpolate from V^T to Σ*V^T
        const t = p - 1;
        const sigmaVt = multiplyMatrices(sigmaMatrix, Vt);
        return lerpMatrix(Vt, sigmaVt, t);
    } else {
        // Interpolate from Σ*V^T to U*Σ*V^T
        const t = p - 2;
        const sigmaVt = multiplyMatrices(sigmaMatrix, Vt);
        const uSigmaVt = multiplyMatrices(U, sigmaVt);
        return lerpMatrix(sigmaVt, uSigmaVt, t);
    }
}

/**
 * Format a number for display (fixed decimal places)
 */
export function formatNumber(n: number, decimals: number = 2): string {
    return n.toFixed(decimals);
}

/**
 * Format a matrix as a LaTeX string
 */
export function matrixToLatex(m: Matrix3x3, name?: string): string {
    const rows = m.map(row =>
        row.map(v => formatNumber(v)).join(' & ')
    ).join(' \\\\ ');

    const matrix = `\\begin{bmatrix} ${rows} \\end{bmatrix}`;
    return name ? `${name} = ${matrix}` : matrix;
}

/**
 * Format singular values as a LaTeX diagonal matrix
 */
export function sigmaToLatex(s: Vector3): string {
    return `\\Sigma = \\begin{bmatrix} ${formatNumber(s[0])} & 0 & 0 \\\\ 0 & ${formatNumber(s[1])} & 0 \\\\ 0 & 0 & ${formatNumber(s[2])} \\end{bmatrix}`;
}

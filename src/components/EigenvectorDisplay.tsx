/**
 * EigenvectorDisplay - Shows eigenvectors of the transformation matrix
 * Eigenvectors only scale (don't rotate) under the transformation
 */
import { useMemo } from 'react';
import { Line, Html, Cone } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3, Vector3 } from '../types';

interface EigenvectorDisplayProps {
    matrix: Matrix3x3;
    length?: number;
    showLabels?: boolean;
}

interface EigenResult {
    eigenvalue: number;
    eigenvector: Vector3;
    isReal: boolean;
}

/**
 * Compute eigenvalues and eigenvectors of a 3x3 matrix.
 * Uses the characteristic polynomial and power iteration for simplicity.
 * Note: This is a simplified implementation for real symmetric matrices.
 */
function computeEigen(matrix: Matrix3x3): EigenResult[] {
    // For SVD, we often have near-orthogonal matrices
    // Use power iteration to find dominant eigenvector
    const results: EigenResult[] = [];

    // Helper: matrix-vector multiply
    const matVec = (m: Matrix3x3, v: Vector3): Vector3 => [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ];

    // Helper: normalize vector
    const normalize = (v: Vector3): Vector3 => {
        const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        return len > 1e-10 ? [v[0] / len, v[1] / len, v[2] / len] : [1, 0, 0];
    };

    // Helper: compute Rayleigh quotient (eigenvalue estimate)
    const rayleigh = (m: Matrix3x3, v: Vector3): number => {
        const mv = matVec(m, v);
        const dot = v[0] * mv[0] + v[1] * mv[1] + v[2] * mv[2];
        const vNorm = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
        return dot / vNorm;
    };

    // Power iteration to find eigenvectors
    // Start with 3 orthogonal initial vectors
    const initVectors: Vector3[] = [
        [1, 0.1, 0.1],
        [0.1, 1, 0.1],
        [0.1, 0.1, 1],
    ];

    const foundEigenvectors: Vector3[] = [];
    const foundEigenvalues: number[] = [];

    for (const init of initVectors) {
        let v = normalize(init);

        // Power iteration (20 iterations)
        for (let i = 0; i < 20; i++) {
            // Deflate: remove components of already found eigenvectors
            for (const ev of foundEigenvectors) {
                const dot = v[0] * ev[0] + v[1] * ev[1] + v[2] * ev[2];
                v = [v[0] - dot * ev[0], v[1] - dot * ev[1], v[2] - dot * ev[2]];
            }

            // Power step
            v = normalize(matVec(matrix, v));
        }

        // Check if this is a new eigenvector (not parallel to existing)
        let isNew = true;
        for (const ev of foundEigenvectors) {
            const dot = Math.abs(v[0] * ev[0] + v[1] * ev[1] + v[2] * ev[2]);
            if (dot > 0.99) {
                isNew = false;
                break;
            }
        }

        if (isNew) {
            const eigenvalue = rayleigh(matrix, v);
            foundEigenvectors.push(v);
            foundEigenvalues.push(eigenvalue);

            results.push({
                eigenvalue,
                eigenvector: v,
                isReal: true,
            });
        }
    }

    return results;
}

/**
 * Display eigenvectors of the matrix.
 * These are special vectors that only scale (not rotate) under transformation.
 */
export function EigenvectorDisplay({
    matrix,
    length = 1.5,
    showLabels = true,
}: EigenvectorDisplayProps) {
    const eigenData = useMemo(() => computeEigen(matrix), [matrix]);

    // Colors for different eigenvectors
    const colors = ['#fbbf24', '#fb923c', '#f472b6']; // Amber, Orange, Pink

    return (
        <group>
            {eigenData.map((eigen, i) => {
                if (!eigen.isReal) return null;

                const color = colors[i % colors.length];
                const direction = new THREE.Vector3(...eigen.eigenvector);
                const scaledEnd: Vector3 = [
                    eigen.eigenvector[0] * length,
                    eigen.eigenvector[1] * length,
                    eigen.eigenvector[2] * length,
                ];

                // Cone setup
                const coneSize = 0.06;
                const conePos = direction.clone().multiplyScalar(length - coneSize * 1.5);
                const quaternion = new THREE.Quaternion();
                quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
                const rotation = new THREE.Euler().setFromQuaternion(quaternion);

                return (
                    <group key={i}>
                        {/* Positive direction */}
                        <Line
                            points={[
                                new THREE.Vector3(0, 0, 0),
                                conePos,
                            ]}
                            color={color}
                            lineWidth={3}
                            transparent
                            opacity={0.85}
                        />
                        <Cone
                            args={[coneSize, coneSize * 2.5, 8]}
                            position={conePos}
                            rotation={rotation}
                        >
                            <meshStandardMaterial color={color} />
                        </Cone>

                        {/* Negative direction (dashed) */}
                        <Line
                            points={[
                                new THREE.Vector3(0, 0, 0),
                                direction.clone().multiplyScalar(-length),
                            ]}
                            color={color}
                            lineWidth={2}
                            transparent
                            opacity={0.4}
                            dashed
                            dashSize={0.1}
                            gapSize={0.05}
                        />

                        {/* Label with eigenvalue */}
                        {showLabels && (
                            <Html
                                position={scaledEnd}
                                center
                                style={{
                                    color,
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                    fontFamily: 'monospace',
                                    textShadow: '0 0 4px rgba(0,0,0,0.9)',
                                    pointerEvents: 'none',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                λ={eigen.eigenvalue.toFixed(2)}
                            </Html>
                        )}
                    </group>
                );
            })}
        </group>
    );
}

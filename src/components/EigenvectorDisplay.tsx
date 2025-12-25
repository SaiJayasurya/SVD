/**
 * EigenvectorDisplay - Shows how eigenvectors transform under the matrix
 * Eigenvectors only scale (don't change direction) - they end up in the same direction
 * Shows both original and transformed eigenvector to demonstrate this property
 */
import { useMemo } from 'react';
import { Line, Html, Cone } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3, Vector3 } from '../types';
import { multiplyMatrixVector } from '../utils/svd';

interface EigenvectorDisplayProps {
    matrix: Matrix3x3;
    transformation: Matrix3x3;  // Current transformation (animated)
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
 * Uses power iteration - simplified implementation for visualization.
 */
function computeEigen(matrix: Matrix3x3): EigenResult[] {
    const results: EigenResult[] = [];

    // Helper: matrix-vector multiply
    const matVec = (m: Matrix3x3, v: Vector3): Vector3 => [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ];

    // Normalize vector
    const normalize = (v: Vector3): Vector3 => {
        const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        return len > 1e-10 ? [v[0] / len, v[1] / len, v[2] / len] : [1, 0, 0];
    };

    // Rayleigh quotient for eigenvalue estimate
    const rayleigh = (m: Matrix3x3, v: Vector3): number => {
        const mv = matVec(m, v);
        const dot = v[0] * mv[0] + v[1] * mv[1] + v[2] * mv[2];
        const vNorm = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
        return dot / vNorm;
    };

    // Power iteration with deflation
    const initVectors: Vector3[] = [
        [1, 0.1, 0.1],
        [0.1, 1, 0.1],
        [0.1, 0.1, 1],
    ];

    const foundEigenvectors: Vector3[] = [];

    for (const init of initVectors) {
        let v = normalize(init);

        for (let i = 0; i < 20; i++) {
            // Deflate
            for (const ev of foundEigenvectors) {
                const dot = v[0] * ev[0] + v[1] * ev[1] + v[2] * ev[2];
                v = [v[0] - dot * ev[0], v[1] - dot * ev[1], v[2] - dot * ev[2]];
            }
            v = normalize(matVec(matrix, v));
        }

        // Check if new
        let isNew = true;
        for (const ev of foundEigenvectors) {
            const dot = Math.abs(v[0] * ev[0] + v[1] * ev[1] + v[2] * ev[2]);
            if (dot > 0.99) {
                isNew = false;
                break;
            }
        }

        if (isNew) {
            foundEigenvectors.push(v);
            results.push({
                eigenvalue: rayleigh(matrix, v),
                eigenvector: v,
                isReal: true,
            });
        }
    }

    return results;
}

/**
 * Display eigenvectors showing both original and transformed positions.
 * Eigenvectors only scale, they don't rotate - so transformed version
 * should point in same direction (just scaled by λ).
 */
export function EigenvectorDisplay({
    matrix,
    transformation,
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
                const originalEnd: Vector3 = [
                    eigen.eigenvector[0] * length,
                    eigen.eigenvector[1] * length,
                    eigen.eigenvector[2] * length,
                ];

                // Transform the eigenvector with current transformation
                const transformedEnd = multiplyMatrixVector(transformation, originalEnd);

                // Calculate directions for cones
                const originalDir = new THREE.Vector3(...eigen.eigenvector);
                const transformedDir = new THREE.Vector3(...transformedEnd).normalize();

                const getConeRotation = (dir: THREE.Vector3) => {
                    const quat = new THREE.Quaternion();
                    quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
                    return new THREE.Euler().setFromQuaternion(quat);
                };

                const coneSize = 0.06;
                const originalConePos = originalDir.clone().multiplyScalar(length - coneSize * 1.5);
                const transformedConePos = new THREE.Vector3(...transformedEnd).sub(
                    transformedDir.clone().multiplyScalar(coneSize * 1.5)
                );

                return (
                    <group key={i}>
                        {/* Original eigenvector (dashed, faded) */}
                        <Line
                            points={[
                                new THREE.Vector3(0, 0, 0),
                                originalConePos,
                            ]}
                            color={color}
                            lineWidth={2}
                            transparent
                            opacity={0.4}
                            dashed
                            dashSize={0.08}
                            gapSize={0.05}
                        />
                        <Cone
                            args={[coneSize * 0.7, coneSize * 2, 8]}
                            position={originalConePos}
                            rotation={getConeRotation(originalDir)}
                        >
                            <meshStandardMaterial color={color} transparent opacity={0.4} />
                        </Cone>

                        {/* Transformed eigenvector (solid) */}
                        <Line
                            points={[
                                new THREE.Vector3(0, 0, 0),
                                transformedConePos,
                            ]}
                            color={color}
                            lineWidth={3}
                            transparent
                            opacity={0.9}
                        />
                        <Cone
                            args={[coneSize, coneSize * 2.5, 8]}
                            position={transformedConePos}
                            rotation={getConeRotation(transformedDir)}
                        >
                            <meshStandardMaterial color={color} />
                        </Cone>

                        {/* Label with eigenvalue at transformed position */}
                        {showLabels && (
                            <Html
                                position={transformedEnd}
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

                        {/* Negative direction (dashed, subtle) */}
                        <Line
                            points={[
                                new THREE.Vector3(0, 0, 0),
                                originalDir.clone().multiplyScalar(-length * 0.7),
                            ]}
                            color={color}
                            lineWidth={1}
                            transparent
                            opacity={0.2}
                            dashed
                            dashSize={0.1}
                            gapSize={0.08}
                        />
                    </group>
                );
            })}
        </group>
    );
}

import { useMemo } from 'react';
import { Line, Html, Cone } from '@react-three/drei';
import * as THREE from 'three';
import { Matrix, EigenvalueDecomposition } from 'ml-matrix';
import type { Matrix3x3, Vector3 } from '../types';
import { computeEigen } from '../utils/svd';

interface EigenvectorDisplayProps {
    matrix: Matrix3x3;           // The original matrix A
    transformation: Matrix3x3;   // Current animated transformation (V^T → Σ → U)
    progress: number;            // Animation progress (0-3)
    length?: number;
    showLabels?: boolean;
}

/**
 * Multiply matrix by vector
 */
function matVec(m: Matrix3x3, v: Vector3): Vector3 {
    return [
        m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
        m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
        m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
    ];
}

export function EigenvectorDisplay({
    matrix,
    transformation,
    length = 1.5,
    showLabels = true,
}: EigenvectorDisplayProps) {
    const eigenVectors = useMemo(() => computeEigen(matrix), [matrix]);

    // Recalculate eigenvalues for labeling (simple Av = λv → λ = |Av|/|v|)
    const eigenData = useMemo(() => {
        return eigenVectors.map(v => {
            const Av = matVec(matrix, v);
            const λ = Math.sqrt(Av[0] ** 2 + Av[1] ** 2 + Av[2] ** 2);
            // Sign check (if Av is opposite to v, λ is negative)
            const dot = Av[0] * v[0] + Av[1] * v[1] + Av[2] * v[2];
            return {
                eigenvector: v,
                eigenvalue: dot < 0 ? -λ : λ
            };
        });
    }, [matrix, eigenVectors]);

    const colors = ['#fbbf24', '#fb923c', '#f472b6'];

    return (
        <group>
            {eigenData.map((eigen, i) => {
                const color = colors[i % colors.length];
                const λ = eigen.eigenvalue;

                // Original eigenvector scaled for display
                const originalVec: Vector3 = [
                    eigen.eigenvector[0] * length,
                    eigen.eigenvector[1] * length,
                    eigen.eigenvector[2] * length,
                ];

                // Transformed position
                const animatedVec = matVec(transformation, originalVec);

                // Directions for cones
                const originalDir = new THREE.Vector3(...eigen.eigenvector);
                const animatedDir = new THREE.Vector3(...animatedVec);
                const animatedLen = animatedDir.length();
                if (animatedLen > 0.01) animatedDir.normalize();

                const getConeRotation = (dir: THREE.Vector3) => {
                    const quat = new THREE.Quaternion();
                    quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
                    return new THREE.Euler().setFromQuaternion(quat);
                };

                const coneSize = 0.06;
                const originalConePos = originalDir.clone().multiplyScalar(length - coneSize * 1.5);
                const animatedConePos = new THREE.Vector3(...animatedVec).sub(
                    animatedDir.clone().multiplyScalar(coneSize * 1.5)
                );

                return (
                    <group key={i}>
                        {/* Original starting direction */}
                        <Line
                            points={[new THREE.Vector3(0, 0, 0), originalConePos]}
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

                        {/* Transformed current position */}
                        <Line
                            points={[new THREE.Vector3(0, 0, 0), animatedConePos]}
                            color={color}
                            lineWidth={3}
                            transparent
                            opacity={0.9}
                        />
                        <Cone
                            args={[coneSize, coneSize * 2.5, 8]}
                            position={animatedConePos}
                            rotation={getConeRotation(animatedDir)}
                        >
                            <meshStandardMaterial color={color} />
                        </Cone>

                        {/* λ Label */}
                        {showLabels && (
                            <Html
                                position={animatedVec}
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
                                λ={λ.toFixed(2)}
                            </Html>
                        )}
                    </group>
                );
            })}
        </group>
    );
}


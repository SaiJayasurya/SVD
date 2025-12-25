/**
 * GridPlane - A 2D grid mesh that transforms with the matrix
 * Shows how a flat plane deforms under the SVD transformation
 * 
 * PERFORMANCE OPTIMIZATION:
 * Instead of manually transforming vertices on the CPU,
 * we use the group matrix to apply the transformation on the GPU.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3 } from '../types';
import { matrix3ToTHREE } from '../utils/svd';

type PlaneOrientation = 'xy' | 'xz' | 'yz';

interface GridPlaneProps {
    transformation: Matrix3x3;
    size?: number;
    divisions?: number;
    orientation?: PlaneOrientation;
    showPoints?: boolean;
    pointSize?: number;
}

/**
 * Applies Matrix3x3 to a THREE.Matrix4
 */
function updateMatrix4(mat4: THREE.Matrix4, m: Matrix3x3) {
    mat4.set(...matrix3ToTHREE(m) as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number]);
}

/**
 * A 2D grid of points connected by lines.
 * The grid lies in the XY plane by default and transforms with the matrix.
 * Color is based on position for tracking deformation.
 */
export function GridPlane({
    transformation,
    size = 1.5,
    divisions = 8,
    orientation = 'xy',
    showPoints = true,
    pointSize = 0.04,
}: GridPlaneProps) {
    const groupRef = useRef<THREE.Group>(null);

    // Generate grid vertices and lines once
    const { vertices, colors, lines } = useMemo(() => {
        const points: [number, number, number][] = [];
        const colorArray: number[] = [];
        const step = (size * 2) / divisions;

        // Generate grid points
        for (let i = 0; i <= divisions; i++) {
            for (let j = 0; j <= divisions; j++) {
                const u = -size + i * step;
                const v = -size + j * step;

                let point: [number, number, number];
                switch (orientation) {
                    case 'xy':
                        point = [u, v, 0];
                        break;
                    case 'xz':
                        point = [u, 0, v];
                        break;
                    case 'yz':
                        point = [0, u, v];
                        break;
                }
                points.push(point);

                // Color based on normalized position
                const r = (u / size + 1) / 2;
                const g = (v / size + 1) / 2;
                const b = 0.5; // Fixed blue for plane indicator
                colorArray.push(r, g, b);
            }
        }

        // Generate line segments for grid
        const lineSegments: { points: [THREE.Vector3, THREE.Vector3]; color: THREE.Color }[] = [];
        const n = divisions + 1;

        // Horizontal lines
        for (let i = 0; i <= divisions; i++) {
            for (let j = 0; j < divisions; j++) {
                const start = i * n + j;
                const end = i * n + j + 1;
                const r = (colorArray[start * 3] + colorArray[end * 3]) / 2;
                const g = (colorArray[start * 3 + 1] + colorArray[end * 3 + 1]) / 2;
                const b = (colorArray[start * 3 + 2] + colorArray[end * 3 + 2]) / 2;

                lineSegments.push({
                    points: [new THREE.Vector3(...points[start]), new THREE.Vector3(...points[end])],
                    color: new THREE.Color(r, g, b)
                });
            }
        }

        // Vertical lines
        for (let i = 0; i < divisions; i++) {
            for (let j = 0; j <= divisions; j++) {
                const start = i * n + j;
                const end = (i + 1) * n + j;
                const r = (colorArray[start * 3] + colorArray[end * 3]) / 2;
                const g = (colorArray[start * 3 + 1] + colorArray[end * 3 + 1]) / 2;
                const b = (colorArray[start * 3 + 2] + colorArray[end * 3 + 2]) / 2;

                lineSegments.push({
                    points: [new THREE.Vector3(...points[start]), new THREE.Vector3(...points[end])],
                    color: new THREE.Color(r, g, b)
                });
            }
        }

        return {
            vertices: new Float32Array(points.flat()),
            colors: new Float32Array(colorArray),
            lines: lineSegments,
        };
    }, [size, divisions, orientation]);

    // Apply transformation every frame using group matrix
    useFrame(() => {
        if (!groupRef.current) return;
        updateMatrix4(groupRef.current.matrix, transformation);
        groupRef.current.matrixWorldNeedsUpdate = true;
    });

    return (
        <group
            ref={groupRef}
            matrixAutoUpdate={false} // Handle matrix changes manually
        >
            {/* Grid points */}
            {showPoints && (
                <points>
                    <bufferGeometry>
                        <bufferAttribute
                            attach="attributes-position"
                            count={vertices.length / 3}
                            array={vertices}
                            itemSize={3}
                        />
                        <bufferAttribute
                            attach="attributes-color"
                            count={colors.length / 3}
                            array={colors}
                            itemSize={3}
                        />
                    </bufferGeometry>
                    <pointsMaterial
                        size={pointSize}
                        vertexColors
                        sizeAttenuation
                        transparent
                        opacity={0.9}
                    />
                </points>
            )}

            {/* Grid lines */}
            {lines.map((line, i) => (
                <Line
                    key={i}
                    points={line.points}
                    color={line.color}
                    lineWidth={1.5}
                    transparent
                    opacity={0.6}
                />
            ))}
        </group>
    );
}

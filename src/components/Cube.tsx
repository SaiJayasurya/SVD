/**
 * Cube - A unit cube that transforms with the matrix
 * Shows 8 vertices connected by 12 edges with RGB vertex coloring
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

interface CubeProps {
    transformation: Matrix3x3;
    size?: number;
    showVertices?: boolean;
    showEdges?: boolean;
    vertexSize?: number;
}

/**
 * Applies Matrix3x3 to a THREE.Matrix4
 */
function updateMatrix4(mat4: THREE.Matrix4, m: Matrix3x3) {
    mat4.set(...matrix3ToTHREE(m) as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number]);
}

/**
 * A unit cube centered at origin with RGB vertex coloring.
 * Vertices are colored based on their original position:
 * R = (x+1)/2, G = (y+1)/2, B = (z+1)/2
 */
export function Cube({
    transformation,
    size = 0.8,
    showVertices = true,
    showEdges = true,
    vertexSize = 0.06,
}: CubeProps) {
    const groupRef = useRef<THREE.Group>(null);

    // Base cube vertices and colors (once)
    const { vertices, colors, edgeLines } = useMemo(() => {
        const s = size;
        const v: [number, number, number][] = [
            [-s, -s, -s], // 0: back-bottom-left
            [s, -s, -s],  // 1: back-bottom-right
            [s, s, -s],   // 2: back-top-right
            [-s, s, -s],  // 3: back-top-left
            [-s, -s, s],  // 4: front-bottom-left
            [s, -s, s],   // 5: front-bottom-right
            [s, s, s],    // 6: front-top-right
            [-s, s, s],   // 7: front-top-left
        ];

        const c = new Float32Array(v.length * 3);
        v.forEach((pos, i) => {
            c[i * 3] = (pos[0] / s + 1) / 2;
            c[i * 3 + 1] = (pos[1] / s + 1) / 2;
            c[i * 3 + 2] = (pos[2] / s + 1) / 2;
        });

        const edges = [
            [0, 1], [1, 5], [5, 4], [4, 0],
            [3, 2], [2, 6], [6, 7], [7, 3],
            [0, 3], [1, 2], [5, 6], [4, 7],
        ];

        const edgeData = edges.map(([i, j]) => {
            const r = (c[i * 3] + c[j * 3]) / 2;
            const g = (c[i * 3 + 1] + c[j * 3 + 1]) / 2;
            const b = (c[i * 3 + 2] + c[j * 3 + 2]) / 2;
            return {
                points: [new THREE.Vector3(...v[i]), new THREE.Vector3(...v[j])],
                color: new THREE.Color(r, g, b)
            };
        });

        return {
            vertices: new Float32Array(v.flat()),
            colors: c,
            edgeLines: edgeData
        };
    }, [size]);

    // Apply transformation every frame using group matrix
    useFrame(() => {
        if (!groupRef.current) return;
        updateMatrix4(groupRef.current.matrix, transformation);
        groupRef.current.matrixWorldNeedsUpdate = true;
    });

    return (
        <group
            ref={groupRef}
            matrixAutoUpdate={false}
        >
            {/* Vertex points */}
            {showVertices && (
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
                        size={vertexSize}
                        vertexColors
                        sizeAttenuation
                        transparent
                        opacity={0.95}
                    />
                </points>
            )}

            {/* Edge lines */}
            {showEdges && edgeLines.map((edge, i) => (
                <Line
                    key={i}
                    points={edge.points as [THREE.Vector3, THREE.Vector3]}
                    color={edge.color}
                    lineWidth={2}
                    transparent
                    opacity={0.7}
                />
            ))}
        </group>
    );
}

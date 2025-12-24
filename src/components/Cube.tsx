/**
 * Cube - A unit cube that transforms with the matrix
 * Shows 8 vertices connected by 12 edges with RGB vertex coloring
 */
import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { Matrix3x3 } from '../types';
import { multiplyMatrixVector } from '../utils/svd';

interface CubeProps {
    transformation: Matrix3x3;
    size?: number;
    showVertices?: boolean;
    showEdges?: boolean;
    vertexSize?: number;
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
    const pointsRef = useRef<THREE.Points>(null);
    const geometryRef = useRef<THREE.BufferGeometry>(null);

    // Base cube vertices: 8 corners of unit cube
    const { baseVertices, colors, edges } = useMemo(() => {
        const s = size;
        const vertices: [number, number, number][] = [
            [-s, -s, -s], // 0: back-bottom-left
            [s, -s, -s],  // 1: back-bottom-right
            [s, s, -s],   // 2: back-top-right
            [-s, s, -s],  // 3: back-top-left
            [-s, -s, s],  // 4: front-bottom-left
            [s, -s, s],   // 5: front-bottom-right
            [s, s, s],    // 6: front-top-right
            [-s, s, s],   // 7: front-top-left
        ];

        // RGB colors based on position
        const colorArray = new Float32Array(vertices.length * 3);
        vertices.forEach((v, i) => {
            colorArray[i * 3] = (v[0] / s + 1) / 2;     // R
            colorArray[i * 3 + 1] = (v[1] / s + 1) / 2; // G
            colorArray[i * 3 + 2] = (v[2] / s + 1) / 2; // B
        });

        // 12 edges connecting vertices
        const edgePairs = [
            // Bottom face
            [0, 1], [1, 5], [5, 4], [4, 0],
            // Top face
            [3, 2], [2, 6], [6, 7], [7, 3],
            // Vertical edges
            [0, 3], [1, 2], [5, 6], [4, 7],
        ];

        return {
            baseVertices: vertices,
            colors: colorArray,
            edges: edgePairs,
        };
    }, [size]);

    // Set up geometry attributes
    useEffect(() => {
        if (geometryRef.current) {
            const positions = new Float32Array(baseVertices.length * 3);
            baseVertices.forEach((v, i) => {
                positions[i * 3] = v[0];
                positions[i * 3 + 1] = v[1];
                positions[i * 3 + 2] = v[2];
            });
            geometryRef.current.setAttribute(
                'position',
                new THREE.BufferAttribute(positions, 3)
            );
            geometryRef.current.setAttribute(
                'color',
                new THREE.BufferAttribute(colors, 3)
            );
        }
    }, [baseVertices, colors]);

    // Transform vertices each frame
    useFrame(() => {
        if (!geometryRef.current) return;
        const posAttr = geometryRef.current.attributes.position;
        if (!posAttr) return;

        const positions = posAttr.array as Float32Array;
        baseVertices.forEach((v, i) => {
            const transformed = multiplyMatrixVector(transformation, v);
            positions[i * 3] = transformed[0];
            positions[i * 3 + 1] = transformed[1];
            positions[i * 3 + 2] = transformed[2];
        });
        posAttr.needsUpdate = true;
    });

    // Compute transformed edge positions for lines
    const edgeLines = useMemo(() => {
        return edges.map(([i, j]) => {
            const start = multiplyMatrixVector(transformation, baseVertices[i]);
            const end = multiplyMatrixVector(transformation, baseVertices[j]);
            // Blend colors of connected vertices
            const r = (colors[i * 3] + colors[j * 3]) / 2;
            const g = (colors[i * 3 + 1] + colors[j * 3 + 1]) / 2;
            const b = (colors[i * 3 + 2] + colors[j * 3 + 2]) / 2;
            return {
                points: [start, end],
                color: new THREE.Color(r, g, b),
            };
        });
    }, [transformation, baseVertices, edges, colors]);

    return (
        <group>
            {/* Vertex points */}
            {showVertices && (
                <points ref={pointsRef}>
                    <bufferGeometry ref={geometryRef} />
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
                    points={[
                        new THREE.Vector3(...edge.points[0]),
                        new THREE.Vector3(...edge.points[1]),
                    ]}
                    color={edge.color}
                    lineWidth={2}
                    transparent
                    opacity={0.7}
                />
            ))}
        </group>
    );
}

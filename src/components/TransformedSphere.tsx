/**
 * TransformedSphere - A UV-mapped sphere with RGB coloring to track rotation
 * The sphere's vertices are transformed according to the current SVD progress
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Matrix3x3 } from '../types';
import { multiplyMatrixVector } from '../utils/svd';

interface TransformedSphereProps {
    transformation: Matrix3x3;
    radius?: number;
    segments?: number;
    opacity?: number;
    wireframe?: boolean;
}

export function TransformedSphere({
    transformation,
    radius = 1,
    segments = 32,
    opacity = 0.9,
    wireframe = false,
}: TransformedSphereProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const geometryRef = useRef<THREE.SphereGeometry>(null);

    // Create the base sphere geometry with UV-mapped colors
    const { basePositions, colors } = useMemo(() => {
        const geo = new THREE.SphereGeometry(radius, segments, segments);
        const positions = geo.attributes.position.array as Float32Array;
        const posArray = new Float32Array(positions.length);
        const colorArray = new Float32Array(positions.length);

        // Copy positions and create RGB colors based on normalized position
        for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i];
            const y = positions[i + 1];
            const z = positions[i + 2];

            posArray[i] = x;
            posArray[i + 1] = y;
            posArray[i + 2] = z;

            // Map position to RGB: normalize from [-radius, radius] to [0, 1]
            colorArray[i] = (x / radius + 1) / 2;     // R: X position
            colorArray[i + 1] = (y / radius + 1) / 2; // G: Y position
            colorArray[i + 2] = (z / radius + 1) / 2; // B: Z position
        }

        geo.dispose();
        return { basePositions: posArray, colors: colorArray };
    }, [radius, segments]);

    // Apply transformation to vertices
    useFrame(() => {
        if (!geometryRef.current) return;

        const positions = geometryRef.current.attributes.position.array as Float32Array;

        for (let i = 0; i < basePositions.length; i += 3) {
            const original: [number, number, number] = [
                basePositions[i],
                basePositions[i + 1],
                basePositions[i + 2],
            ];

            const transformed = multiplyMatrixVector(transformation, original);

            positions[i] = transformed[0];
            positions[i + 1] = transformed[1];
            positions[i + 2] = transformed[2];
        }

        geometryRef.current.attributes.position.needsUpdate = true;
        geometryRef.current.computeVertexNormals();
    });

    return (
        <mesh ref={meshRef}>
            <sphereGeometry ref={geometryRef} args={[radius, segments, segments]}>
                <bufferAttribute
                    attach="attributes-color"
                    array={colors}
                    count={colors.length / 3}
                    itemSize={3}
                />
            </sphereGeometry>
            <meshStandardMaterial
                vertexColors
                transparent
                opacity={opacity}
                wireframe={wireframe}
                side={THREE.DoubleSide}
                metalness={0.1}
                roughness={0.4}
            />
        </mesh>
    );
}

/**
 * IsoSphere - Displays vertices as points for clearer deformation tracking
 */
interface IsoSpherePointsProps {
    transformation: Matrix3x3;
    radius?: number;
    segments?: number;
    pointSize?: number;
}

export function IsoSpherePoints({
    transformation,
    radius = 1,
    segments = 16,
    pointSize = 0.03,
}: IsoSpherePointsProps) {
    const pointsRef = useRef<THREE.Points>(null);

    // Generate icosphere-like points
    const { basePositions, colors } = useMemo(() => {
        const geo = new THREE.IcosahedronGeometry(radius, 2);
        const positions = geo.attributes.position.array as Float32Array;
        const colorArray = new Float32Array(positions.length);

        for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i];
            const y = positions[i + 1];
            const z = positions[i + 2];

            colorArray[i] = (x / radius + 1) / 2;
            colorArray[i + 1] = (y / radius + 1) / 2;
            colorArray[i + 2] = (z / radius + 1) / 2;
        }

        geo.dispose();
        return { basePositions: new Float32Array(positions), colors: colorArray };
    }, [radius, segments]);

    useFrame(() => {
        if (!pointsRef.current) return;

        const geo = pointsRef.current.geometry;
        const positions = geo.attributes.position.array as Float32Array;

        for (let i = 0; i < basePositions.length; i += 3) {
            const original: [number, number, number] = [
                basePositions[i],
                basePositions[i + 1],
                basePositions[i + 2],
            ];

            const transformed = multiplyMatrixVector(transformation, original);

            positions[i] = transformed[0];
            positions[i + 1] = transformed[1];
            positions[i + 2] = transformed[2];
        }

        geo.attributes.position.needsUpdate = true;
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    array={basePositions}
                    count={basePositions.length / 3}
                    itemSize={3}
                />
                <bufferAttribute
                    attach="attributes-color"
                    array={colors}
                    count={colors.length / 3}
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
    );
}

/**
 * TransformedSphere - A UV-mapped sphere with RGB coloring to track rotation
 * The sphere's vertices are transformed according to the current SVD progress
 */
import { useMemo, useRef, useEffect } from 'react';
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

    // Set up colors on the geometry after it's created
    useEffect(() => {
        if (geometryRef.current) {
            geometryRef.current.setAttribute(
                'color',
                new THREE.BufferAttribute(colors, 3)
            );
        }
    }, [colors]);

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
            <sphereGeometry ref={geometryRef} args={[radius, segments, segments]} />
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
    const geometryRef = useRef<THREE.BufferGeometry>(null);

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

    // Set up geometry attributes after creation
    useEffect(() => {
        if (geometryRef.current) {
            geometryRef.current.setAttribute(
                'position',
                new THREE.BufferAttribute(new Float32Array(basePositions), 3)
            );
            geometryRef.current.setAttribute(
                'color',
                new THREE.BufferAttribute(colors, 3)
            );
        }
    }, [basePositions, colors]);

    useFrame(() => {
        if (!geometryRef.current) return;

        const posAttr = geometryRef.current.attributes.position;
        if (!posAttr) return;

        const positions = posAttr.array as Float32Array;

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

        posAttr.needsUpdate = true;
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry ref={geometryRef} />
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

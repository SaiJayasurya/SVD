/**
 * TransformedSphere - A UV-mapped sphere with RGB coloring to track rotation
 * 
 * PERFORMANCE OPTIMIZATION:
 * Instead of manually morphing thousands of vertices on the CPU every frame,
 * we use the Three.js mesh matrix to apply the transformation on the GPU.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Matrix3x3 } from '../types';
import { matrix3ToTHREE } from '../utils/svd';

interface TransformedSphereProps {
    transformation: Matrix3x3;
    radius?: number;
    segments?: number;
    opacity?: number;
    wireframe?: boolean;
}

/**
 * Applies Matrix3x3 to a THREE.Matrix4
 */
function updateMatrix4(mat4: THREE.Matrix4, m: Matrix3x3) {
    mat4.set(...matrix3ToTHREE(m) as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number]);
}

export function TransformedSphere({
    transformation,
    radius = 1,
    segments = 32,
    opacity = 0.9,
    wireframe = false,
}: TransformedSphereProps) {
    const meshRef = useRef<THREE.Mesh>(null);

    // Create colors based on surface position once
    const colors = useMemo(() => {
        const geo = new THREE.SphereGeometry(radius, segments, segments);
        const positions = geo.attributes.position.array as Float32Array;
        const colorArray = new Float32Array(positions.length);

        for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i];
            const y = positions[i + 1];
            const z = positions[i + 2];

            // Map position to RGB: normalize from [-radius, radius] to [0, 1]
            colorArray[i] = (x / radius + 1) / 2;     // R
            colorArray[i + 1] = (y / radius + 1) / 2; // G
            colorArray[i + 2] = (z / radius + 1) / 2; // B
        }

        geo.dispose();
        return colorArray;
    }, [radius, segments]);

    // Apply transformation every frame using mesh matrix
    useFrame(() => {
        if (!meshRef.current) return;

        // Scale and rotate the entire mesh using the Matrix3x3
        // This is much faster as it happens on the GPU
        updateMatrix4(meshRef.current.matrix, transformation);
        meshRef.current.matrixWorldNeedsUpdate = true;
    });

    return (
        <mesh
            ref={meshRef}
            matrixAutoUpdate={false} // We handle matrix updates manually
        >
            <sphereGeometry args={[radius, segments, segments]}>
                <bufferAttribute
                    attach="attributes-color"
                    count={colors.length / 3}
                    array={colors}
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
 * IsoSpherePoints - Displays vertices as points for clearer deformation tracking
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
    pointSize = 0.04,
}: IsoSpherePointsProps) {
    const pointsRef = useRef<THREE.Points>(null);

    // Generate colors once
    const colors = useMemo(() => {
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
        return colorArray;
    }, [radius]);

    // Update matrix every frame
    useFrame(() => {
        if (!pointsRef.current) return;

        updateMatrix4(pointsRef.current.matrix, transformation);
        pointsRef.current.matrixWorldNeedsUpdate = true;
    });

    return (
        <points
            ref={pointsRef}
            matrixAutoUpdate={false}
        >
            <icosahedronGeometry args={[radius, 2]}>
                <bufferAttribute
                    attach="attributes-color"
                    count={colors.length / 3}
                    array={colors}
                    itemSize={3}
                />
            </icosahedronGeometry>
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

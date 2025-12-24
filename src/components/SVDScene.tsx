/**
 * SVDScene - Main 3D scene component for SVD visualization
 */
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, PerspectiveCamera } from '@react-three/drei';
import type { SVDResult, Matrix3x3 } from '../types';
import { getTransformationAtProgress } from '../utils/svd';
import { TransformedSphere, IsoSpherePoints } from './TransformedSphere';
import { TraceLineGroup } from './TraceLine';
import { BoundingBox, TransformedAxes, ReferenceAxes } from './BoundingBox';

interface SVDSceneProps {
    svd: SVDResult;
    progress: number;
    showSphere?: boolean;
    showPoints?: boolean;
    showTraceLines?: boolean;
    showBoundingBox?: boolean;
    showAxes?: boolean;
    wireframeMode?: boolean;
}

/**
 * Inner scene content (must be inside Canvas)
 */
function SceneContent({
    svd,
    progress,
    showSphere = true,
    showPoints = true,
    showTraceLines = true,
    showBoundingBox = true,
    showAxes = true,
    wireframeMode = false,
}: SVDSceneProps) {
    // Compute the current transformation matrix based on progress
    const transformation: Matrix3x3 = getTransformationAtProgress(svd, progress);

    return (
        <>
            {/* Camera and Controls */}
            <PerspectiveCamera makeDefault position={[4, 3, 4]} fov={50} />
            <OrbitControls
                enableDamping
                dampingFactor={0.05}
                minDistance={2}
                maxDistance={15}
                autoRotate={false}
                autoRotateSpeed={0.5}
            />

            {/* Lighting */}
            <ambientLight intensity={0.4} />
            <directionalLight position={[5, 5, 5]} intensity={0.8} castShadow />
            <directionalLight position={[-5, -5, -5]} intensity={0.3} />
            <pointLight position={[0, 0, 0]} intensity={0.2} color="#6366f1" />

            {/* Environment for reflections */}
            <Environment preset="night" />

            {/* Reference grid */}
            <Grid
                args={[10, 10]}
                position={[0, -2, 0]}
                cellSize={0.5}
                cellThickness={0.5}
                cellColor="#334155"
                sectionSize={2}
                sectionThickness={1}
                sectionColor="#475569"
                fadeDistance={15}
                fadeStrength={1}
                followCamera={false}
                infiniteGrid
            />

            {/* Reference axes (static) */}
            {showAxes && <ReferenceAxes length={2.5} opacity={0.2} />}

            {/* Transformed axes */}
            {showAxes && <TransformedAxes transformation={transformation} length={1.5} />}

            {/* Main transformed sphere */}
            {showSphere && (
                <TransformedSphere
                    transformation={transformation}
                    radius={1}
                    segments={32}
                    opacity={wireframeMode ? 0.3 : 0.85}
                    wireframe={wireframeMode}
                />
            )}

            {/* Iso-sphere points for vertex tracking */}
            {showPoints && (
                <IsoSpherePoints
                    transformation={transformation}
                    radius={1.01}
                    segments={16}
                    pointSize={0.04}
                />
            )}

            {/* Trace lines showing vector paths */}
            {showTraceLines && (
                <TraceLineGroup
                    svd={svd}
                    progress={progress}
                    radius={1}
                />
            )}

            {/* Bounding box */}
            {showBoundingBox && (
                <BoundingBox
                    transformation={transformation}
                    size={1}
                    color="#8b5cf6"
                    lineWidth={1.5}
                    opacity={0.5}
                />
            )}
        </>
    );
}

/**
 * Main SVD Scene wrapper with Canvas
 */
export function SVDScene(props: SVDSceneProps) {
    return (
        <Canvas
            shadows
            dpr={[1, 2]}
            gl={{
                antialias: true,
                alpha: false,
                powerPreference: 'high-performance',
            }}
            style={{
                background: 'transparent',
            }}
        >
            <color attach="background" args={['#0a0a1a']} />
            <fog attach="fog" args={['#0a0a1a', 10, 25]} />

            <Suspense fallback={null}>
                <SceneContent {...props} />
            </Suspense>
        </Canvas>
    );
}

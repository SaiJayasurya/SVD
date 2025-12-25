/**
 * SVD 3D Visualization Application
 * Interactive visualization of Matrix Multiplication via Singular Value Decomposition
 * 
 * Features:
 * - Multiple visualization modes (Vector Laboratory)
 * - Animated SVD decomposition stages
 * - Direct matrix input and SVD Constructor
 */
import { useState, useMemo, useCallback } from 'react';
import './index.css';
import type { Matrix3x3 } from './types';
import { computeSVD } from './utils/svd';
import { SVDScene } from './components/SVDScene';
import { Sidebar } from './components/Sidebar';
import { useAnimation } from './components/AnimationSlider';
import { IntroModal, useIntroModal } from './components/IntroModal';

// Default matrix (slight shear for interesting visualization)
const DEFAULT_MATRIX: Matrix3x3 = [
  [1.5, 0.3, 0.1],
  [0.2, 1.2, 0.4],
  [0.1, 0.2, 0.8],
];

function App() {
  // Matrix state
  const [matrix, setMatrix] = useState<Matrix3x3>(DEFAULT_MATRIX);

  // Compute SVD whenever matrix changes
  const svd = useMemo(() => computeSVD(matrix), [matrix]);

  // Animation state
  const {
    progress,
    setProgress,
    isPlaying,
    speed,
    setSpeed,
    handlePlayPause,
    handleReset,
  } = useAnimation(0);

  // Intro modal
  const { showIntro, closeIntro, openIntro } = useIntroModal();

  // ==========================================================================
  // Display Options - Original visualizations
  // ==========================================================================
  const [showSphere, setShowSphere] = useState(true);
  const [showPoints, setShowPoints] = useState(true);
  const [showTraceLines, setShowTraceLines] = useState(false);
  const [showBoundingBox, setShowBoundingBox] = useState(true);
  const [wireframeMode, setWireframeMode] = useState(false);

  // ==========================================================================
  // Vector Laboratory - New visualization modes
  // ==========================================================================
  const [showBasisVectors, setShowBasisVectors] = useState(false);
  const [showCube, setShowCube] = useState(false);
  const [showGridPlane, setShowGridPlane] = useState(false);
  const [showDraggableVector, setShowDraggableVector] = useState(false);
  const [draggableVector, setDraggableVector] = useState<[number, number, number]>([1, 0.5, 0.3]);
  const [showEigenvectors, setShowEigenvectors] = useState(false);

  // Handle matrix changes
  const handleMatrixChange = useCallback((newMatrix: Matrix3x3) => {
    setMatrix(newMatrix);
  }, []);

  // Handle progress changes
  const handleProgressChange = useCallback((newProgress: number) => {
    setProgress(newProgress);
  }, [setProgress]);

  return (
    <div className="w-full h-full flex">
      {/* Intro Modal */}
      {showIntro && <IntroModal onClose={closeIntro} />}

      {/* 3D Scene */}
      <div className="flex-1 relative">
        <SVDScene
          svd={svd}
          matrix={matrix}
          progress={progress}
          showSphere={showSphere}
          showPoints={showPoints}
          showTraceLines={showTraceLines}
          showBoundingBox={showBoundingBox}
          wireframeMode={wireframeMode}
          // Vector Laboratory
          showBasisVectors={showBasisVectors}
          showCube={showCube}
          showGridPlane={showGridPlane}
          showDraggableVector={showDraggableVector}
          showEigenvectors={showEigenvectors}
        />

        {/* Floating info overlay */}
        <div className="absolute top-4 left-4 glass px-4 py-2 rounded-lg">
          <div className="text-xs text-slate-400">
            Progress: <span className="text-indigo-400 font-mono">{progress.toFixed(2)}</span>
            <span className="mx-2 text-slate-600">•</span>
            Stage: <span className="text-purple-400">{getStageLabel(progress)}</span>
          </div>
        </div>

        {/* Help button to reopen intro */}
        <button
          onClick={openIntro}
          className="absolute top-4 right-4 glass p-2 rounded-lg hover:bg-slate-700/50 transition-colors"
          title="About SVD Visualizer"
        >
          <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>

        {/* Controls hint */}
        <div className="absolute bottom-4 left-4 glass px-4 py-2 rounded-lg text-xs text-slate-500">
          <span className="text-slate-400">Controls:</span> Drag to rotate • Scroll to zoom
        </div>
      </div>

      {/* Sidebar */}
      <Sidebar
        matrix={matrix}
        svd={svd}
        onMatrixChange={handleMatrixChange}
        progress={progress}
        onProgressChange={handleProgressChange}
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={setSpeed}
        // Original display options
        showSphere={showSphere}
        onShowSphereChange={setShowSphere}
        showPoints={showPoints}
        onShowPointsChange={setShowPoints}
        showTraceLines={showTraceLines}
        onShowTraceLinesChange={setShowTraceLines}
        showBoundingBox={showBoundingBox}
        onShowBoundingBoxChange={setShowBoundingBox}
        wireframeMode={wireframeMode}
        onWireframeModeChange={setWireframeMode}
        // Vector Laboratory
        showBasisVectors={showBasisVectors}
        onShowBasisVectorsChange={setShowBasisVectors}
        showCube={showCube}
        onShowCubeChange={setShowCube}
        showGridPlane={showGridPlane}
        onShowGridPlaneChange={setShowGridPlane}
        showDraggableVector={showDraggableVector}
        onShowDraggableVectorChange={setShowDraggableVector}
        draggableVector={draggableVector}
        onDraggableVectorChange={setDraggableVector}
        showEigenvectors={showEigenvectors}
        onShowEigenvectorsChange={setShowEigenvectors}
      />
    </div>
  );
}

/**
 * Get human-readable label for current animation stage
 */
function getStageLabel(progress: number): string {
  if (progress < 1) return progress === 0 ? 'Identity' : 'V^T Rotation';
  if (progress < 2) {
    if (progress === 1) return 'After V^T';
    const t = progress - 1;
    if (t <= 1 / 3) return 'Scaling σ₁';
    if (t <= 2 / 3) return 'Scaling σ₂';
    return 'Scaling σ₃';
  }
  if (progress < 3) return progress === 2 ? 'After Σ' : 'U Rotation';
  return 'Complete (UΣV^T)';
}

export default App;

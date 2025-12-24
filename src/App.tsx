/**
 * SVD 3D Visualization Application
 * Interactive visualization of Matrix Multiplication via Singular Value Decomposition
 */
import { useState, useMemo, useCallback, useEffect } from 'react';
import './index.css';
import type { Matrix3x3 } from './types';
import { computeSVD } from './utils/svd';
import { SVDScene } from './components/SVDScene';
import { Sidebar } from './components/Sidebar';
import { useAnimation } from './components/AnimationSlider';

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

  // Display options
  const [showSphere, setShowSphere] = useState(true);
  const [showPoints, setShowPoints] = useState(true);
  const [showTraceLines, setShowTraceLines] = useState(true);
  const [showBoundingBox, setShowBoundingBox] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [wireframeMode, setWireframeMode] = useState(false);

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
      {/* 3D Scene */}
      <div className="flex-1 relative">
        <SVDScene
          svd={svd}
          progress={progress}
          showSphere={showSphere}
          showPoints={showPoints}
          showTraceLines={showTraceLines}
          showBoundingBox={showBoundingBox}
          showAxes={showAxes}
          wireframeMode={wireframeMode}
        />

        {/* Floating info overlay */}
        <div className="absolute top-4 left-4 glass px-4 py-2 rounded-lg">
          <div className="text-xs text-slate-400">
            Progress: <span className="text-indigo-400 font-mono">{progress.toFixed(2)}</span>
            <span className="mx-2 text-slate-600">•</span>
            Stage: <span className="text-purple-400">{getStageLabel(progress)}</span>
          </div>
        </div>

        {/* Keyboard shortcuts hint */}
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
        showSphere={showSphere}
        onShowSphereChange={setShowSphere}
        showPoints={showPoints}
        onShowPointsChange={setShowPoints}
        showTraceLines={showTraceLines}
        onShowTraceLinesChange={setShowTraceLines}
        showBoundingBox={showBoundingBox}
        onShowBoundingBoxChange={setShowBoundingBox}
        showAxes={showAxes}
        onShowAxesChange={setShowAxes}
        wireframeMode={wireframeMode}
        onWireframeModeChange={setWireframeMode}
      />
    </div>
  );
}

function getStageLabel(progress: number): string {
  if (progress < 1) return 'Original → V^T';
  if (progress < 2) return 'V^T → Σ';
  if (progress < 3) return 'Σ → U';
  return 'Complete (UΣV^T)';
}

export default App;

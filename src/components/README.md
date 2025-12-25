# Components

This directory contains all React components for the SVD 3D Visualizer.

## 3D Visualization Components

These components render within the Three.js canvas:

| Component | Description |
|-----------|-------------|
| **SVDScene.tsx** | Main 3D scene orchestrator - sets up canvas, camera, lighting, and renders all 3D elements |
| **TransformedSphere.tsx** | RGB-colored UV sphere that transforms with the matrix (GPU-accelerated) |
| **BasisVectors.tsx** | Standard basis vectors (î, ĵ, k̂) with arrowheads and labels |
| **Cube.tsx** | 8-vertex RGB cube showing volumetric deformation |
| **GridPlane.tsx** | 2D deformable grid mesh (XY, XZ, or YZ orientation) |
| **DraggableVector.tsx** | Interactive vector that users can drag to see v → Av transformation |
| **EigenvectorDisplay.tsx** | Eigenvector visualization with λ labels |
| **TraceLine.tsx** | Trajectory paths showing how vectors move through transformation stages |
| **BoundingBox.tsx** | Wireframe bounding box and reference axes |

## UI Components

These components render the control panel interface:

| Component | Description |
|-----------|-------------|
| **Sidebar.tsx** | Main control panel with matrix input, presets, and visualization toggles |
| **BottomControlBar.tsx** | Animation playback controls (play/pause, speed, progress slider) |
| **MatrixInput.tsx** | Editable 3x3 matrix grid with proper bracket styling |
| **MatrixPresets.tsx** | Preset matrix buttons organized by category |
| **SVDConstructor.tsx** | Build matrices by manually specifying V rotation, Σ values, U rotation |
| **AnimationSlider.tsx** | Progress slider with stage markers (also exports `useAnimation` hook) |
| **SVDDisplay.tsx** | LaTeX-formatted SVD decomposition (U, Σ, Vᵀ matrices) |
| **IntroModal.tsx** | Welcome modal explaining SVD (also exports `useIntroModal` hook) |

## Architecture Notes

### GPU Transformation

Components like `TransformedSphere`, `Cube`, and `GridPlane` use GPU-accelerated matrix transformations via Three.js mesh matrices instead of CPU vertex manipulation. This provides significant performance improvements.

### Animation System

The animation system uses progress values from 0-3:

- **0-1**: Vᵀ rotation (Slerp interpolation)
- **1-2**: Σ scaling (sequential σ₁ → σ₂ → σ₃)
- **2-3**: U rotation (Slerp interpolation)

### Shared State

The `DraggableVector` component uses a global ref pattern to disable OrbitControls during drag operations, preventing camera movement when interacting with the vector.

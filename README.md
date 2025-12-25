# SVD 3D Visualizer

An interactive 3D web application to visualize Matrix Multiplication via Singular Value Decomposition (A = UΣVᵀ).

![SVD Visualizer](https://img.shields.io/badge/React-19-blue) ![Three.js](https://img.shields.io/badge/Three.js-0.182-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue) ![Vite](https://img.shields.io/badge/Vite-7.3-purple)

## 🎯 Features

### Core Visualization

- **RGB-Mapped UV Sphere**: A sphere with position-based RGB coloring to track surface rotation
- **Icosphere Points**: Vertex points for clear deformation tracking
- **Dynamic Trace Lines**: Context-aware trajectory paths that follow active visual elements (Sphere, Cube, Basis, Eigenvectors, or Draggable Vector)
- **Dynamic Bounding Box**: Wireframe box that stretches with the scaling step
- **Transformed Axes**: Coordinate axes that move with the transformation

### 🧪 Vector Laboratory (NEW)

| Visualization | Description |
|--------------|-------------|
| **Basis Vectors** | Labeled î, ĵ, k̂ arrows with arrowheads showing how standard basis transforms |
| **Cube** | 8-vertex RGB-colored cube showing how a "room" deforms |
| **Grid Plane** | 2D XY mesh showing plane deformation and shear effects |
| **Draggable Vector** | Interactive vector you can drag in 3D - shows v → Av in real-time |
| **Eigenvectors** | Accurate eigenvector directions and λ labels that stay perfectly aligned with their transformed traces |

### Transformation Logic (4 States)

| Progress | State | Description |
|----------|-------|-------------|
| 0 | Original | Identity space |
| 0-1 | V^T | First rotation (Slerp interpolation) |
| 1-2 | Σ | Sequential axis scaling (σ₁ → σ₂ → σ₃) |
| 2-3 | U | Final rotation (Slerp interpolation) |

### Interactive Controls

- **Animation Slider**: Scrub through transformation states with smooth interpolation
- **Playback Controls**: Play/pause animation with adjustable speed (0.5x - 2x)
- **Matrix Input**: Editable 3x3 grid with real-time SVD recalculation
- **Presets**: Identity, Stretch, Shear, Rotation, Projection, Random
- **SVD Constructor**: Build matrices by defining V rotation, Σ values, and U rotation
- **Display Toggles**: Toggle any visualization on/off independently

### Mathematical Display

- LaTeX-formatted decomposition: A = UΣV^T
- Singular values with geometric interpretation
- Rank and condition number indicators

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🛠 Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | React 19 + Vite 7 |
| Language | TypeScript 5.9 |
| 3D Engine | react-three-fiber + @react-three/drei |
| Math | ml-matrix (SVD computation) |
| LaTeX | KaTeX + react-katex |
| Styling | Tailwind CSS 3 |

## 📦 Project Structure

```
src/
├── components/
│   ├── SVDScene.tsx           # Main 3D scene orchestrator
│   ├── TransformedSphere.tsx  # RGB sphere and point cloud
│   ├── BasisVectors.tsx       # Labeled î,ĵ,k̂ with arrows
│   ├── Cube.tsx               # RGB vertex cube
│   ├── GridPlane.tsx          # 2D deformable grid
│   ├── DraggableVector.tsx    # Interactive v → Av display
│   ├── EigenvectorDisplay.tsx # Eigenvector visualization
│   ├── TraceLine.tsx          # Vector trajectory paths
│   ├── BoundingBox.tsx        # Wireframe box and axes
│   ├── Sidebar.tsx            # Main UI control panel
│   ├── BottomControlBar.tsx   # Animation playback controls
│   ├── MatrixInput.tsx        # Editable 3x3 grid
│   ├── MatrixPresets.tsx      # Preset buttons
│   ├── SVDConstructor.tsx     # Manual SVD component builder
│   ├── AnimationSlider.tsx    # Progress slider and hook
│   ├── SVDDisplay.tsx         # LaTeX SVD display
│   └── IntroModal.tsx         # Welcome overlay
├── utils/
│   ├── svd.ts                 # SVD computation, matrix ops, Slerp
│   ├── presets.ts             # Matrix preset definitions
│   └── cn.ts                  # Tailwind class merge utility
├── types.ts                   # TypeScript type definitions
├── App.tsx                    # Main application state
├── main.tsx                   # React entry point
└── index.css                  # Tailwind + custom styles
```

## 🎓 Understanding SVD

The Singular Value Decomposition breaks down any matrix A into three components:

**A = UΣVᵀ**

| Component | Meaning |
|-----------|---------|
| **V^T** | Initial rotation aligning data with principal axes |
| **Σ** | Scaling along each principal axis (σ₁ ≥ σ₂ ≥ σ₃) |
| **U** | Final rotation to the output space |

The singular values (σ₁, σ₂, σ₃) represent how much the transformation stretches space along each principal direction - they're the semi-axes of the ellipsoid that the unit sphere transforms into.

## 🌐 Deployment

### Vercel

The project includes `vercel.json` for SPA routing:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## 📄 License

MIT License

## 🙏 Acknowledgments

- [react-three-fiber](https://github.com/pmndrs/react-three-fiber) - React renderer for Three.js
- [drei](https://github.com/pmndrs/drei) - Useful helpers for react-three-fiber
- [ml-matrix](https://github.com/mljs/matrix) - Matrix operations and SVD
- [KaTeX](https://katex.org/) - Fast LaTeX rendering

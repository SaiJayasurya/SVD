# SVD 3D Visualizer

An interactive 3D web application to visualize Matrix Multiplication via Singular Value Decomposition (A = UΣVᵀ).

![SVD Visualizer](https://img.shields.io/badge/React-19-blue) ![Three.js](https://img.shields.io/badge/Three.js-0.182-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue) ![Vite](https://img.shields.io/badge/Vite-7.3-purple)

## 🎯 Features

### 3D Visualization

- **RGB-Mapped UV Sphere**: A sphere with position-based RGB coloring to track surface rotation through transformations
- **Icosphere Points**: Vertex points for clear deformation tracking
- **Ghost Trace Lines**: Trajectory paths showing how vectors journey through V^T → Σ → U phases
- **Dynamic Bounding Box**: Wireframe box that stretches in real-time with the scaling step
- **Transformed Axes**: Coordinate axes that move with the transformation

### Transformation Logic (4 States)

| State | Description |
|-------|-------------|
| 0 - Original | Identity space |
| 1 - V^T | First rotation |
| 2 - Σ | Scaling along principal axes |
| 3 - U | Final rotation (complete A = UΣV^T) |

### Interactive Controls

- **Animation Slider**: Scrub through transformation states with smooth Lerp interpolation
- **Playback Controls**: Play/pause animation with adjustable speed
- **Matrix Input**: Editable 3x3 grid with real-time SVD recalculation
- **Presets**: Pure Shear, Rotation, Rank 1/2 Projection, Combined, Random
- **SVD Constructor**: Build matrices by defining V rotation, singular values, and U rotation manually
- **Display Options**: Toggle visibility of sphere, points, trace lines, bounding box, axes

### Mathematical Display

- LaTeX-formatted decomposition: A = UΣV^T
- Highlighted singular values with geometric interpretation
- Rank and condition number indicators

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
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
│   ├── SVDScene.tsx         # Main 3D scene with all visual elements
│   ├── TransformedSphere.tsx # RGB-mapped sphere and point cloud
│   ├── TraceLine.tsx        # Vector trajectory visualization
│   ├── BoundingBox.tsx      # Dynamic wireframe box and axes
│   ├── Sidebar.tsx          # Main UI container
│   ├── MatrixInput.tsx      # Editable 3x3 matrix grid
│   ├── MatrixPresets.tsx    # Preset transformation buttons
│   ├── SVDConstructor.tsx   # Manual SVD component builder
│   ├── AnimationSlider.tsx  # Progress slider with playback
│   └── SVDDisplay.tsx       # LaTeX-formatted SVD display
├── utils/
│   ├── svd.ts               # SVD calculation and matrix operations
│   └── presets.ts           # Matrix preset definitions
├── types.ts                 # TypeScript type definitions
├── App.tsx                  # Main application component
├── main.tsx                 # React entry point
└── index.css                # Global styles with Tailwind
```

## 🌐 Deployment

### Vercel

The project includes `vercel.json` for SPA routing. Simply connect your repository to Vercel for automatic deployments.

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## 🎓 Understanding SVD

The Singular Value Decomposition breaks down any matrix A into three components:

**A = UΣVᵀ**

Where:

- **V^T** (right singular vectors): Initial rotation aligning data with principal axes
- **Σ** (singular values): Scaling along each principal axis  
- **U** (left singular vectors): Final rotation to the output space

The singular values (σ₁, σ₂, σ₃) represent how much the transformation stretches space along each principal direction. They correspond to the semi-axes of the ellipsoid that the unit sphere transforms into.

## 📄 License

MIT License

## 🙏 Acknowledgments

- [react-three-fiber](https://github.com/pmndrs/react-three-fiber) - React renderer for Three.js
- [drei](https://github.com/pmndrs/drei) - Useful helpers for react-three-fiber
- [ml-matrix](https://github.com/mljs/matrix) - Matrix operations and SVD
- [KaTeX](https://katex.org/) - Fast LaTeX rendering

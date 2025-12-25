# Utilities

This directory contains utility functions and helpers for the SVD Visualizer.

## Files

### `svd.ts`

Core mathematical operations for SVD computation and visualization.

**SVD Computation:**

- `computeSVD(matrix)` - Computes SVD decomposition (U, Σ, V) using ml-matrix library
- `computeEigen(matrix)` - Computes real eigenvalues/eigenvectors for a matrix

**Matrix Operations:**

- `multiplyMatrices(a, b)` - 3x3 matrix multiplication
- `multiplyMatrixVector(m, v)` - Matrix-vector multiplication
- `transposeMatrix(m)` - Matrix transpose
- `determinant3x3(m)` - 3x3 determinant calculation
- `createScalingMatrix(s)` - Creates diagonal matrix from singular values
- `createRotationMatrix(axis, angle)` - Creates rotation matrix from axis-angle

**Interpolation:**

- `lerp(a, b, t)` - Linear interpolation for scalars
- `lerpVector(a, b, t)` - Linear interpolation for vectors
- `slerp(qa, qb, t)` - Spherical linear interpolation for quaternions
- `slerpMatrix(a, b, t)` - Slerp between rotation matrices

**Quaternion Operations:**

- `matrixToQuaternion(m)` - Convert rotation matrix to quaternion
- `quaternionToMatrix(q)` - Convert quaternion to rotation matrix

**Animation:**

- `getTransformationAtProgress(svd, progress)` - Computes transformation matrix at a given animation progress (0-3)

**Formatting:**

- `formatNumber(n, decimals)` - Formats numbers for display
- `matrixToLatex(m, name)` - Converts matrix to LaTeX string
- `sigmaToLatex(s)` - Formats singular values as LaTeX diagonal matrix

**Three.js Integration:**

- `matrix3ToTHREE(m)` - Converts Matrix3x3 to Three.js Matrix4 array format

---

### `presets.ts`

Matrix preset definitions for demonstrating different SVD behaviors.

**Categories:**

- **Clean Geometrics** - Rotation, Uniform Scale, Mirror
- **Rank Deficient** - Pancake (rank 2), Spaghetti (rank 1), Black Hole (rank 0)
- **Gotchas** - 2D Shear, Permutation, The Needle (ill-conditioned)
- **Special Properties** - Symmetric Positive Definite, Skew Symmetric

**Exports:**

- `matrixPresets[]` - Array of preset definitions with names, descriptions, and auto-options
- `generateRandomMatrix()` - Generates random 3x3 matrix with values in [-2, 2]
- `generateRandomRotation()` - Generates random orthogonal rotation matrix

---

### `cn.ts`

Tailwind CSS class name utility using clsx and tailwind-merge.

```typescript
cn(...inputs: ClassValue[]): string
```

Combines and deduplicates Tailwind CSS classes, handling conflicting utilities correctly.

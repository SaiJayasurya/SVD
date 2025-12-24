/**
 * SVDConstructor - Build a matrix by defining SVD components manually
 */
import { useState, useEffect, useCallback } from 'react';
import type { Matrix3x3, Vector3 } from '../types';
import {
    createRotationMatrix,
    createScalingMatrix,
    multiplyMatrices,
    transposeMatrix,
} from '../utils/svd';

interface SVDConstructorProps {
    onMatrixChange: (matrix: Matrix3x3) => void;
}

export function SVDConstructor({ onMatrixChange }: SVDConstructorProps) {
    // Rotation angles (in degrees for UI)
    const [angleV, setAngleV] = useState(0);
    const [angleU, setAngleU] = useState(0);

    // Rotation axes (using Euler-like XYZ selection)
    const [axisVSelect, setAxisVSelect] = useState<'x' | 'y' | 'z'>('z');
    const [axisUSelect, setAxisUSelect] = useState<'x' | 'y' | 'z'>('z');

    // Singular values (scale factors)
    const [sigmaX, setSigmaX] = useState(1);
    const [sigmaY, setSigmaY] = useState(1);
    const [sigmaZ, setSigmaZ] = useState(1);

    const getAxisVector = useCallback((axis: 'x' | 'y' | 'z'): Vector3 => {
        switch (axis) {
            case 'x': return [1, 0, 0];
            case 'y': return [0, 1, 0];
            case 'z': return [0, 0, 1];
        }
    }, []);

    // Construct the matrix A = U * Σ * V^T
    useEffect(() => {
        const axisV = getAxisVector(axisVSelect);
        const axisU = getAxisVector(axisUSelect);

        const V = createRotationMatrix(axisV, (angleV * Math.PI) / 180);
        const Vt = transposeMatrix(V);
        const Sigma = createScalingMatrix([sigmaX, sigmaY, sigmaZ]);
        const U = createRotationMatrix(axisU, (angleU * Math.PI) / 180);

        // A = U * Σ * V^T
        const SigmaVt = multiplyMatrices(Sigma, Vt);
        const A = multiplyMatrices(U, SigmaVt);

        onMatrixChange(A);
    }, [angleV, angleU, axisVSelect, axisUSelect, sigmaX, sigmaY, sigmaZ, onMatrixChange, getAxisVector]);

    return (
        <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-300">
                SVD Constructor
            </label>

            <p className="text-xs text-slate-400">
                Build A = UΣV<sup>T</sup> by defining each component
            </p>

            {/* V Rotation */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">V Rotation (θ₁)</span>
                    <span className="text-xs font-mono text-indigo-400">{angleV}°</span>
                </div>
                <div className="flex gap-2">
                    <input
                        type="range"
                        min="-180"
                        max="180"
                        value={angleV}
                        onChange={(e) => setAngleV(Number(e.target.value))}
                        className="slider-track flex-1"
                    />
                    <select
                        value={axisVSelect}
                        onChange={(e) => setAxisVSelect(e.target.value as 'x' | 'y' | 'z')}
                        className="bg-slate-700 text-white text-xs rounded px-2 py-1 border border-slate-600"
                    >
                        <option value="x">X</option>
                        <option value="y">Y</option>
                        <option value="z">Z</option>
                    </select>
                </div>
            </div>

            {/* Singular Values (Σ) */}
            <div className="space-y-2">
                <span className="text-xs text-slate-400">Singular Values (σ₁, σ₂, σ₃)</span>

                <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                            <span className="text-red-400">σ₁</span>
                            <span className="font-mono">{sigmaX.toFixed(2)}</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="3"
                            step="0.1"
                            value={sigmaX}
                            onChange={(e) => setSigmaX(Number(e.target.value))}
                            className="slider-track w-full"
                        />
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                            <span className="text-green-400">σ₂</span>
                            <span className="font-mono">{sigmaY.toFixed(2)}</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="3"
                            step="0.1"
                            value={sigmaY}
                            onChange={(e) => setSigmaY(Number(e.target.value))}
                            className="slider-track w-full"
                        />
                    </div>

                    <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                            <span className="text-blue-400">σ₃</span>
                            <span className="font-mono">{sigmaZ.toFixed(2)}</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="3"
                            step="0.1"
                            value={sigmaZ}
                            onChange={(e) => setSigmaZ(Number(e.target.value))}
                            className="slider-track w-full"
                        />
                    </div>
                </div>
            </div>

            {/* U Rotation */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">U Rotation (θ₂)</span>
                    <span className="text-xs font-mono text-purple-400">{angleU}°</span>
                </div>
                <div className="flex gap-2">
                    <input
                        type="range"
                        min="-180"
                        max="180"
                        value={angleU}
                        onChange={(e) => setAngleU(Number(e.target.value))}
                        className="slider-track flex-1"
                    />
                    <select
                        value={axisUSelect}
                        onChange={(e) => setAxisUSelect(e.target.value as 'x' | 'y' | 'z')}
                        className="bg-slate-700 text-white text-xs rounded px-2 py-1 border border-slate-600"
                    >
                        <option value="x">X</option>
                        <option value="y">Y</option>
                        <option value="z">Z</option>
                    </select>
                </div>
            </div>
        </div>
    );
}

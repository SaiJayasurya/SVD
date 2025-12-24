/**
 * SVDDisplay - LaTeX formatted display of SVD decomposition
 */
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import type { SVDResult } from '../types';
import { formatNumber } from '../utils/svd';

interface SVDDisplayProps {
    svd: SVDResult;
    showExplanation?: boolean;
}

export function SVDDisplay({ svd, showExplanation = true }: SVDDisplayProps) {
    const { U, S, V } = svd;

    // Format matrix for LaTeX
    const formatMatrix = (m: number[][]): string => {
        const rows = m.map(row =>
            row.map(v => formatNumber(v)).join(' & ')
        ).join(' \\\\ ');
        return `\\begin{bmatrix} ${rows} \\end{bmatrix}`;
    };

    // Format diagonal matrix
    const formatDiagonal = (s: number[]): string => {
        return `\\begin{bmatrix} ${formatNumber(s[0])} & 0 & 0 \\\\ 0 & ${formatNumber(s[1])} & 0 \\\\ 0 & 0 & ${formatNumber(s[2])} \\end{bmatrix}`;
    };

    return (
        <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-300">
                SVD Decomposition
            </label>

            {/* Main equation */}
            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/50 overflow-x-auto">
                <BlockMath math="A = U \Sigma V^T" />
            </div>

            {/* Individual matrices */}
            <div className="space-y-3">
                {/* U Matrix */}
                <div className="p-3 bg-slate-800/30 rounded-lg">
                    <div className="flex items-start gap-3">
                        <span className="text-purple-400 font-medium text-sm min-w-[20px]">U</span>
                        <div className="text-sm overflow-x-auto">
                            <InlineMath math={`= ${formatMatrix(U)}`} />
                        </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 ml-7">
                        Left singular vectors (rotation)
                    </p>
                </div>

                {/* Σ Matrix */}
                <div className="p-3 bg-slate-800/30 rounded-lg">
                    <div className="flex items-start gap-3">
                        <span className="text-amber-400 font-medium text-sm min-w-[20px]">Σ</span>
                        <div className="text-sm overflow-x-auto">
                            <InlineMath math={`= ${formatDiagonal(S)}`} />
                        </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 ml-7">
                        Singular values (scaling)
                    </p>
                </div>

                {/* V^T Matrix */}
                <div className="p-3 bg-slate-800/30 rounded-lg">
                    <div className="flex items-start gap-3">
                        <span className="text-cyan-400 font-medium text-sm min-w-[20px]">V<sup className="text-[0.6em]">T</sup></span>
                        <div className="text-sm overflow-x-auto">
                            <InlineMath math={`= ${formatMatrix(svd.Vt)}`} />
                        </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 ml-7">
                        Right singular vectors transposed (rotation)
                    </p>
                </div>
            </div>

            {/* Singular values highlight */}
            {showExplanation && (
                <div className="p-4 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 rounded-lg border border-indigo-500/20">
                    <h4 className="text-sm font-medium text-indigo-300 mb-2">
                        Singular Values
                    </h4>
                    <div className="grid grid-cols-3 gap-2 mb-3">
                        <div className="text-center p-2 bg-slate-800/50 rounded">
                            <div className="text-lg font-mono text-red-400">
                                σ₁ = {formatNumber(S[0])}
                            </div>
                        </div>
                        <div className="text-center p-2 bg-slate-800/50 rounded">
                            <div className="text-lg font-mono text-green-400">
                                σ₂ = {formatNumber(S[1])}
                            </div>
                        </div>
                        <div className="text-center p-2 bg-slate-800/50 rounded">
                            <div className="text-lg font-mono text-blue-400">
                                σ₃ = {formatNumber(S[2])}
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-slate-400">
                        The singular values represent the scaling factors along the principal axes.
                        They correspond to the semi-axes lengths of the ellipsoid that the unit sphere
                        transforms into.
                    </p>
                    <div className="mt-2 text-xs text-slate-500">
                        <InlineMath math={`\\text{Matrix rank} \\approx ${S.filter(s => Math.abs(s) > 0.01).length}`} />
                        {' • '}
                        <InlineMath math={`\\text{Condition number} = \\frac{\\sigma_1}{\\sigma_3} \\approx ${S[2] > 0.01 ? formatNumber(S[0] / S[2]) : '\\infty'}`} />
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * Compact SVD info for header display
 */
interface SVDInfoBadgeProps {
    svd: SVDResult;
}

export function SVDInfoBadge({ svd }: SVDInfoBadgeProps) {
    const { S } = svd;
    const rank = S.filter(s => Math.abs(s) > 0.01).length;

    return (
        <div className="flex items-center gap-3 text-xs">
            <span className="px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Rank: {rank}
            </span>
            <span className="text-slate-400">
                σ: [{S.map(s => formatNumber(s)).join(', ')}]
            </span>
        </div>
    );
}

/**
 * SVDDisplay - LaTeX formatted display of SVD decomposition
 * Compact version for sidebar display
 */
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import type { SVDResult } from '../types';
import { formatNumber } from '../utils/svd';

interface SVDDisplayProps {
    svd: SVDResult;
    showExplanation?: boolean;
    compact?: boolean;
}

export function SVDDisplay({ svd, showExplanation = true, compact = false }: SVDDisplayProps) {
    const { U, S } = svd;

    // Format matrix for LaTeX with smaller font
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

    if (compact) {
        return (
            <div className="space-y-2">
                {/* Main equation */}
                <div className="p-2 bg-slate-800/50 rounded-lg border border-slate-700/50 text-center">
                    <InlineMath math="A = U \Sigma V^T" />
                </div>

                {/* Singular Values inline */}
                <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="text-red-400 font-mono">σ₁={formatNumber(S[0])}</span>
                    <span className="text-green-400 font-mono">σ₂={formatNumber(S[1])}</span>
                    <span className="text-blue-400 font-mono">σ₃={formatNumber(S[2])}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-300">
                SVD Decomposition
            </label>

            {/* Main equation */}
            <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 text-center">
                <BlockMath math="A = U \Sigma V^T" />
            </div>

            {/* Individual matrices - horizontal scroll prevented with smaller font */}
            <div className="space-y-2">
                {/* U Matrix */}
                <div className="p-2 bg-slate-800/30 rounded-lg">
                    <div className="flex items-center gap-2">
                        <span className="text-purple-400 font-medium text-xs min-w-[16px]">U</span>
                        <span className="text-slate-400 text-xs">=</span>
                        <div className="text-xs svd-matrix-container">
                            <InlineMath math={formatMatrix(U)} />
                        </div>
                    </div>
                </div>

                {/* Σ Matrix */}
                <div className="p-2 bg-slate-800/30 rounded-lg">
                    <div className="flex items-center gap-2">
                        <span className="text-amber-400 font-medium text-xs min-w-[16px]">Σ</span>
                        <span className="text-slate-400 text-xs">=</span>
                        <div className="text-xs svd-matrix-container">
                            <InlineMath math={formatDiagonal(S)} />
                        </div>
                    </div>
                </div>

                {/* V^T Matrix */}
                <div className="p-2 bg-slate-800/30 rounded-lg">
                    <div className="flex items-center gap-2">
                        <span className="text-cyan-400 font-medium text-xs min-w-[16px]">V<sup className="text-[0.5em]">T</sup></span>
                        <span className="text-slate-400 text-xs">=</span>
                        <div className="text-xs svd-matrix-container">
                            <InlineMath math={formatMatrix(svd.Vt)} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Singular values highlight */}
            {showExplanation && (
                <div className="p-3 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 rounded-lg border border-indigo-500/20">
                    <h4 className="text-xs font-medium text-indigo-300 mb-2">
                        Singular Values (Ellipsoid Semi-axes)
                    </h4>
                    <div className="grid grid-cols-3 gap-1 mb-2">
                        <div className="text-center p-1.5 bg-slate-800/50 rounded">
                            <div className="text-sm font-mono text-red-400">
                                σ₁ = {formatNumber(S[0])}
                            </div>
                        </div>
                        <div className="text-center p-1.5 bg-slate-800/50 rounded">
                            <div className="text-sm font-mono text-green-400">
                                σ₂ = {formatNumber(S[1])}
                            </div>
                        </div>
                        <div className="text-center p-1.5 bg-slate-800/50 rounded">
                            <div className="text-sm font-mono text-blue-400">
                                σ₃ = {formatNumber(S[2])}
                            </div>
                        </div>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span>Rank: {S.filter(s => Math.abs(s) > 0.01).length}</span>
                        <span className="text-slate-600">•</span>
                        <span>κ = {S[2] > 0.01 ? formatNumber(S[0] / S[2]) : '∞'}</span>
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
        <div className="flex items-center gap-2 text-xs">
            <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                r={rank}
            </span>
            <span className="text-slate-400 font-mono text-[10px]">
                [{S.map(s => formatNumber(s, 1)).join(',')}]
            </span>
        </div>
    );
}

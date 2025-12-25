/**
 * SVDDisplay - LaTeX formatted display of SVD decomposition
 */
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import type { SVDResult } from '../types';
import { formatNumber } from '../utils/svd';
import { cn } from '../utils/cn';

interface SVDDisplayProps {
    svd: SVDResult;
    showExplanation?: boolean;
    compact?: boolean;
}

export function SVDDisplay({ svd, showExplanation = true, compact = false }: SVDDisplayProps) {
    const { U, S } = svd;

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

    if (compact) {
        return (
            <div className="space-y-4">
                {/* Main equation */}
                <div className="p-3 bg-muted/40 rounded-xl border border-border/50 text-center shadow-sm">
                    <InlineMath math="A = U \Sigma V^T" />
                </div>

                {/* Singular Values - larger and more visible */}
                <div className="flex items-center justify-between px-3">
                    <span className="text-xs font-mono font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded">σ₁={formatNumber(S[0])}</span>
                    <span className="text-xs font-mono font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded">σ₂={formatNumber(S[1])}</span>
                    <span className="text-xs font-mono font-bold text-blue-400 bg-blue-400/10 px-2 py-1 rounded">σ₃={formatNumber(S[2])}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Main equation */}
            <div className="p-4 bg-muted/40 rounded-xl border border-border/50 text-center shadow-sm">
                <BlockMath math="A = U \Sigma V^T" />
            </div>

            {/* Individual matrices */}
            <div className="space-y-2">
                {/* U Matrix */}
                <div className="p-2 bg-card/50 rounded-lg border border-border/30">
                    <div className="flex items-center justify-center gap-1">
                        <span className="text-purple-400 font-bold font-serif text-base">U</span>
                        <span className="text-muted-foreground text-xs mx-1">=</span>
                        <div className="svd-matrix-container text-xs overflow-hidden">
                            <InlineMath math={formatMatrix(U)} />
                        </div>
                    </div>
                </div>

                {/* Σ Matrix */}
                <div className="p-2 bg-card/50 rounded-lg border border-border/30">
                    <div className="flex items-center justify-center gap-1">
                        <span className="text-amber-400 font-bold font-serif text-base">Σ</span>
                        <span className="text-muted-foreground text-xs mx-1">=</span>
                        <div className="svd-matrix-container text-xs overflow-hidden">
                            <InlineMath math={formatDiagonal(S)} />
                        </div>
                    </div>
                </div>

                {/* V^T Matrix */}
                <div className="p-2 bg-card/50 rounded-lg border border-border/30">
                    <div className="flex items-center justify-center gap-1">
                        <div className="text-cyan-400 font-bold font-serif text-base relative">
                            V<sup className="text-[0.6em] absolute -top-1 -right-2">T</sup>
                        </div>
                        <span className="text-muted-foreground text-xs mx-2">=</span>
                        <div className="svd-matrix-container text-xs overflow-hidden">
                            <InlineMath math={formatMatrix(svd.Vt)} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Singular values highlight */}
            {showExplanation && (
                <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary mb-3">
                        Singular Values
                    </h4>
                    <div className="grid grid-cols-3 gap-2 mb-3">
                        <div className="text-center p-2 bg-background/80 rounded-lg border border-border/50 shadow-sm">
                            <div className="text-sm font-mono font-bold text-red-500">
                                σ₁ = {formatNumber(S[0])}
                            </div>
                        </div>
                        <div className="text-center p-2 bg-background/80 rounded-lg border border-border/50 shadow-sm">
                            <div className="text-sm font-mono font-bold text-green-500">
                                σ₂ = {formatNumber(S[1])}
                            </div>
                        </div>
                        <div className="text-center p-2 bg-background/80 rounded-lg border border-border/50 shadow-sm">
                            <div className="text-sm font-mono font-bold text-blue-500">
                                σ₃ = {formatNumber(S[2])}
                            </div>
                        </div>
                    </div>
                    <div className="text-xs font-medium text-muted-foreground flex items-center justify-center gap-3">
                        <span className="bg-muted px-2 py-0.5 rounded">Rank: {S.filter(s => Math.abs(s) > 0.01).length}</span>
                        <span className="text-border">•</span>
                        <span className="bg-muted px-2 py-0.5 rounded">κ = {S[2] > 0.01 ? formatNumber(S[0] / S[2]) : '∞'}</span>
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
            <span className="px-2 py-1 rounded-md bg-primary/10 text-primary border border-primary/20 font-bold">
                r={rank}
            </span>
            <span className="text-muted-foreground font-mono bg-muted/30 px-2 py-1 rounded-md border border-border/30">
                [{S.map(s => formatNumber(s, 1)).join(',')}]
            </span>
        </div>
    );
}

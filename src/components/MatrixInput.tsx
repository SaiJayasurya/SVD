/**
 * MatrixInput - Editable 3x3 matrix grid with proper bracket styling
 */
import { useCallback } from 'react';
import type { Matrix3x3 } from '../types';

interface MatrixInputProps {
    matrix: Matrix3x3;
    onChange: (matrix: Matrix3x3) => void;
    disabled?: boolean;
    label?: string;
}

export function MatrixInput({
    matrix,
    onChange,
    disabled = false,
    label = 'Matrix A',
}: MatrixInputProps) {
    const handleCellChange = useCallback((row: number, col: number, value: string) => {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) return;

        const newMatrix: Matrix3x3 = [
            [...matrix[0]] as [number, number, number],
            [...matrix[1]] as [number, number, number],
            [...matrix[2]] as [number, number, number],
        ];
        newMatrix[row][col] = numValue;
        onChange(newMatrix);
    }, [matrix, onChange]);

    return (
        <div className="space-y-2">
            {label && (
                <label className="block text-sm font-medium text-slate-300">
                    {label}
                </label>
            )}
            <div className="inline-flex items-stretch">
                {/* Left bracket - SVG for proper scaling */}
                <div className="flex items-center mr-1">
                    <svg viewBox="0 0 10 60" className="h-[7.5rem] w-3 text-slate-400">
                        <path
                            d="M8 2 Q2 2 2 8 L2 52 Q2 58 8 58"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>

                {/* Matrix grid */}
                <div className="grid grid-cols-3 gap-1">
                    {matrix.map((row, i) =>
                        row.map((value, j) => (
                            <input
                                key={`${i}-${j}`}
                                type="number"
                                step="0.1"
                                value={value.toFixed(2)}
                                onChange={(e) => handleCellChange(i, j, e.target.value)}
                                disabled={disabled}
                                className="matrix-cell"
                            />
                        ))
                    )}
                </div>

                {/* Right bracket - SVG for proper scaling */}
                <div className="flex items-center ml-1">
                    <svg viewBox="0 0 10 60" className="h-[7.5rem] w-3 text-slate-400">
                        <path
                            d="M2 2 Q8 2 8 8 L8 52 Q8 58 2 58"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
}

/**
 * ReadOnlyMatrix - Display-only matrix with proper brackets
 */
interface ReadOnlyMatrixProps {
    matrix: Matrix3x3;
    label?: string;
    compact?: boolean;
}

export function ReadOnlyMatrix({
    matrix,
    label,
    compact = false,
}: ReadOnlyMatrixProps) {
    const cellClass = compact
        ? 'w-10 h-7 text-xs'
        : 'w-12 h-8 text-sm';

    const bracketHeight = compact ? 'h-[5.5rem]' : 'h-[6.5rem]';

    return (
        <div className="space-y-1">
            {label && (
                <label className="block text-xs font-medium text-slate-400">
                    {label}
                </label>
            )}
            <div className="inline-flex items-stretch">
                <div className="flex items-center mr-0.5">
                    <svg viewBox="0 0 10 60" className={`${bracketHeight} w-2 text-slate-500`}>
                        <path
                            d="M8 2 Q2 2 2 8 L2 52 Q2 58 8 58"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>
                <div className="grid grid-cols-3 gap-0.5">
                    {matrix.map((row, i) =>
                        row.map((value, j) => (
                            <div
                                key={`${i}-${j}`}
                                className={`${cellClass} flex items-center justify-center font-mono text-slate-300 bg-slate-800/50 rounded`}
                            >
                                {value.toFixed(2)}
                            </div>
                        ))
                    )}
                </div>
                <div className="flex items-center ml-0.5">
                    <svg viewBox="0 0 10 60" className={`${bracketHeight} w-2 text-slate-500`}>
                        <path
                            d="M2 2 Q8 2 8 8 L8 52 Q8 58 2 58"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
}

/**
 * MatrixInput - Editable 3x3 matrix grid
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
        <div className="space-y-3">
            {label && (
                <label className="block text-sm font-medium text-slate-300">
                    {label}
                </label>
            )}
            <div className="inline-flex items-center gap-1">
                {/* Left bracket */}
                <div className="text-3xl text-slate-400 font-light select-none">[</div>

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

                {/* Right bracket */}
                <div className="text-3xl text-slate-400 font-light select-none">]</div>
            </div>
        </div>
    );
}

/**
 * ReadOnlyMatrix - Display-only matrix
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
        ? 'w-12 h-8 text-xs'
        : 'w-14 h-9 text-sm';

    return (
        <div className="space-y-2">
            {label && (
                <label className="block text-xs font-medium text-slate-400">
                    {label}
                </label>
            )}
            <div className="inline-flex items-center gap-1">
                <div className="text-2xl text-slate-500 font-light select-none">[</div>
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
                <div className="text-2xl text-slate-500 font-light select-none">]</div>
            </div>
        </div>
    );
}

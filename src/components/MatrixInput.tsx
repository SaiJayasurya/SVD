/**
 * MatrixInput - Editable 3x3 matrix grid with proper bracket styling
 * 
 * UX IMPROVEMENT:
 * Uses local string state per cell to allow typing negative signs and decimals
 * without aggressive parsing blocking the input.
 */
import { useState, useCallback, useEffect } from 'react';
import type { Matrix3x3 } from '../types';
import { cn } from '../utils/cn';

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
    return (
        <div className="space-y-3">
            {label && (
                <label className="block text-sm font-bold text-muted-foreground uppercase tracking-widest pl-1">
                    {label}
                </label>
            )}
            <div className="inline-flex items-center justify-center p-2 relative">
                {/* Left bracket */}
                <div className="flex items-center absolute left-0 top-0 bottom-0 h-full">
                    <svg viewBox="0 0 16 100" className="h-full w-4 text-primary" preserveAspectRatio="none">
                        <path
                            d="M12 2 L4 2 L4 98 L12 98"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="square"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                </div>

                {/* Matrix grid */}
                <div className="grid grid-cols-3 gap-x-4 gap-y-2 mx-5 my-1">
                    {matrix.map((row, i) =>
                        row.map((value, j) => (
                            <MatrixCell
                                key={`${i}-${j}`}
                                value={value}
                                onChange={(numValue) => {
                                    const newMatrix: Matrix3x3 = [
                                        [...matrix[0]] as [number, number, number],
                                        [...matrix[1]] as [number, number, number],
                                        [...matrix[2]] as [number, number, number],
                                    ];
                                    newMatrix[i][j] = numValue;
                                    onChange(newMatrix);
                                }}
                                disabled={disabled}
                            />
                        ))
                    )}
                </div>

                {/* Right bracket */}
                <div className="flex items-center absolute right-0 top-0 bottom-0 h-full">
                    <svg viewBox="0 0 16 100" className="h-full w-4 text-primary" preserveAspectRatio="none">
                        <path
                            d="M4 2 L12 2 L12 98 L4 98"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="square"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
}

interface MatrixCellProps {
    value: number;
    onChange: (value: number) => void;
    disabled: boolean;
}

/**
 * Individual cell with local string state for better entry UX
 */
function MatrixCell({ value, onChange, disabled }: MatrixCellProps) {
    const [localValue, setLocalValue] = useState(value.toString());
    const [isFocused, setIsFocused] = useState(false);

    // Update local value when prop changes (e.g. from preset)
    useEffect(() => {
        // Only update if the parsed local value is different from the prop
        // This avoids cursor jumps while typing
        if (parseFloat(localValue) !== value) {
            setLocalValue(value.toFixed(2));
        }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setLocalValue(val);

        const parsed = parseFloat(val);
        if (!isNaN(parsed) && val !== '' && val !== '-' && val !== '.') {
            onChange(parsed);
        }
    };

    const handleBlur = () => {
        setIsFocused(false);
        const parsed = parseFloat(localValue);
        if (isNaN(parsed)) {
            setLocalValue(value.toFixed(2));
        } else {
            setLocalValue(parsed.toFixed(2));
        }
    };

    return (
        <input
            type="text"
            inputMode="decimal"
            value={localValue}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            disabled={disabled}
            className={cn(
                "w-16 h-10 text-center font-mono text-sm rounded-lg transition-all duration-200 outline-none",
                "bg-input/40 border border-input",
                "focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary/50",
                "hover:bg-input/60",
                "text-foreground",
                disabled && "opacity-50 cursor-not-allowed"
            )}
        />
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
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    {label}
                </label>
            )}
            <div className="inline-flex items-center justify-center p-1 relative">
                {/* Left bracket */}
                <div className="flex items-center absolute left-0 top-0 bottom-0 h-full">
                    <svg viewBox="0 0 16 100" className="h-full w-4 text-primary" preserveAspectRatio="none">
                        <path
                            d="M12 2 L4 2 L4 98 L12 98"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="square"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                </div>

                {/* Matrix grid */}
                <div className="grid grid-cols-3 gap-x-3 gap-y-1 mx-3 my-1">
                    {matrix.map((row, i) =>
                        row.map((value, j) => (
                            <div
                                key={`${i}-${j}`}
                                className={cn(
                                    cellClass,
                                    "flex items-center justify-center font-mono rounded",
                                    "text-foreground/90"
                                )}
                            >
                                {value.toFixed(2)}
                            </div>
                        ))
                    )}
                </div>

                {/* Right bracket */}
                <div className="flex items-center absolute right-0 top-0 bottom-0 h-full">
                    <svg viewBox="0 0 16 100" className="h-full w-4 text-primary" preserveAspectRatio="none">
                        <path
                            d="M4 2 L12 2 L12 98 L4 98"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="square"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
}

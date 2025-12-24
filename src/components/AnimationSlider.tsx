/**
 * AnimationSlider - Slider to scrub through transformation states
 */
import { useState, useEffect, useCallback } from 'react';

interface AnimationSliderProps {
    progress: number;
    onChange: (progress: number) => void;
    isPlaying: boolean;
    onPlayPause: () => void;
    onReset: () => void;
    speed: number;
    onSpeedChange: (speed: number) => void;
}

const STAGE_LABELS = [
    { value: 0, label: 'I', fullLabel: 'Original', description: 'Identity', next: 'Vᵀ Rotation' },
    { value: 1, label: 'Vᵀ', fullLabel: 'V^T', description: 'First Rotation', next: 'Σ Scaling' },
    { value: 2, label: 'Σ', fullLabel: 'Σ', description: 'Scaling', next: 'U Rotation' },
    { value: 3, label: 'U', fullLabel: 'U', description: 'Final Rotation', next: 'Complete' },
];

function getProgressDescription(progress: number): string {
    if (progress < 1) {
        return progress === 0 ? 'Identity' : `Vᵀ Rotation (${Math.round(progress * 100)}%)`;
    } else if (progress < 2) {
        if (progress === 1) return 'After Vᵀ';
        // Axis-by-axis scaling: σ₁ (1.0-1.33), σ₂ (1.33-1.67), σ₃ (1.67-2.0)
        const t = progress - 1;
        if (t <= 1 / 3) {
            const pct = Math.round(t * 3 * 100);
            return `Scaling σ₁ (${pct}%)`;
        } else if (t <= 2 / 3) {
            const pct = Math.round((t - 1 / 3) * 3 * 100);
            return `Scaling σ₂ (${pct}%)`;
        } else {
            const pct = Math.round((t - 2 / 3) * 3 * 100);
            return `Scaling σ₃ (${pct}%)`;
        }
    } else if (progress < 3) {
        return progress === 2 ? 'After Σ' : `U Rotation (${Math.round((progress - 2) * 100)}%)`;
    }
    return 'Complete (A = UΣVᵀ)';
}

export function AnimationSlider({
    progress,
    onChange,
    isPlaying,
    onPlayPause,
    onReset,
    speed,
    onSpeedChange,
}: AnimationSliderProps) {
    // Get which stage button should be highlighted (the target/completed stage)
    const highlightedStage = progress >= 3 ? 3 : progress >= 2 ? 2 : progress >= 1 ? 1 : 0;

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">
                    Progress
                </label>
                <span className="text-xs font-mono text-indigo-400">
                    {progress.toFixed(2)}/3
                </span>
            </div>

            {/* Stage description - shows what's currently happening */}
            <div className="text-center text-xs text-slate-400 bg-slate-800/30 rounded-md py-1.5">
                {getProgressDescription(progress)}
            </div>

            {/* Stage markers + slider */}
            <div className="relative">
                <div className="flex justify-between mb-2">
                    {STAGE_LABELS.map((stage) => (
                        <button
                            key={stage.value}
                            onClick={() => onChange(stage.value)}
                            title={`${stage.fullLabel}: ${stage.description}`}
                            className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${highlightedStage === stage.value
                                ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/50'
                                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'
                                }`}
                        >
                            {stage.label}
                        </button>
                    ))}
                </div>

                <input
                    type="range"
                    min="0"
                    max="3"
                    step="0.01"
                    value={progress}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="slider-track w-full"
                />
            </div>

            {/* Playback controls */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {/* Play/Pause button */}
                    <button
                        onClick={onPlayPause}
                        className={`p-2 rounded-lg transition-all ${isPlaying
                            ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
                            : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                            }`}
                        title={isPlaying ? 'Pause' : 'Play'}
                    >
                        {isPlaying ? (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <rect x="5" y="4" width="4" height="12" rx="1" />
                                <rect x="11" y="4" width="4" height="12" rx="1" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M6.5 4.5 L15.5 10 L6.5 15.5 Z" />
                            </svg>
                        )}
                    </button>

                    {/* Reset button - simpler icon */}
                    <button
                        onClick={onReset}
                        className="p-2 rounded-lg bg-slate-700/50 text-slate-400 hover:text-slate-200 hover:bg-slate-600/50 transition-all"
                        title="Reset to start"
                    >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M4 4a1 1 0 011 1v3.586l2.293-2.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L3 8.586V5a1 1 0 011-1z" transform="translate(10, 0) scale(-1, 1) translate(-10, 0) rotate(-45, 10, 10)" />
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>

                {/* Speed control */}
                <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400">Speed:</span>
                    {[0.5, 1, 2].map((s) => (
                        <button
                            key={s}
                            onClick={() => onSpeedChange(s)}
                            className={`px-2 py-1 text-xs rounded-md font-medium transition-all ${speed === s
                                ? 'bg-indigo-500/30 text-indigo-300'
                                : 'bg-slate-700/30 text-slate-500 hover:text-slate-300'
                                }`}
                        >
                            {s}x
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

/**
 * Hook for animation playback
 */
export function useAnimation(initialProgress: number = 0) {
    const [progress, setProgress] = useState(initialProgress);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);

    useEffect(() => {
        if (!isPlaying) return;

        const startTime = Date.now();
        const startProgress = progress;

        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            const newProgress = startProgress + elapsed * speed * 0.5;

            if (newProgress >= 3) {
                setProgress(3);
                setIsPlaying(false);
                return;
            }

            setProgress(newProgress);
        };

        const intervalId = setInterval(animate, 16);
        return () => clearInterval(intervalId);
    }, [isPlaying, speed, progress]);

    const handlePlayPause = useCallback(() => {
        if (progress >= 3) {
            setProgress(0);
        }
        setIsPlaying(!isPlaying);
    }, [isPlaying, progress]);

    const handleReset = useCallback(() => {
        setProgress(0);
        setIsPlaying(false);
    }, []);

    return {
        progress,
        setProgress,
        isPlaying,
        setIsPlaying,
        speed,
        setSpeed,
        handlePlayPause,
        handleReset,
    };
}

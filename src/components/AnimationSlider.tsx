/**
 * AnimationSlider - Compact slider to scrub through transformation states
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
    { value: 0, label: 'I', fullLabel: 'Original', description: 'Identity' },
    { value: 1, label: 'Vᵀ', fullLabel: 'V^T', description: 'First Rotation' },
    { value: 2, label: 'Σ', fullLabel: 'Σ', description: 'Scaling' },
    { value: 3, label: 'U', fullLabel: 'U', description: 'Final Rotation' },
];

export function AnimationSlider({
    progress,
    onChange,
    isPlaying,
    onPlayPause,
    onReset,
    speed,
    onSpeedChange,
}: AnimationSliderProps) {
    const currentStage = Math.floor(Math.min(progress, 2.99));
    const currentLabel = STAGE_LABELS[currentStage];

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-400">
                    Progress
                </label>
                <span className="text-[10px] font-mono text-indigo-400">
                    {progress.toFixed(2)}/3 • {currentLabel?.description}
                </span>
            </div>

            {/* Stage markers + slider */}
            <div className="relative">
                <div className="flex justify-between mb-1">
                    {STAGE_LABELS.map((stage) => (
                        <button
                            key={stage.value}
                            onClick={() => onChange(stage.value)}
                            title={`${stage.fullLabel}: ${stage.description}`}
                            className={`text-[10px] px-1.5 py-0.5 rounded transition-all ${currentStage === stage.value
                                    ? 'bg-indigo-500/30 text-indigo-300'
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

            {/* Playback controls - compact */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                    <button
                        onClick={onPlayPause}
                        className={`p-1.5 rounded-lg transition-all ${isPlaying
                                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                            }`}
                        title={isPlaying ? 'Pause' : 'Play'}
                    >
                        {isPlaying ? (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <rect x="5" y="4" width="4" height="12" rx="1" />
                                <rect x="11" y="4" width="4" height="12" rx="1" />
                            </svg>
                        ) : (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M6.5 4.5 L15.5 10 L6.5 15.5 Z" />
                            </svg>
                        )}
                    </button>

                    <button
                        onClick={onReset}
                        className="p-1.5 rounded-lg bg-slate-700/50 text-slate-400 hover:text-slate-200 hover:bg-slate-600/50 transition-all"
                        title="Reset"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 109-9M3 12V3m0 9h9" />
                        </svg>
                    </button>
                </div>

                {/* Speed control - compact */}
                <div className="flex items-center gap-1">
                    {[0.5, 1, 2].map((s) => (
                        <button
                            key={s}
                            onClick={() => onSpeedChange(s)}
                            className={`px-1.5 py-0.5 text-[10px] rounded transition-all ${speed === s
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

    // Animation loop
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

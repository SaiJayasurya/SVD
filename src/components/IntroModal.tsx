/**
 * IntroModal - Welcome modal explaining SVD and the application
 */
import { useState, useEffect } from 'react';

interface IntroModalProps {
    onClose: () => void;
}

export function IntroModal({ onClose }: IntroModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="max-w-lg mx-4 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
                    <h2 className="text-xl font-bold text-white">
                        Welcome to SVD Visualizer
                    </h2>
                    <p className="text-indigo-200 text-sm mt-1">
                        Interactive 3D Matrix Decomposition
                    </p>
                </div>

                {/* Content */}
                <div className="px-6 py-5 space-y-4">
                    <div>
                        <h3 className="text-lg font-semibold text-white mb-2">
                            What is SVD?
                        </h3>
                        <p className="text-slate-300 text-sm leading-relaxed">
                            <strong>Singular Value Decomposition</strong> breaks any matrix <em>A</em> into
                            three simpler matrices:
                        </p>
                        <div className="my-3 p-3 bg-slate-800/70 rounded-lg text-center">
                            <span className="text-xl font-mono text-indigo-300">A = UΣV<sup>T</sup></span>
                        </div>
                        <ul className="text-sm text-slate-400 space-y-1.5 ml-4">
                            <li><span className="text-cyan-400 font-medium">V<sup>T</sup></span> — First rotation (aligns with principal axes)</li>
                            <li><span className="text-amber-400 font-medium">Σ</span> — Scaling (stretches along each axis)</li>
                            <li><span className="text-purple-400 font-medium">U</span> — Second rotation (final orientation)</li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-white mb-2">
                            How to Use
                        </h3>
                        <ul className="text-sm text-slate-400 space-y-1 ml-4 list-disc">
                            <li>Enter a 3×3 matrix or choose a preset</li>
                            <li>Use the slider to animate through each transformation step</li>
                            <li>Watch how a unit sphere transforms into an ellipsoid</li>
                            <li>Drag to rotate the 3D view, scroll to zoom</li>
                        </ul>
                    </div>

                    <div className="pt-2">
                        <h4 className="text-sm font-medium text-slate-400 mb-2">Learn More</h4>
                        <div className="flex flex-wrap gap-2">
                            <a
                                href="https://en.wikipedia.org/wiki/Singular_value_decomposition"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs px-3 py-1.5 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors"
                            >
                                📖 Wikipedia
                            </a>
                            <a
                                href="https://www.youtube.com/watch?v=vSczTbgc8Rc"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs px-3 py-1.5 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors"
                            >
                                🎥 3Blue1Brown
                            </a>
                            <a
                                href="https://gregorygundersen.com/blog/2018/12/10/svd/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs px-3 py-1.5 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 transition-colors"
                            >
                                📝 Visual Guide
                            </a>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-slate-800/50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-5 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium hover:from-indigo-600 hover:to-purple-600 transition-all"
                    >
                        Get Started
                    </button>
                </div>
            </div>
        </div>
    );
}

/**
 * Hook to show intro modal on first visit
 */
export function useIntroModal() {
    const [showIntro, setShowIntro] = useState(false);

    useEffect(() => {
        const hasSeenIntro = localStorage.getItem('svd-intro-seen');
        if (!hasSeenIntro) {
            setShowIntro(true);
        }
    }, []);

    const closeIntro = () => {
        setShowIntro(false);
        localStorage.setItem('svd-intro-seen', 'true');
    };

    const openIntro = () => {
        setShowIntro(true);
    };

    return { showIntro, closeIntro, openIntro };
}

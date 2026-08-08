'use client';
import type { LoadingLog } from '../hooks/useAFrameLoader';

interface VRLoadingScreenProps {
    logs: LoadingLog[];
    backgroundImage?: string;
}

export default function VRLoadingScreen({ logs, backgroundImage }: VRLoadingScreenProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-end font-sans overflow-hidden bg-black text-white pr-12 md:pr-24">
            {backgroundImage && (
                <div
                    className="absolute inset-0 z-0 bg-contain bg-center bg-no-repeat opacity-100 pointer-events-none"
                    style={{ backgroundImage: `url(${backgroundImage})` }}
                />
            )}

            <div className="relative z-20 flex flex-col items-end justify-center space-y-5 max-w-lg w-full">
                {logs.map((log) => {
                    const isLoading = log.status === 'loading';
                    const isDone = log.status === 'done';

                    if (isDone) {
                        return (
                            <div
                                key={log.id}
                                className="flex items-center justify-end space-x-4 transition-all duration-500 ease-in-out -translate-y-8 opacity-0 h-0 overflow-hidden pointer-events-none"
                            >
                                <span className="text-sm text-zinc-300">{log.text}</span>
                                <div className="w-6 h-6 shrink-0" />
                            </div>
                        );
                    }

                    return (
                        <div
                            key={log.id}
                            className={`flex items-center justify-end space-x-4 transition-all duration-500 ease-in-out transform ${isLoading
                                ? 'translate-x-0 opacity-100 scale-105'
                                : '-translate-x-6 opacity-40 scale-95'
                                }`}
                        >
                            <span
                                className={`tracking-wide text-right transition-all duration-500 ${isLoading
                                    ? 'text-xl md:text-2xl text-white font-semibold drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]'
                                    : 'text-sm md:text-base text-zinc-200 font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]'
                                    }`}
                            >
                                {log.text}
                            </span>

                            <div className="w-6 h-6 flex items-center justify-center shrink-0">
                                {isLoading ? (
                                    <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin drop-shadow" />
                                ) : (
                                    <div className="w-4 h-4 rounded-full border-2 border-white/40" />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
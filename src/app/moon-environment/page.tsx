'use client';

import dynamic from 'next/dynamic';

const MoonScene = dynamic(() => import('@/features/moon/components/MoonScene'), {
    ssr: false,
    loading: () => (
        <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 font-mono text-sm text-white">
            Initializing WebXR Moon Environment...
        </div>
    ),
});

export default function MoonEnvironmentPage() {
    return (
        <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-black">
            <MoonScene />
        </main>
    );
}

'use client';

import dynamic from 'next/dynamic';

const MarsScene = dynamic(() => import('@/features/mars/components/MarsScene'), {
    ssr: false,
    loading: () => (
        <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-white font-mono text-sm">
            Initializing WebXR Mars Environment...
        </div>
    ),
});

export default function MarsEnvironmentPage() {
    return (
        <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-black">
            <MarsScene />
        </main>
    );
}
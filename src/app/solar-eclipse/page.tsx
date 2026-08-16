'use client';

import dynamic from 'next/dynamic';

const SolarEclipseScene = dynamic(
    () => import('@/features/solar-eclipse/components/SolarEclipseScene'),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 font-mono text-sm text-white">
                Initializing Solar Eclipse Environment...
            </div>
        ),
    }
);

export default function SolarEclipsePage() {
    return (
        <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-black">
            <SolarEclipseScene />
        </main>
    );
}

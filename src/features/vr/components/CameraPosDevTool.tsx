'use client';

import { useEffect, useState } from 'react';

export default function CameraPosDevTool() {
    const [transform, setTransform] = useState({
        position: '0.00 0.00 0.00',
        rotation: '0.0 0.0 0.0',
    });
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const handleTransformUpdate = (e: any) => {
            if (e.detail) {
                setTransform({
                    position: e.detail.position,
                    rotation: e.detail.rotation,
                });
            }
        };

        window.addEventListener('camera-transform-update', handleTransformUpdate);
        return () => window.removeEventListener('camera-transform-update', handleTransformUpdate);
    }, []);

    const copyToClipboard = () => {
        const codeSnippet = `position="${transform.position}" rotation="${transform.rotation}"`;
        navigator.clipboard.writeText(codeSnippet);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <>
            <div className="fixed top-4 left-4 z-50 bg-black/80 backdrop-blur-md border border-zinc-700 rounded-lg p-3 text-xs font-mono text-green-400 shadow-xl max-w-xs">
                <div className="flex items-center justify-between mb-2 pb-1 border-b border-zinc-800 text-zinc-300 font-bold">
                    <span>DEV: Camera Transform</span>
                    <button
                        onClick={copyToClipboard}
                        className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded transition text-[10px]"
                    >
                        {copied ? 'Copied!' : 'Copy Attr'}
                    </button>
                </div>
                <div><span className="text-zinc-500">POS:</span> {transform.position}</div>
                <div><span className="text-zinc-500">ROT:</span> {transform.rotation}</div>
            </div>

            <a-entity position="0 -0.4 -1" key="vr-hud">
                <a-text
                    value={`POS: ${transform.position}\nROT: ${transform.rotation}`}
                    align="center"
                    color="#00FF00"
                    width="1.2"
                    baseline="top"
                ></a-text>
            </a-entity>
        </>
    );
}
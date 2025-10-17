import React, { useCallback, useEffect, useRef, useState } from 'react';
import { canvasToBlob, createFileFromBlob } from '../utils/fileUtils';

interface LiveTabRecognizerProps {
    onFrame: (file: File) => Promise<boolean | void> | boolean | void;
    disabled?: boolean;
    intervalMs?: number; // throttle between frames
    onStart?: () => void;
}

export const LiveTabRecognizer: React.FC<LiveTabRecognizerProps> = ({ onFrame, disabled, intervalMs = 2500, onStart }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const rafRef = useRef<number | null>(null);
    const lastShotAtRef = useRef<number>(0);
    const busyRef = useRef<boolean>(false);

    const [running, setRunning] = useState(false);

    const stop = useCallback(() => {
        setRunning(false);
        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
    }, []);

    const start = useCallback(async () => {
        if (disabled || running) return;
        try {
            const mediaStream = await (navigator.mediaDevices as any).getDisplayMedia({
                video: { displaySurface: 'browser' },
                audio: false
            });
            streamRef.current = mediaStream;
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                await videoRef.current.play();
                lastShotAtRef.current = 0;
                busyRef.current = false;
                setRunning(true);
                if (onStart) onStart();
            }
        } catch (err) {
            console.error('Failed to start tab capture', err);
            alert('Không thể bắt đầu nhận diện trực tiếp. Vui lòng kiểm tra quyền truy cập màn hình.');
        }
    }, [disabled, running, onStart]);

    const tick = useCallback(async () => {
        if (!running || !videoRef.current || !canvasRef.current) return;
        const now = performance.now();
        const elapsed = now - lastShotAtRef.current;
        if (!busyRef.current && elapsed >= intervalMs) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (ctx && video.videoWidth && video.videoHeight) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                try {
                    busyRef.current = true;
                    lastShotAtRef.current = now;
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const blob = await canvasToBlob(canvas, 'image/png');
                    const file = createFileFromBlob(blob, 'live-tab.png');
                    const shouldContinue = await onFrame(file);
                    if (shouldContinue === false) {
                        stop();
                        return;
                    }
                } catch (err) {
                    console.error('Live frame processing failed', err);
                } finally {
                    busyRef.current = false;
                }
            }
        }
        rafRef.current = requestAnimationFrame(tick);
    }, [intervalMs, onFrame, running, stop]);

    useEffect(() => {
        if (running) {
            rafRef.current = requestAnimationFrame(tick);
        }
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [running, tick]);

    useEffect(() => {
        return () => {
            stop();
        };
    }, [stop]);

    return (
        <div className="w-full">
            <div className="flex items-center gap-2">
                <button
                    onClick={start}
                    disabled={disabled || running}
                    className="flex-1 bg-emerald-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-emerald-700 disabled:bg-gray-400 transition-colors duration-200"
                >
                    Bắt đầu nhận diện trực tiếp (Tab)
                </button>
                <button
                    onClick={stop}
                    disabled={!running}
                    className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 disabled:bg-gray-400 transition-colors duration-200"
                >
                    Dừng
                </button>
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Chọn tab Chrome có ảnh chiếc xe. Ứng dụng sẽ chụp khung hình mỗi 2.5s và nhận diện.
            </p>
            {running && (
                <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                    ✅ Đang nhận diện trực tiếp... (Mỗi 2.5s)
                </div>
            )}
            {/* Hidden media elements */}
            <video ref={videoRef} className="hidden" muted playsInline />
            <canvas ref={canvasRef} className="hidden" />
        </div>
    );
};



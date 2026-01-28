import React, { useState, useRef, useEffect } from "react";
import { MoveHorizontal } from "lucide-react";

export default function ComparisonSlider({ beforeImage, afterImage }) {
    const [sliderPosition, setSliderPosition] = useState(50);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef(null);

    const handleMove = (clientX) => {
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
            const percent = Math.max(0, Math.min((x / rect.width) * 100, 100));
            setSliderPosition(percent);
        }
    };

    const handlePointerDown = () => setIsDragging(true);
    const handlePointerUp = () => setIsDragging(false);
    const handlePointerMove = (e) => {
        if (isDragging) {
            handleMove(e.clientX || e.touches[0].clientX);
        }
    };

    useEffect(() => {
        document.addEventListener("mouseup", handlePointerUp);
        document.addEventListener("touchend", handlePointerUp);
        document.addEventListener("mousemove", handlePointerMove);
        document.addEventListener("touchmove", handlePointerMove);

        return () => {
            document.removeEventListener("mouseup", handlePointerUp);
            document.removeEventListener("touchend", handlePointerUp);
            document.removeEventListener("mousemove", handlePointerMove);
            document.removeEventListener("touchmove", handlePointerMove);
        };
    }, [isDragging]);

    return (
        <div className="w-full relative select-none group">
            <div
                ref={containerRef}
                className="relative w-full overflow-hidden rounded-xl shadow-2xl aspect-video bg-gray-900 border border-gray-700"
                onMouseDown={(e) => handleMove(e.clientX)}
                onTouchStart={(e) => handleMove(e.touches[0].clientX)}
            >
                {/* Background Image (Right side - After) */}
                <img
                    src={afterImage}
                    alt="After"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />

                {/* Foreground Image (Left side - Before) - Clipped */}
                <div
                    className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
                    style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                >
                    <img
                        src={beforeImage}
                        alt="Before"
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                </div>

                {/* Slider Handle */}
                <div
                    className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-10 shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                    style={{ left: `${sliderPosition}%` }}
                    onMouseDown={handlePointerDown}
                    onTouchStart={handlePointerDown}
                >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center transform transition-transform hover:scale-110 active:scale-95">
                        <MoveHorizontal className="w-5 h-5 text-gray-800" />
                    </div>
                </div>

                {/* Labels */}
                <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm px-3 py-1 rounded text-sm text-white font-medium border border-white/10 pointer-events-none">
                    Before
                </div>
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm px-3 py-1 rounded text-sm text-white font-medium border border-white/10 pointer-events-none">
                    After
                </div>
            </div>
        </div>
    );
}

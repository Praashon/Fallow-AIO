"use client";

import { useState, useRef, useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { Check } from "lucide-react";

interface ResolveOrbProps {
  onComplete: () => void;
}

export function ResolveOrb({ onComplete }: ResolveOrbProps) {
  const [isPressing, setIsPressing] = useState(false);
  const controls = useAnimation();
  const progressControls = useAnimation();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startPress = () => {
    setIsPressing(true);
    // Animate the ring filling up
    progressControls.start({
      pathLength: 1,
      transition: { duration: 2.5, ease: "linear" }, // 2.5s hold time
    });

    // Animate the orb scaling down slightly then pulsing
    controls.start({
      scale: 0.9,
      transition: { duration: 0.2 },
    });

    timeoutRef.current = setTimeout(() => {
      handleSuccess();
    }, 2500);
  };

  const endPress = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsPressing(false);

    // Reset animations if not complete
    progressControls.start({
      pathLength: 0,
      transition: { duration: 0.3, ease: "easeOut" },
    });
    controls.start({
      scale: 1,
      transition: { duration: 0.2 },
    });
  };

  const handleSuccess = async () => {
    // Flash or explode effect
    await controls.start({
      scale: [0.9, 1.5, 0],
      opacity: [1, 1, 0],
      filter: "blur(20px)",
      transition: { duration: 0.5 },
    });
    onComplete();
  };

  return (
    <div className="relative flex flex-col items-center justify-center gap-4">
      <div
        className="relative w-24 h-24 flex items-center justify-center cursor-pointer select-none touch-none"
        onMouseDown={startPress}
        onMouseUp={endPress}
        onMouseLeave={endPress}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        title="Hold to resolve"
      >
        {/* Background Circle */}
        <motion.div
          className="absolute inset-0 bg-white/10 rounded-full blur-sm"
          animate={controls}
        />

        {/* Progress Ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
          <motion.circle
            cx="48"
            cy="48"
            r="46"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            className="text-primary"
            initial={{ pathLength: 0 }}
            animate={progressControls}
          />
        </svg>

        {/* Inner Core */}
        <motion.div
          className="w-4 h-4 bg-white/80 rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]"
          animate={
            isPressing
              ? { scale: 1.2, opacity: 0.8 }
              : { scale: 1, opacity: 0.5 }
          }
        />
      </div>

      <span className="text-xs uppercase tracking-[0.2em] text-foreground/30 font-medium">
        {isPressing ? "Release..." : "Hold to Dissolve"}
      </span>
    </div>
  );
}

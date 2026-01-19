import { motion } from "framer-motion";
import Image from "next/image";

interface ZenPlantProps {
  progress: number; // 0 to 1
  className?: string;
}

export function ZenPlant({ progress, className }: ZenPlantProps) {
  // Clamp progress between 0 and 1
  const clampedProgress = Math.min(Math.max(progress, 0), 1);

  return (
    <div
      className={`relative w-full h-full flex items-end justify-center ${className}`}
    >
      {/* Container for the plant */}
      <div className="relative w-64 h-96">
        {" "}
        {/* Adjust dimensions as needed or make responsive */}
        <motion.div
          className="absolute inset-0 w-full h-full"
          initial={{ clipPath: "inset(100% 0 0 0)" }}
          animate={{ clipPath: `inset(${100 - clampedProgress * 100}% 0 0 0)` }}
          transition={{ duration: 1, ease: "easeInOut" }} // Smooth catch-up
        >
          <Image
            src="/zen-plant-1.png"
            alt="Growing Zen Plant"
            fill
            className="object-contain object-bottom drop-shadow-2xl"
            priority
          />
        </motion.div>
        {/* Optional: Subtle glow or particle effect at the tip could go here */}
      </div>
    </div>
  );
}

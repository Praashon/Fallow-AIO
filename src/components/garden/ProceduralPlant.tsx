import { motion } from "framer-motion";
import { useMemo } from "react";

interface ProceduralPlantProps {
  minutes: number; // Total accumulated lifetime minutes (for seed randomness/structure)
  sessionProgress?: number; // 0 to 1 (current session progress if timed)
  targetMinutes?: number | null;
}

export function ProceduralPlant({
  minutes,
  sessionProgress = 1,
  targetMinutes,
}: ProceduralPlantProps) {
  // GROWTH LOGIC
  // If targetMinutes is set, we grow from Seed (0%) to Bloom (100%) over that specific duration.
  // If NO targetMinutes (open flow), we use lifetime `minutes` to determine stage (Old logic).

  let stage: "seed" | "sapling" | "tree" | "bloom";
  let scale = 1;

  if (targetMinutes) {
    // TIMED MODE: Scale based on sessionProgress (0 to 1)
    if (sessionProgress < 0.1) stage = "seed";
    else if (sessionProgress < 0.3) stage = "sapling";
    else if (sessionProgress < 0.9) stage = "tree";
    else stage = "bloom";

    // Plant size grows continuously
    scale = 0.5 + sessionProgress * 0.5;
  } else {
    // LIFETIME MODE (Dashboard / Open Flow)
    stage =
      minutes < 30
        ? "seed"
        : minutes < 120
          ? "sapling"
          : minutes < 600
            ? "tree"
            : "bloom";
  }

  // Generate deterministic but unique branches based on minute count (or targetMinutes for consistency in session)
  // Use targetMinutes as seed if available so the tree structure is fixed for this session
  const seed = targetMinutes ? targetMinutes + 100 : minutes;

  const branches = useMemo(() => {
    const b = [];
    const maxBranches = 12;
    // If timed: Reveal branches based on progress
    const revealedCount = targetMinutes
      ? Math.floor(sessionProgress * maxBranches)
      : Math.min(Math.floor(minutes / 15), maxBranches);

    // Always generate full set but control visibility
    const count = Math.max(revealedCount, 0);

    for (let i = 0; i < count; i++) {
      b.push({
        angle: (i % 2 === 0 ? 1 : -1) * (20 + ((i * 10) % 30)),
        length: (40 + ((i * 5) % 30)) * scale, // Apply scale to branch length
        delay: 0, // No delay in real-time updates
      });
    }
    return b;
  }, [minutes, sessionProgress, targetMinutes, scale]);

  return (
    <div className="relative w-48 h-64 flex items-end justify-center">
      <svg
        width="200"
        height="300"
        viewBox="0 0 200 300"
        className="overflow-visible"
      >
        {/* Main Stem - Grows with scale in Timed Mode */}
        {stage !== "seed" && (
          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: targetMinutes ? sessionProgress : 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            d="M100,300 Q100,200 100,150"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            className="text-emerald-700/60"
          />
        )}

        {/* Seed */}
        {stage === "seed" && (
          <motion.circle
            cx="100"
            cy="290"
            r={5 + Math.min(minutes, 10)}
            className="fill-emerald-600/40"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 4 }}
          />
        )}

        {/* Branches */}
        {(stage === "tree" ||
          stage === "bloom" ||
          (targetMinutes && stage !== "seed")) &&
          branches.map((branch, i) => (
            <motion.g
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: branch.delay }}
            >
              <path
                d={`M100,${150 + i * -5} Q${100 + (branch.angle > 0 ? 20 : -20)},${150 + i * -15} ${100 + (branch.angle > 0 ? branch.length : -branch.length)},${150 + i * -20 - branch.length}`}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                className="text-emerald-600/50"
              />

              {/* Leaves/Flowers */}
              {stage === "bloom" && (
                <motion.circle
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  cx={100 + (branch.angle > 0 ? branch.length : -branch.length)}
                  cy={150 + i * -20 - branch.length}
                  r="4"
                  className="fill-pink-400/60"
                />
              )}
            </motion.g>
          ))}
      </svg>

      {/* Ground Shadow */}
      <div className="absolute bottom-0 w-32 h-4 bg-black/5 blur-xl rounded-full" />
    </div>
  );
}

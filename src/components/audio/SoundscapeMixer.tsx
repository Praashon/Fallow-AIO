"use client";

import * as Slider from "@radix-ui/react-slider";
import { motion, AnimatePresence } from "framer-motion";
import {
  CloudRain,
  Trees,
  MonitorPlay,
  Coffee,
  Play,
  Pause,
  Music,
  Trash2,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { Howl } from "howler";
import { useStore, SoundTrack } from "@/store/useStore";
import { FileUpload } from "./FileUpload";
import { audioStorage } from "@/utils/audioStorage";
import { toast } from "sonner";
import { binauralAudio } from "@/utils/binauralAudio";

import { getIconForFilename } from "@/utils/iconResolver";

const PRESET_TRACKS: {
  id: SoundTrack;
  label: string;
  icon: any;
  src: string[];
}[] = [
  {
    id: "rain",
    label: "Rain",
    icon: CloudRain,
    src: ["/sounds/rain.ogg", "/sounds/rain.mp3"],
  },
  {
    id: "forest",
    label: "Forest",
    icon: Trees,
    src: ["/sounds/forest.ogg", "/sounds/forest.mp3"],
  },
  {
    id: "whiteNoise",
    label: "White Noise",
    icon: MonitorPlay,
    src: ["/sounds/white_noise.ogg", "/sounds/white_noise.mp3"],
  },
  {
    id: "cafe",
    label: "Cafe",
    icon: Coffee,
    src: ["/sounds/cafe.ogg", "/sounds/cafe.mp3"],
  },
];

export function SoundscapeMixer() {
  const {
    customTracks,
    addCustomTrack,
    isPlaying,
    setIsPlaying,
    binauralBeat,
  } = useStore();

  // Sync Binaural Audio
  useEffect(() => {
    if (isPlaying) {
      binauralAudio.play(binauralBeat);
    } else {
      binauralAudio.stop();
    }
    return () => binauralAudio.stop();
  }, [binauralBeat, isPlaying]);

  // Load custom tracks from DB on mount
  useEffect(() => {
    async function loadTracks() {
      const savedTracks = await audioStorage.getAllTracks();
      // Avoid duplicates if already loaded (zustand persists in memory, but here we sync on mount)
      // Actually, for now let's just assume we want to sync.
      // A better way is to clear and add, or check IDs.
      savedTracks.forEach((t) => {
        const url = URL.createObjectURL(t.blob);
        // Check if already exists to avoid dupes/re-blobs
        const exists = useStore
          .getState()
          .customTracks.find((ct) => ct.id === t.id);
        if (!exists) {
          addCustomTrack({ id: t.id, name: t.name, url });
        }
      });
    }
    loadTracks();
  }, [addCustomTrack]);

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto items-center">
      {/* Global Controls */}
      <div className="flex items-center gap-4">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (Howler.ctx && Howler.ctx.state === "suspended") {
              Howler.ctx.resume();
            }
            setIsPlaying(!isPlaying);
          }}
          className="flex items-center gap-2 px-6 py-3 bg-foreground text-background rounded-full font-serif font-medium shadow-xl hover:bg-foreground/80 transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5" />
          ) : (
            <Play className="w-5 h-5 ml-1" />
          )}
          {isPlaying ? "Pause Soundscape" : "Resume Soundscape"}
        </motion.button>
      </div>

      <div className="flex flex-col gap-6 w-full">
        {/* Main Mixer */}
        <div className="flex flex-wrap justify-center gap-6 p-8 bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl">
          {/* Presets */}
          {PRESET_TRACKS.map((track) => (
            <TrackControl
              key={track.id}
              id={track.id}
              label={track.label}
              icon={track.icon}
              src={track.src}
            />
          ))}
          {/* Custom Tracks */}
          {customTracks.map((track) => (
            <TrackControl
              key={track.id}
              id={track.id}
              // @ts-ignore
              label={track.name}
              icon={getIconForFilename(track.name)}
              src={[track.url]}
              isCustom
            />
          ))}
          {/* Upload */}
          <div className="flex flex-col items-center gap-3">
            <FileUpload />
            <a
              href="https://pixabay.com/sound-effects/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-foreground/40 hover:text-primary transition-colors underline decoration-foreground/20 hover:decoration-primary"
            >
              Find free sounds
            </a>
          </div>
        </div>

        {/* Neural Waves (Binaural Beats) */}
        <div className="flex flex-col items-center gap-4 p-6 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10">
          <h3 className="text-sm uppercase tracking-widest text-foreground/60 font-medium">
            Neural Waves
          </h3>
          <div className="flex gap-4">
            <BrainwaveToggle
              type="alpha"
              label="Alpha (10Hz)"
              desc="Relaxed Flow"
            />
            <BrainwaveToggle
              type="gamma"
              label="Gamma (40Hz)"
              desc="Deep Focus"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function BrainwaveToggle({
  type,
  label,
  desc,
}: {
  type: "alpha" | "gamma";
  label: string;
  desc: string;
}) {
  const { binauralBeat, setBinauralBeat } = useStore();
  const isActive = binauralBeat === type;

  return (
    <button
      onClick={() => setBinauralBeat(isActive ? "off" : type)}
      className={`relative flex flex-col items-start p-4 rounded-xl transition-all duration-300 w-40 border ${
        isActive
          ? "bg-primary/20 border-primary/30 shadow-lg scale-105"
          : "bg-white/5 border-white/10 hover:bg-white/10"
      }`}
    >
      <div
        className={`w-3 h-3 rounded-full mb-3 ${isActive ? "bg-primary animate-pulse" : "bg-foreground/20"}`}
      />
      <span
        className={`text-sm font-medium ${isActive ? "text-primary" : "text-foreground/80"}`}
      >
        {label}
      </span>
      <span className="text-xs text-foreground/40">{desc}</span>
    </button>
  );
}

function TrackControl({
  id,
  label,
  icon: Icon,
  src,
  isCustom,
}: {
  id: string;
  label: string;
  icon: any;
  src: string[];
  isCustom?: boolean;
}) {
  const { soundLevels, setSoundLevel, isPlaying, removeCustomTrack } =
    useStore();
  // Cast id to any to allow string keys for custom tracks in the Record (Need to update type definition ideally)
  const volume = (soundLevels as any)[id] || 0;
  const howlRef = useRef<Howl | null>(null);

  useEffect(() => {
    howlRef.current = new Howl({
      src: src,
      loop: true,
      volume: volume / 100,
      autoplay: false,
      html5: true,
      format: isCustom ? ["mp3", "ogg", "wav", "m4a"] : undefined, // Force format detection for custom blobs
      onloaderror: (_id, _err) =>
        console.warn(`Failed to load sound: ${label}`),
    });

    return () => {
      howlRef.current?.unload();
    };
  }, [src, label, isCustom]);

  useEffect(() => {
    if (howlRef.current) {
      const targetVol = volume / 100;
      const shouldPlay = volume > 0 && isPlaying;

      if (shouldPlay) {
        if (!howlRef.current.playing()) {
          // Ensure volume is reset for fade-in
          howlRef.current.volume(0);
          const id = howlRef.current.play();
          howlRef.current.fade(0, targetVol, 1000, id);
        } else {
          // If already playing, just update volume (unless fading)
          // Ideally check if a fade is active, but simple volume set is fine
          howlRef.current.volume(targetVol);
        }
      } else {
        if (howlRef.current.playing()) {
          howlRef.current.pause();
        }
      }
    }
  }, [volume, isPlaying]);

  const handleDelete = async () => {
    if (confirm(`Remove "${label}"?`)) {
      await audioStorage.deleteTrack(id);
      removeCustomTrack(id);
      toast.success(`Removed ${label}`);
    }
  };

  return (
    <div className="relative flex flex-col items-center gap-4 w-16 group">
      {isCustom && (
        <button
          onClick={handleDelete}
          className="absolute -top-2 -right-2 p-1 bg-red-500/10 text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
          title="Remove track"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      )}

      <div
        className={`p-3 rounded-full transition-colors duration-300 ${volume > 0 ? "bg-primary/20 text-primary" : "bg-secondary/10 text-secondary"}`}
      >
        <Icon className="w-6 h-6" />
      </div>

      <Slider.Root
        className="relative flex items-center select-none touch-none w-10 h-32 flex-col"
        orientation="vertical"
        max={100}
        step={1}
        value={[volume]}
        onValueChange={(val) => setSoundLevel(id as any, val[0])}
      >
        <Slider.Track className="relative grow rounded-full w-2 bg-secondary/20 overflow-hidden">
          <Slider.Range className="absolute w-full bg-primary rounded-b-full transition-all duration-700 ease-[cubic-bezier(0.25,0.1,0.25,1)]" />
        </Slider.Track>
        <Slider.Thumb
          className="block w-6 h-6 bg-white shadow-lg border border-primary/20 rounded-full hover:scale-110 focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all duration-700 ease-[cubic-bezier(0.25,0.1,0.25,1)] cursor-grab active:cursor-grabbing"
          aria-label={label}
        />
      </Slider.Root>

      <span className="text-[10px] font-medium text-foreground/60 font-mono tracking-wider truncate max-w-full">
        {volume}%
      </span>
      <span className="text-[9px] text-center text-foreground/40 truncate w-20 leading-tight">
        {label}
      </span>
    </div>
  );
}

"use client";

import { useState, useCallback } from "react";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/store/useStore";
import { audioStorage } from "@/utils/audioStorage";
import { LoadingSpinner } from "@/components/ui/spinner";
import { clsx } from "clsx";

export function FileUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { addCustomTrack } = useStore();

  const processFile = async (file: File) => {
    // Validation
    const validTypes = [
      "audio/mpeg",
      "audio/ogg",
      "audio/wav",
      "audio/x-m4a",
      "audio/mp4",
    ];
    if (!validTypes.includes(file.type) && !file.name.endsWith(".m4a")) {
      toast.error("Invalid file type. Please upload MP3, OGG, M4A, or WAV.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      // 15MB limit
      toast.error("File too large (Max 15MB). Keep it light for flow.");
      return;
    }

    setIsProcessing(true);
    const id = crypto.randomUUID();
    const name = file.name.replace(/\.[^/.]+$/, "").slice(0, 20); // Remove extension, truncate

    try {
      // 1. Save Blob to IndexedDB
      await audioStorage.saveTrack({
        id,
        name,
        blob: file,
        mimeType: file.type,
      });

      // 2. Create Object URL for immediate playback
      const url = URL.createObjectURL(file);

      // 3. Update Store
      addCustomTrack({ id, name, url });

      toast.success(`"${name}" added to your sanctuary.`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save audio file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files?.[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  return (
    <div
      className={clsx(
        "relative group flex flex-col items-center justify-center w-32 h-32 rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden",
        isDragging
          ? "border-primary bg-primary/10 scale-105"
          : "border-foreground/10 hover:border-foreground/20 bg-white/5",
        isProcessing ? "opacity-50 pointer-events-none" : "",
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      onClick={() => document.getElementById("audio-upload")?.click()}
    >
      <input
        type="file"
        id="audio-upload"
        accept="audio/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
      />

      {isProcessing ? (
        <LoadingSpinner />
      ) : (
        <>
          <Upload className="w-8 h-8 text-foreground/40 group-hover:text-primary/70 transition-colors mb-2" />
          <span className="text-[10px] text-foreground/40 font-medium uppercase tracking-widest text-center px-2">
            Add Sound
          </span>
        </>
      )}
    </div>
  );
}

"use client";

import { motion } from "framer-motion";

export interface VideoSolution {
  url: string;
  title?: string;
  order?: number;
  description?: string;
}

interface VideoProgress {
  received: number;
  total: number;
}

interface VideoPlaylistProps {
  videos: VideoSolution[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  isLoading?: boolean;
  isGenerating?: boolean;
  videoProgress?: VideoProgress;
  errorMessage?: string | null;
  onClear?: () => void;
}

export default function VideoPlaylist({
  videos,
  selectedIndex,
  onSelect,
  isLoading = false,
  isGenerating = false,
  videoProgress,
  errorMessage,
  onClear,
}: VideoPlaylistProps) {
  const hasVideo = videos.length > 0;
  const selectedVideo = videos[selectedIndex];

  if (isLoading || isGenerating) {
    const progress = videoProgress ?? { received: 0, total: 0 };
    const progressPercent =
      progress.total > 0
        ? Math.round((progress.received / progress.total) * 100)
        : 0;

    return (
      <div className="h-full flex flex-col p-6">
        <div className="mb-4">
          <div className="text-xl font-semibold">
            Generating video playlist...
          </div>
          <div className="text-sm text-muted-foreground">
            {progress.total > 0
              ? `${progress.received} of ${progress.total} videos received`
              : "Starting video extraction..."}
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-border mb-4 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {videos.length > 0
            ? videos.map((video, idx) => (
                <div
                  key={`${video.url}-${idx}`}
                  className="rounded-lg border border-border p-3 bg-card"
                >
                  <p className="font-medium truncate">{video.title}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {video.description}
                  </p>
                </div>
              ))
            : Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={`placeholder-${idx}`}
                  className="rounded-lg border border-dashed border-border p-3 bg-card/50"
                >
                  <div className="h-3 bg-muted-foreground/30 rounded mb-2 w-3/4" />
                  <div className="h-2 bg-muted-foreground/20 rounded w-1/2" />
                </div>
              ))}
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="h-full p-6 flex flex-col items-center justify-center text-center">
        <p className="text-destructive font-semibold mb-2">{errorMessage}</p>
        <p className="text-muted-foreground mb-4">
          Please try again or check your backend connection.
        </p>
        {onClear ? (
          <button
            onClick={onClear}
            className="px-4 py-2 rounded-lg border border-border hover:bg-primary/10"
          >
            Clear
          </button>
        ) : null}
      </div>
    );
  }

  if (!hasVideo) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <p className="text-lg font-semibold mb-2">No video solutions yet</p>
        <p className="text-muted-foreground max-w-sm">
          Send a prompt or upload a file and results will show as a playlist
          here.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-4 p-6">
      <div className="rounded-xl border border-border overflow-hidden bg-black aspect-video">
        <video
          key={selectedVideo?.url}
          controls
          autoPlay
          className="w-full h-full bg-black"
          src={selectedVideo?.url}
        >
          Your browser does not support the video tag.
        </video>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">
            {selectedVideo?.title || `Video #${selectedIndex + 1}`}
          </h3>
          <p className="text-sm text-muted-foreground">
            {selectedVideo?.description || "Generated solution video"}
          </p>
        </div>
        {onClear ? (
          <button
            onClick={onClear}
            className="text-sm px-3 py-1 rounded-lg border border-border hover:bg-primary/10"
          >
            Clear
          </button>
        ) : null}
      </div>

      <div className="overflow-y-auto max-h-[30vh] space-y-2">
        {videos
          .slice()
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((video, idx) => {
            const selected = idx === selectedIndex;
            return (
              <motion.button
                key={`${video.url}-${idx}`}
                onClick={() => onSelect(idx)}
                whileHover={{ scale: 1.01 }}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selected
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 hover:bg-primary/5"
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="font-medium truncate">
                      {video.title || `Video ${video.order ?? idx + 1}`}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {video.description || video.url}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground">
                    #{video.order ?? idx + 1}
                  </span>
                </div>
              </motion.button>
            );
          })}
      </div>
    </div>
  );
}

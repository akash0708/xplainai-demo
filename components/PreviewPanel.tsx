"use client";

import { motion } from "framer-motion";
import { Video, Play } from "lucide-react";

interface PreviewPanelProps {
  isReady?: boolean;
  title?: string;
  thumbnailUrl?: string;
}

export default function PreviewPanel({
  isReady = false,
  title = "Generated Visualization",
  thumbnailUrl,
}: PreviewPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex items-center justify-center p-8"
    >
      <div className="max-w-2xl w-full">
        {isReady ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative aspect-video rounded-xl border border-border bg-slate-950/10 overflow-hidden"
          >
            <img
              src={
                thumbnailUrl ||
                "https://images.unsplash.com/photo-1541447277580-2548871a6fbe?auto=format&fit=crop&w=1200&q=80"
              }
              alt="Generated visualization thumbnail"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                <Play className="w-7 h-7 text-slate-900" />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent">
              <h3 className="text-white text-lg font-bold">{title}</h3>
            </div>
          </motion.div>
        ) : (
          <div className="relative aspect-video rounded-xl border-2 border-dashed border-border bg-card/50 backdrop-blur-sm flex flex-col items-center justify-center p-8">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Video className="w-16 h-16 text-primary mb-4" />
            </motion.div>

            <h3 className="text-xl font-semibold mb-2 text-center">
              Visualization Preview
            </h3>
            <p className="text-muted-foreground text-center max-w-md">
              Your AI-generated visual explanation will appear here once
              processing is complete
            </p>

            <div className="mt-8 flex gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse delay-75" />
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150" />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

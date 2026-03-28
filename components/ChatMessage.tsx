"use client";

import { AnimatePresence, motion } from "framer-motion";
import { User, Sparkles } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  index: number;
  isLoading?: boolean;
  animateContentChanges?: boolean;
}

export default function ChatMessage({
  role,
  content,
  index,
  isLoading = false,
  animateContentChanges = false,
}: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
          isUser ? "bg-primary/20" : "bg-accent/20"
        }`}
      >
        {isUser ? (
          <User className="w-5 h-5 text-primary" />
        ) : (
          <Sparkles className="w-5 h-5 text-accent" />
        )}
      </div>

      <div
        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-none"
            : "bg-card border border-border rounded-tl-none"
        }`}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <div
              className="w-2 h-2 rounded-full bg-accent animate-pulse"
              style={{ animationDelay: "0.2s" }}
            />
            <div
              className="w-2 h-2 rounded-full bg-accent animate-pulse"
              style={{ animationDelay: "0.4s" }}
            />
            <span className="text-muted-foreground">Thinking…</span>
          </div>
        ) : animateContentChanges ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={content}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="leading-relaxed whitespace-pre-wrap"
            >
              {content}
            </motion.p>
          </AnimatePresence>
        ) : (
          <p className="leading-relaxed whitespace-pre-wrap">{content}</p>
        )}
      </div>
    </motion.div>
  );
}

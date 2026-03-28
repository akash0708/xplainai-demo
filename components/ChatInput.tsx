"use client";

import { useState } from "react";
import { Send, Paperclip } from "lucide-react";
import { motion } from "framer-motion";

interface ChatInputProps {
  onSend: (message: string) => void;
  onFileSelect: () => void;
  disabled?: boolean;
}

export default function ChatInput({
  onSend,
  onFileSelect,
  disabled,
}: ChatInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input);
      setInput("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="flex gap-2 items-center">
        <motion.button
          type="button"
          onClick={onFileSelect}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
        >
          <Paperclip className="w-6 h-6" />
        </motion.button>

        <div className="flex-1 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Describe what you'd like to visualize..."
            disabled={disabled}
            className="w-full px-4 py-3 pr-12 rounded-lg border border-border bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none resize-none transition-all disabled:opacity-50 disabled:cursor-not-allowed h-12 leading-tight"
            rows={1}
            style={{
              minHeight: "52px",
              maxHeight: "120px",
            }}
          />
        </div>

        <motion.button
          type="submit"
          disabled={!input.trim() || disabled}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:glow"
        >
          <Send className="w-6 h-6" />
        </motion.button>
      </div>
    </form>
  );
}

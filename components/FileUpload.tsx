"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, FileText, Image as IconImage } from "lucide-react";

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  isUploading?: boolean;
  uploadProgress?: number;
}

export default function FileUpload({
  onFileSelect,
  selectedFile,
  isUploading = false,
  uploadProgress = 0,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const validFile = files.find(
        (file) =>
          file.type === "application/pdf" || file.type.startsWith("image/"),
      );

      if (validFile) {
        onFileSelect(validFile);
      }
    },
    [onFileSelect],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileSelect(file);
      }
    },
    [onFileSelect],
  );

  const removeFile = useCallback(() => {
    onFileSelect(null);
  }, [onFileSelect]);

  const getFileIcon = (file: File) => {
    if (file.type === "application/pdf") {
      return <FileText className="w-8 h-8 text-red-500" />;
    }
    if (file.type.startsWith("image/")) {
      return <IconImage className="w-8 h-8 text-green-500" />;
    }
    return <FileText className="w-8 h-8 text-muted-foreground" />;
  };

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {selectedFile ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative p-4 rounded-lg border border-border bg-card flex items-center gap-3"
          >
            {isUploading && (
              <div className="absolute inset-0 rounded-lg overflow-hidden border border-blue-200 bg-slate-950/10 backdrop-blur-sm pointer-events-none">
                <motion.div
                  className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-400/70 via-blue-400/60 to-transparent"
                  initial={{ height: "0%" }}
                  animate={{ height: `${uploadProgress}%` }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                />
                <div className="absolute inset-x-0 bottom-0 h-8 overflow-hidden pointer-events-none">
                  <motion.div
                    className="absolute h-8 w-[200%] bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.35),transparent_55%)]"
                    animate={{ x: ["0%", "-50%", "0%"] }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                </div>
                <div className="absolute inset-0 flex items-center justify-center text-white/90 text-sm font-medium">
                  Uploading... {Math.floor(uploadProgress)}%
                </div>
              </div>
            )}
            {getFileIcon(selectedFile)}
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
              {isUploading && (
                <p className="text-xs text-primary mt-1">
                  Uploading&hellip; {Math.floor(uploadProgress)}%
                </p>
              )}
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={removeFile}
              className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative p-8 rounded-lg border-2 border-dashed transition-all cursor-pointer ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-primary/5"
            }`}
          >
            {isUploading && (
              <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden rounded-lg">
                <motion.div
                  className="absolute inset-x-0 bottom-0 h-1 bg-cyan-400/70"
                  initial={{ y: 20 }}
                  animate={{ y: -2 }}
                  transition={{
                    repeat: Infinity,
                    repeatType: "mirror",
                    duration: 1.2,
                  }}
                />
                <motion.div
                  className="absolute inset-x-0 bottom-0 h-1 bg-purple-400/60"
                  initial={{ y: 10 }}
                  animate={{ y: -6 }}
                  transition={{
                    repeat: Infinity,
                    repeatType: "mirror",
                    duration: 1.6,
                  }}
                />
                <div className="absolute inset-0 bg-black/10" />
                <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white">
                  Uploading file &hellip; {Math.floor(uploadProgress)}%
                </div>
              </div>
            )}

            <input
              type="file"
              accept=".pdf,image/*"
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />

            <div className="text-center pointer-events-none">
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="font-medium mb-2">
                Drop a file here or click to browse
              </p>
              <p className="text-sm text-muted-foreground">
                Supports PDF and images (PNG, JPG)
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

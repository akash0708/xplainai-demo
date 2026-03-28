"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, Image as ImageIcon, FileText } from "lucide-react";
import { Resource } from "@/lib/types";

interface ResourceViewerProps {
  resource: Resource | null;
  resourceUrl: string | null;
  isOpen: boolean;
  onClose: () => void;
  onRemove?: (resourceId: string) => void;
  onAskResource?: (resource: Resource) => void;
}

export default function ResourceViewer({
  resource,
  resourceUrl,
  isOpen,
  onClose,
  onRemove,
  onAskResource,
}: ResourceViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  if (!resource) {
    return null;
  }

  const renderContent = () => {
    if (resource.type === "application/pdf") {
      if (!resourceUrl) {
        return (
          <div className="h-full flex items-center justify-center p-10 text-sm text-muted-foreground">
            Loading PDF viewer...
          </div>
        );
      }

      return (
        <div className="h-full w-full overflow-hidden">
          <object
            data={resourceUrl}
            type="application/pdf"
            className="h-full w-full"
            width="100%"
            height="100%"
          >
            <iframe
              src={resourceUrl}
              className="h-full w-full"
              title="PDF Viewer"
            >
              <p>
                This browser does not support PDF preview. Download the file to
                view it: <a href={resourceUrl}>Download PDF</a>.
              </p>
            </iframe>
          </object>
        </div>
      );
    }

    if (resource.type.startsWith("image/")) {
      if (!resourceUrl) {
        return (
          <div className="h-full flex items-center justify-center p-10 text-sm text-muted-foreground">
            Loading image...
          </div>
        );
      }

      return (
        <div className="h-full w-full overflow-auto p-4">
          <div className="relative h-[calc(90vh-3rem)] w-full">
            <Image
              src={resourceUrl}
              alt={resource.name}
              fill
              sizes="(max-width: 1024px) 90vw, 900px"
              className="object-contain"
            />
          </div>
        </div>
      );
    }

    return (
      <div className="h-full w-full flex items-center justify-center text-muted-foreground">
        <p>Cannot preview this file type.</p>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 backdrop-blur-sm">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            ref={containerRef}
            drag
            dragConstraints={containerRef}
            dragElastic={0.2}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="relative z-10 max-h-[90vh] w-[min(90vw,1100px)] overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-border px-3 py-2 bg-background">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                {resource.type === "application/pdf" ? (
                  <FileText className="h-4 w-4" />
                ) : (
                  <ImageIcon className="h-4 w-4" />
                )}
                <span>{resource.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {onAskResource && (
                  <button
                    onClick={() => onAskResource(resource)}
                    className="rounded px-2 py-1 text-xs bg-accent/10 text-accent hover:bg-accent/20"
                  >
                    Ask about this doc
                  </button>
                )}
                {onRemove && (
                  <button
                    onClick={() => onRemove(resource.id)}
                    className="rounded px-2 py-1 text-xs text-destructive hover:bg-destructive/10"
                  >
                    Remove
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="rounded px-2 py-1 text-xs hover:bg-primary/10"
                  aria-label="Close viewer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>
            <div className="h-[calc(90vh-3rem)] w-full p-2">
              {renderContent()}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

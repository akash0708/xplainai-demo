"use client";

import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import FileUpload from "@/components/FileUpload";
// PreviewPanel intentionally unused while the video panel is hidden until ready.
import useProcessingSimulation from "@/lib/useProcessingSimulation";
import ResourceSidebar from "@/components/ResourceSidebar";
const ResourceViewer = dynamic(() => import("@/components/ResourceViewer"), {
  ssr: false,
});
import VideoPlaylist, { VideoSolution } from "@/components/VideoPlaylist";
import { Loader as Loader2 } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { Resource } from "@/lib/types";
import {
  saveResourceBlob,
  getResourceBlob,
  deleteResourceBlob,
} from "@/lib/resource-store";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { useChat } from "@/lib/chat-context";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

export default function InteractPage() {
  const {
    currentChat,
    createNewChat,
    updateCurrentChat,
    addMessageToCurrentChat,
    updateMessageInCurrentChat,
  } = useChat();

  const [isThinking, setIsThinking] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [viewerResource, setViewerResource] = useState<Resource | null>(null);
  const [isUploadAnimating, setIsUploadAnimating] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoProgress, setVideoProgress] = useState({ received: 0, total: 0 });
  const [videoPanelVisible, setVideoPanelVisible] = useState(false);
  const [isPipelineBubbleActive, setIsPipelineBubbleActive] = useState(false);
  const [processingStageLabel, setProcessingStageLabel] = useState("");
  const stageKeyRef = useRef<string | null>(null);
  const pipelineMessageIndexRef = useRef<number | null>(null);

  const {
    isProcessing: isSimulationRunning,
    stage,
    progress: stageProgress,
    startProcessing,
    resetProcessing,
  } = useProcessingSimulation(
    undefined,
    (stage, absolute) => {
      setProcessingStageLabel(stage.label);
      setUploadProgress(Math.round(absolute));

      if (stageKeyRef.current !== stage.key) {
        stageKeyRef.current = stage.key;
        if (pipelineMessageIndexRef.current === null) {
          const baseLength = currentChat?.messages.length ?? 0;
          addMessageToCurrentChat({ role: "assistant", content: stage.label });

          const newIndex = baseLength + 1;
          pipelineMessageIndexRef.current = newIndex;

          setIsPipelineBubbleActive(true);
        } else {
          updateMessageInCurrentChat(pipelineMessageIndexRef.current, {
            content: stage.label,
          });
        }
      }
    },
    () => {
      if (pipelineMessageIndexRef.current === null) {
        const newIndex = currentChat?.messages.length ?? 0;
        addMessageToCurrentChat({
          role: "assistant",
          content: "AI pipeline completed, assembling video preview...",
        });
        pipelineMessageIndexRef.current = newIndex;
        setIsPipelineBubbleActive(true);
      } else {
        updateMessageInCurrentChat(pipelineMessageIndexRef.current, {
          content: "AI pipeline completed, assembling video preview...",
        });
      }
    },
  );

  const isActiveThinking = isSimulationRunning || isThinking;
  const USE_MOCK_VIDEO_ENDPOINT =
    process.env.NEXT_PUBLIC_VIDEO_MOCK === "1" ||
    process.env.NEXT_PUBLIC_VIDEO_MOCK === "true";
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const localPlayVideos: VideoSolution[] = [
    {
      url: "/play/VID-20260322-WA0006.mp4",
      title: "Fourier Series Explained",
      order: 1,
      description:
        "Step-by-step decomposition of a signal into frequency components.",
    },
    {
      url: "/play/VID-20260322-WA0004.mp4",
      title: "Convolution Concept Visualized",
      order: 2,
      description: "Manual convolution demonstration with animation.",
    },
    {
      url: "/play/VID-20260326-WA0014.mp4",
      title: "Frequency Spectrum Analysis",
      order: 3,
      description: "Interpreting amplitude and phase from Fourier outputs.",
    },
    {
      url: "/play/VID-20260326-WA0025.mp4",
      title: "Filter Response via Convolution",
      order: 4,
      description: "Applying the filter kernel and reviewing output samples.",
    },
    {
      url: "/play/VID-20260326-WA0026.mp4",
      title: "Inverse Fourier Transform",
      order: 5,
      description: "Reconstructing original signal from frequency domain.",
    },
    {
      url: "/play/VID-20260326-WA0027.mp4",
      title: "Visual Transfer Function",
      order: 6,
      description:
        "Converting convolution across domains and checking accuracy.",
    },
  ];

  // Initialize with a new chat if none exists
  useEffect(() => {
    if (!currentChat) {
      createNewChat();
    }
  }, [currentChat, createNewChat]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages, isActiveThinking]);

  const fetchVideoSolutions = async (payload: {
    prompt?: string;
    file?: File;
  }) => {
    if (!currentChat) return;

    updateCurrentChat({ videoError: null });
    pipelineMessageIndexRef.current = null;
    // Suppress the generic "Thinking..." bubble; we show the optimistic pipeline bubble instead.
    setIsPipelineBubbleActive(true);
    setIsThinking(true);
    stageKeyRef.current = null;
    setProcessingStageLabel("Starting AI pipeline...");

    setVideoPanelVisible(false);

    await startProcessing();

    if (USE_MOCK_VIDEO_ENDPOINT) {
      const mockVideos = localPlayVideos;
      setVideoProgress({ received: 0, total: mockVideos.length });
      setVideoPanelVisible(false);

      for (let i = 0; i < mockVideos.length; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const partial = mockVideos.slice(0, i + 1);
        updateCurrentChat({
          videos: partial,
          selectedVideoIndex: 0,
          videoError: null,
        });
        setVideoProgress({ received: i + 1, total: mockVideos.length });

        if (i === 0) {
          // Update the optimistic pipeline bubble once the "recognized" beat is ready.
          if (pipelineMessageIndexRef.current !== null) {
            updateMessageInCurrentChat(pipelineMessageIndexRef.current, {
              content:
                "Great! File/PDF recognized. Generating video playlist from transforms...",
            });
          }
        }
      }

      // Only show the panel after the simulated backend "videos received" delay is over.
      setVideoPanelVisible(true);

      if (pipelineMessageIndexRef.current !== null) {
        updateMessageInCurrentChat(pipelineMessageIndexRef.current, {
          content: `Done! Loaded ${mockVideos.length} video explanations for your document.`,
        });
      }

      setUploadProgress(100);
      setIsThinking(false);
      setIsPipelineBubbleActive(false);
      return;
    }

    try {
      let response: Response;

      if (payload.file) {
        const formData = new FormData();
        formData.append("file", payload.file);
        if (payload.prompt) {
          formData.append("prompt", payload.prompt);
        }

        response = await fetch("/api/video-solutions", {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch("/api/video-solutions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ prompt: payload.prompt ?? "" }),
        });
      }

      if (!response.ok) {
        const body = await response.text();
        throw new Error(body || "FastAPI proxy failed");
      }

      const data = await response.json();
      const parsedVideos = Array.isArray(data.videos) ? data.videos : [];

      if (parsedVideos.length === 0) {
        updateCurrentChat({
          videoError: "No videos were returned from backend.",
          videos: [],
        });
        setVideoProgress({ received: 0, total: 0 });
        setVideoPanelVisible(false);
        if (pipelineMessageIndexRef.current !== null) {
          updateMessageInCurrentChat(pipelineMessageIndexRef.current, {
            content: "Error: No videos were returned from backend.",
          });
        }
      } else {
        const sortedVideos = [...parsedVideos].sort(
          (a, b) => (a.order ?? 0) - (b.order ?? 0),
        );

        setVideoProgress({
          received: sortedVideos.length,
          total: sortedVideos.length,
        });
        setVideoPanelVisible(true);

        updateCurrentChat({
          videos: sortedVideos,
          selectedVideoIndex: 0,
          videoError: null,
        });

        if (pipelineMessageIndexRef.current !== null) {
          updateMessageInCurrentChat(pipelineMessageIndexRef.current, {
            content:
              "Great! File/PDF recognized. Generating video playlist from transforms...",
          });
          // Real backend returns everything at once, but we still animate
          // the optimistic "Done!" beat.
          window.setTimeout(() => {
            if (pipelineMessageIndexRef.current === null) return;
            updateMessageInCurrentChat(pipelineMessageIndexRef.current, {
              content: `Done! Loaded ${sortedVideos.length} video explanations for your document.`,
            });
          }, 450);
        }
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error occurred";
      updateCurrentChat({
        videoError: message,
        videos: [],
      });
      setVideoProgress({ received: 0, total: 0 });
      setVideoPanelVisible(false);
      if (pipelineMessageIndexRef.current !== null) {
        updateMessageInCurrentChat(pipelineMessageIndexRef.current, {
          content: `Error: ${message}`,
        });
      } else {
        addMessageToCurrentChat({
          role: "assistant",
          content: `Error: ${message}`,
        });
      }
    } finally {
      setUploadProgress(100);
      setIsThinking(false);
      setIsPipelineBubbleActive(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!currentChat) return;

    const userMessage = {
      role: "user" as const,
      content: currentChat.selectedFile
        ? `Prompt: ${content} (with file ${currentChat.selectedFile.name})`
        : content,
    };
    addMessageToCurrentChat(userMessage);

    await fetchVideoSolutions({
      prompt: content,
      file: currentChat.selectedFile ?? undefined,
    });
    updateCurrentChat({ selectedFile: null });
  };

  const handleAskAboutResource = async (resource?: Resource) => {
    if (!currentChat) return;

    const resourceName =
      resource?.name || currentChat.selectedFile?.name || "your document";
    const prompt = `Describe the Fourier and convolution sections in ${resourceName} and recommend further visual steps.`;

    addMessageToCurrentChat({
      role: "user",
      content: `Please analyze: ${prompt}`,
    });

    await fetchVideoSolutions({
      prompt,
      file: currentChat.selectedFile ?? undefined,
    });
  };

  const [viewerUrl, setViewerUrl] = useState<string | null>(null);

  const handleFileSelect = async (file: File | null) => {
    if (!currentChat) return;

    if (!file) {
      updateCurrentChat({ selectedFile: null });
      return;
    }

    const existing = currentChat.resources?.find(
      (resource) =>
        resource.name === file.name &&
        resource.size === file.size &&
        resource.lastModified === file.lastModified,
    );

    const resource =
      existing ||
      ({
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: file.lastModified,
      } as Resource);

    setIsUploadAnimating(true);
    setUploadProgress(0);

    try {
      if (!existing) {
        await saveResourceBlob(resource.id, file);
      }

      const updateProgress = async () => {
        for (let p = 1; p <= 100; p += 20) {
          await new Promise((resolve) => setTimeout(resolve, 120));
          setUploadProgress(p);
        }
      };

      await updateProgress();

      updateCurrentChat({
        selectedFile: file,
        resources: existing
          ? currentChat.resources
          : [...(currentChat.resources ?? []), resource],
      });

      setShowFileUpload(false);
      addMessageToCurrentChat({
        role: "assistant",
        content: `File uploaded successfully: ${file.name}. Ready to analyze transforms and generate videos.`,
      });
    } catch (error) {
      console.error("Failed to save resource blob:", error);
      addMessageToCurrentChat({
        role: "assistant",
        content: "Upload failed. Please try again.",
      });
    } finally {
      setIsUploadAnimating(false);
      setUploadProgress(0);
    }
  };

  const handleViewResource = async (resource: Resource) => {
    try {
      const blob = await getResourceBlob(resource.id);
      if (!blob) {
        console.warn("Resource blob not found", resource.id);
        return;
      }
      const url = URL.createObjectURL(blob);
      setViewerResource(resource);
      setViewerUrl(url);
    } catch (error) {
      console.error("Failed to load resource blob:", error);
    }
  };

  const handleCloseViewer = () => {
    if (viewerUrl) {
      URL.revokeObjectURL(viewerUrl);
      setViewerUrl(null);
    }
    setViewerResource(null);
  };

  const handleRemoveResource = async (resourceId: string) => {
    if (!currentChat) return;

    const updatedResources = currentChat.resources?.filter(
      (item) => item.id !== resourceId,
    );
    updateCurrentChat({ resources: updatedResources ?? [] });

    try {
      await deleteResourceBlob(resourceId);
    } catch (error) {
      console.error("Failed to delete resource blob:", error);
    }

    if (viewerResource?.id === resourceId) {
      handleCloseViewer();
    }
  };

  if (!currentChat) {
    return <div>Loading...</div>;
  }

  const chatPanel = (
    <div className="min-w-0 flex flex-col min-h-0 h-full">
      <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
        {currentChat.messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-full flex items-center justify-center"
          >
            <div className="text-center max-w-md">
              <h2 className="text-3xl font-bold mb-4">
                Start Your Visual Journey
              </h2>
              <p className="text-muted-foreground mb-6">
                Describe a concept, upload a document, or ask a question. Watch
                as AI transforms your ideas into stunning visual explanations.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setShowFileUpload(!showFileUpload)}
                  className="px-6 py-3 rounded-lg border border-accent text-accent hover:bg-accent/10 hover:glow-teal transition-all"
                >
                  Upload a file to visualize
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {currentChat.messages.map((message, index) => (
          <ChatMessage
            key={index}
            role={message.role}
            content={message.content}
            index={index}
            animateContentChanges={
              message.role === "assistant" &&
              pipelineMessageIndexRef.current === index
            }
          />
        ))}

        {isActiveThinking && !isPipelineBubbleActive && (
          <ChatMessage
            role="assistant"
            content="Thinking..."
            index={currentChat.messages.length}
            isLoading
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-border p-6">
        <AnimatePresence>
          {showFileUpload && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4"
            >
              <FileUpload
                onFileSelect={handleFileSelect}
                selectedFile={currentChat.selectedFile || null}
                isUploading={isSimulationRunning}
                uploadProgress={uploadProgress}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {isActiveThinking && (
          <div className="mb-3 rounded-lg border border-blue-200 bg-blue-50/60 p-3 text-sm text-blue-700">
            {processingStageLabel} ({Math.round(stageProgress)}%)
          </div>
        )}

        {currentChat.selectedFile && (
          <div className="mb-4 rounded-lg border border-border bg-card p-3 flex items-center justify-between">
            <div>
              <p className="font-medium truncate">
                {currentChat.selectedFile.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {(currentChat.selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <button
              className="text-sm px-3 py-1 rounded-lg border border-border hover:bg-primary/10"
              onClick={() => updateCurrentChat({ selectedFile: null })}
            >
              Remove
            </button>
          </div>
        )}

        <ChatInput
          onSend={handleSendMessage}
          onFileSelect={() => setShowFileUpload(!showFileUpload)}
          disabled={isActiveThinking}
        />
      </div>
    </div>
  );

  const videoPanel = (
    <div className="h-full min-h-0 bg-background/50">
      <div className="h-full min-h-0 p-6">
        <motion.div
          key="video-panel"
          initial={{ x: 80, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="h-full min-h-0 rounded-xl border border-border bg-card p-6"
        >
          <VideoPlaylist
            videos={currentChat.videos}
            selectedIndex={currentChat.selectedVideoIndex}
            onSelect={(index) =>
              updateCurrentChat({ selectedVideoIndex: index })
            }
            isLoading={isActiveThinking}
            isGenerating={isActiveThinking}
            videoProgress={videoProgress}
            errorMessage={currentChat.videoError}
            onClear={() => {
              updateCurrentChat({
                videos: [],
                selectedVideoIndex: 0,
                videoError: null,
              });
              setVideoProgress({ received: 0, total: 0 });
              setVideoPanelVisible(false);
            }}
          />
        </motion.div>
      </div>
    </div>
  );

  return (
    <div className="h-screen min-h-screen flex overflow-hidden bg-background">
      <SidebarProvider className="h-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col h-full min-h-0">
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              <h1 className="text-lg font-semibold text-glow hidden">Xplain</h1>
            </div>
          </header>
          <div className="flex flex-1 h-full min-h-0 overflow-hidden">
            <div className="hidden lg:block">
              <ResourceSidebar
                resources={currentChat.resources ?? []}
                onViewResource={handleViewResource}
                onRemoveResource={handleRemoveResource}
              />
            </div>

            {videoPanelVisible ? (
              <div className="hidden lg:block flex-1 min-w-0 h-full">
                <ResizablePanelGroup
                  direction="horizontal"
                  className="h-full w-full"
                >
                  <ResizablePanel defaultSize={60} minSize={35}>
                    {chatPanel}
                  </ResizablePanel>
                  <ResizableHandle withHandle />
                  <ResizablePanel defaultSize={40} minSize={25}>
                    {videoPanel}
                  </ResizablePanel>
                </ResizablePanelGroup>
              </div>
            ) : (
              <div className="flex-1 min-w-0 h-full">{chatPanel}</div>
            )}
          </div>

          <ResourceViewer
            resource={viewerResource}
            resourceUrl={viewerUrl}
            isOpen={Boolean(viewerResource)}
            onClose={handleCloseViewer}
            onRemove={handleRemoveResource}
            onAskResource={handleAskAboutResource}
          />
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

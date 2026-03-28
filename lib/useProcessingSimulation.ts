import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface ProcessingStage {
  key: string;
  label: string;
  seconds: number;
}

export interface ProcessingSimulationResult {
  isProcessing: boolean;
  stageIndex: number;
  stage: ProcessingStage | null;
  progress: number;
  startProcessing: () => Promise<void>;
  resetProcessing: () => void;
}

const defaultStages: ProcessingStage[] = [
  { key: "parsing", label: "Parsing input...", seconds: 2 },
  { key: "breakingDown", label: "Breaking down concept...", seconds: 3 },
  { key: "generating", label: "Generating visuals...", seconds: 4 },
  { key: "rendering", label: "Rendering animation...", seconds: 5 },
  { key: "finalizing", label: "Finalizing video...", seconds: 2 },
];

export default function useProcessingSimulation(
  stages: ProcessingStage[] = defaultStages,
  onStageChange?: (stage: ProcessingStage, progress: number) => void,
  onComplete?: () => void,
): ProcessingSimulationResult {
  const [isProcessing, setIsProcessing] = useState(false);
  const [stageIndex, setStageIndex] = useState(-1);
  const [progress, setProgress] = useState(0);
  const abortRef = useRef(false);

  const stage = useMemo(() => {
    if (stageIndex < 0 || stageIndex >= stages.length) return null;
    return stages[stageIndex];
  }, [stageIndex, stages]);

  const resetProcessing = useCallback(() => {
    abortRef.current = true;
    setIsProcessing(false);
    setStageIndex(-1);
    setProgress(0);
  }, []);

  const startProcessing = useCallback(async () => {
    if (isProcessing) return;
    abortRef.current = false;
    setIsProcessing(true);
    setStageIndex(-1);
    setProgress(0);

    const totalDuration = stages.reduce((sum, s) => sum + s.seconds, 0);
    let elapsed = 0;

    for (let idx = 0; idx < stages.length; idx += 1) {
      if (abortRef.current) break;
      const currentStage = stages[idx];
      setStageIndex(idx);

      const stageStart = elapsed;
      const stageEnd = elapsed + currentStage.seconds;

      onStageChange?.(currentStage, progress);

      const stepCount = currentStage.seconds;
      for (let sec = 1; sec <= stepCount; sec += 1) {
        if (abortRef.current) break;
        await new Promise((resolve) => setTimeout(resolve, 1000));
        elapsed = stageStart + sec;
        const absoluteProgress = Math.min(100, (elapsed / totalDuration) * 100);
        setProgress(absoluteProgress);
        onStageChange?.(currentStage, absoluteProgress);
      }

      if (abortRef.current) break;
    }

    if (!abortRef.current) {
      setProgress(100);
      setStageIndex(stages.length - 1);
      onStageChange?.(stages[stages.length - 1], 100);
      setIsProcessing(false);
      onComplete?.();
    }
  }, [isProcessing, onStageChange, onComplete, stages]);

  useEffect(() => {
    return () => {
      abortRef.current = true;
    };
  }, []);

  return {
    isProcessing,
    stageIndex,
    stage,
    progress,
    startProcessing,
    resetProcessing,
  };
}

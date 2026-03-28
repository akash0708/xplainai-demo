export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
}

export interface VideoSolution {
  url: string;
  title?: string;
  order?: number;
  description?: string;
}

export interface Resource {
  id: string;
  name: string;
  type: string;
  size: number;
  lastModified: number;
}
export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  videos: VideoSolution[];
  selectedVideoIndex: number;
  videoError: string | null;
  selectedFile?: File | null;
  resources: Resource[];
  createdAt: Date;
  updatedAt: Date;
}

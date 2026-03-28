"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Chat, Message, VideoSolution } from "./types";

interface ChatContextType {
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | null;
  createNewChat: () => string;
  switchToChat: (chatId: string) => void;
  updateCurrentChat: (updates: Partial<Chat>) => void;
  addMessageToCurrentChat: (message: Message) => void;
  updateMessageInCurrentChat: (
    messageIndex: number,
    updates: Partial<Message>,
  ) => void;
  deleteChat: (chatId: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const STORAGE_KEY = "xplain-chats";

export function ChatProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  // Load chats from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedChats = JSON.parse(stored);
        // Convert date strings back to Date objects
        const chatsWithDates = parsedChats.map((chat: any) => ({
          ...chat,
          createdAt: new Date(chat.createdAt),
          updatedAt: new Date(chat.updatedAt),
          messages: (chat.messages || []).map((msg: any) => ({
            ...msg,
            timestamp: msg.timestamp ? new Date(msg.timestamp) : undefined,
          })),
          resources: chat.resources || [],
        }));
        setChats(chatsWithDates);

        // Set current chat to the most recently updated one
        if (chatsWithDates.length > 0) {
          const mostRecent = chatsWithDates.reduce((prev: any, current: any) =>
            prev.updatedAt > current.updatedAt ? prev : current,
          );
          setCurrentChatId(mostRecent.id);
        }
      }
    } catch (error) {
      console.error("Failed to load chats from localStorage:", error);
    }
  }, []);

  // Save chats to localStorage whenever chats change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch (error) {
      console.error("Failed to save chats to localStorage:", error);
    }
  }, [chats]);

  const currentChat = chats.find((chat) => chat.id === currentChatId) || null;

  const createNewChat = (): string => {
    const id = crypto.randomUUID();
    const newChat: Chat = {
      id,
      title: "New Chat",
      messages: [],
      videos: [],
      selectedVideoIndex: 0,
      videoError: null,
      selectedFile: null,
      resources: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setChats((prev) => [newChat, ...prev]);
    setCurrentChatId(id);
    return id;
  };

  const switchToChat = (chatId: string) => {
    setCurrentChatId(chatId);
  };

  const updateCurrentChat = (updates: Partial<Chat>) => {
    if (!currentChatId) return;

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentChatId
          ? { ...chat, ...updates, updatedAt: new Date() }
          : chat,
      ),
    );
  };

  const addMessageToCurrentChat = (message: Message) => {
    if (!currentChatId) return;

    const messageWithTimestamp = { ...message, timestamp: new Date() };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentChatId
          ? {
              ...chat,
              messages: [...chat.messages, messageWithTimestamp],
              updatedAt: new Date(),
              // Generate title from first user message
              title:
                chat.messages.length === 0 && message.role === "user"
                  ? message.content.slice(0, 50) +
                    (message.content.length > 50 ? "..." : "")
                  : chat.title,
            }
          : chat,
      ),
    );
  };

  const updateMessageInCurrentChat = (
    messageIndex: number,
    updates: Partial<Message>,
  ) => {
    if (!currentChatId) return;

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentChatId
          ? {
              ...chat,
              messages: chat.messages.map((msg, idx) => {
                if (idx !== messageIndex) return msg;
                const shouldBumpTimestamp = updates.content !== undefined;
                return {
                  ...msg,
                  ...updates,
                  ...(shouldBumpTimestamp ? { timestamp: new Date() } : {}),
                };
              }),
              updatedAt: new Date(),
            }
          : chat,
      ),
    );
  };

  const deleteChat = (chatId: string) => {
    const remainingChats = chats.filter((chat) => chat.id !== chatId);
    setChats(remainingChats);

    if (currentChatId === chatId) {
      if (remainingChats.length > 0) {
        // Switch to the most recent remaining chat
        const mostRecent = remainingChats.reduce((prev, current) =>
          prev.updatedAt > current.updatedAt ? prev : current,
        );
        setCurrentChatId(mostRecent.id);
      } else {
        // No chats left, create a new one
        const newChatId = createNewChat();
        setCurrentChatId(newChatId);
      }
    }
  };

  const value: ChatContextType = {
    chats,
    currentChatId,
    currentChat,
    createNewChat,
    switchToChat,
    updateCurrentChat,
    addMessageToCurrentChat,
    updateMessageInCurrentChat,
    deleteChat,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
}

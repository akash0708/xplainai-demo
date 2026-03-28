"use client";

import * as React from "react";
import { Sparkles, MessageSquare, Plus, Search, Trash2 } from "lucide-react";

import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useChat } from "@/lib/chat-context";

// Sample chat history data - keeping for fallback
const sampleChatHistory = [
  { id: "1", title: "Quantum Physics Visualization", date: "Today" },
  { id: "2", title: "Machine Learning Concepts", date: "Yesterday" },
  { id: "3", title: "Neural Networks Explained", date: "2 days ago" },
  { id: "4", title: "Blockchain Basics", date: "Last week" },
];

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { chats, currentChatId, createNewChat, switchToChat, deleteChat } =
    useChat();
  const [searchQuery, setSearchQuery] = React.useState("");

  const handleNewChat = () => {
    createNewChat();
  };

  const handleChatSelect = (chatId: string) => {
    switchToChat(chatId);
  };

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation(); // Prevent triggering chat selection
    deleteChat(chatId);
  };

  // Filter chats based on search query
  const filteredChats = React.useMemo(() => {
    if (!searchQuery.trim()) return chats;

    return chats.filter((chat) => {
      // Search in title
      const titleMatch = chat.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      // Search in message content
      const messageMatch = chat.messages.some((message) =>
        message.content.toLowerCase().includes(searchQuery.toLowerCase()),
      );

      return titleMatch || messageMatch;
    });
  }, [chats, searchQuery]);

  // Use real chats if available, otherwise show sample data
  const chatHistory = chats.length > 0 ? filteredChats : sampleChatHistory;

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <Sparkles className="w-6 h-6 text-accent" />
          <span className="font-bold text-lg group-data-[state=collapsed]:hidden">
            XplainAI
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <div className="px-4 py-2">
          <button
            onClick={handleNewChat}
            className="w-full mb-4 px-3 py-2 rounded-md bg-accent/10 hover:bg-accent/20 transition-colors flex items-center gap-2 justify-center border border-accent/20 group-data-[state=collapsed]:w-10 group-data-[state=collapsed]:px-0"
          >
            <Plus className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-accent group-data-[state=collapsed]:hidden">
              New Chat
            </span>
          </button>

          {/* Search Input */}
          {chats.length > 0 && (
            <div className="mb-4 relative group-data-[state=collapsed]:hidden">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent"
              />
            </div>
          )}

          <div className="space-y-1">
            {chatHistory.map((chat) => (
              <div
                key={chat.id}
                className={`group relative w-full text-left px-3 py-2 rounded-md hover:bg-accent/10 transition-colors flex items-start gap-2 ${
                  chat.id === currentChatId
                    ? "bg-accent/20 border border-accent/30"
                    : ""
                }`}
              >
                <button
                  onClick={() => handleChatSelect(chat.id)}
                  className="flex items-start gap-2 flex-1 min-w-0"
                >
                  <MessageSquare className="w-4 h-4 mt-0.5 text-muted-foreground group-hover:text-accent flex-shrink-0" />
                  <div className="flex-1 min-w-0 group-data-[state=collapsed]:hidden">
                    <p className="text-sm font-medium truncate">{chat.title}</p>
                    {/* Show date for real chats */}
                    {chats.length > 0 && "updatedAt" in chat && (
                      <p className="text-xs text-muted-foreground">
                        {new Date(chat.updatedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </button>

                {/* Delete button - only show for real chats */}
                {chats.length > 0 && (
                  <button
                    onClick={(e) => handleDeleteChat(e, chat.id)}
                    className="invisible group-hover:visible p-1 rounded hover:bg-destructive/20 hover:text-destructive transition-all flex-shrink-0 group-data-[state=collapsed]:hidden"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

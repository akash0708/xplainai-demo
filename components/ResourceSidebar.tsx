"use client";

import * as React from "react";
import {
  FileText,
  Image,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Resource } from "@/lib/types";

interface ResourceSidebarProps {
  resources: Resource[];
  onViewResource: (resource: Resource) => void;
  onRemoveResource: (resourceId: string) => void;
}

export default function ResourceSidebar({
  resources,
  onViewResource,
  onRemoveResource,
}: ResourceSidebarProps) {
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <aside
      className={`relative flex flex-col h-full transition-all duration-200 ease-linear border-r border-border bg-sidebar ${
        collapsed ? "w-12" : "w-72"
      }`}
      data-state={collapsed ? "collapsed" : "expanded"}
    >
      <button
        onClick={() => setCollapsed((v) => !v)}
        className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-accent/10"
        aria-label={
          collapsed ? "Expand resource list" : "Collapse resource list"
        }
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>

      {!collapsed ? (
        <div className="h-full overflow-auto p-2 space-y-2">
          <h2 className="text-sm font-semibold px-2 text-sidebar-foreground">
            Resources
          </h2>

          {resources.length === 0 ? (
            <p className="text-xs text-muted-foreground px-2">
              No files uploaded yet.
            </p>
          ) : (
            resources.map((resource) => {
              const Icon =
                resource.type === "application/pdf" ? FileText : Image;
              return (
                <div
                  key={resource.id}
                  className="group rounded-md border border-border bg-card p-2 hover:border-accent/40 hover:bg-accent/10"
                >
                  <div className="flex items-center gap-2 text-sm">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <button
                      onClick={() => onViewResource(resource)}
                      className="text-left flex-1 text-sm font-medium hover:text-accent"
                    >
                      {resource.name}
                    </button>
                    <button
                      onClick={() => onRemoveResource(resource.id)}
                      className="p-1 rounded hover:bg-destructive/20 hover:text-destructive"
                      title="Remove Resource"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{(resource.size / 1024).toFixed(1)} KB</span>
                    <button
                      onClick={() => onViewResource(resource)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent/80"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Open
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="h-full flex items-center justify-center">
          <span className="text-xs text-muted-foreground -rotate-90 origin-center">
            Resources
          </span>
        </div>
      )}
    </aside>
  );
}

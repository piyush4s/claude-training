"use client";

import { Loader2 } from "lucide-react";
import {
  formatToolMessage,
  type ToolInvocationArgs,
} from "./utils/toolMessageFormatter";

interface ToolInvocationData {
  toolCallId: string;
  toolName: string;
  args: ToolInvocationArgs;
  state: "call" | "result" | "partial-call";
  result?: any;
}

interface ToolInvocationProps {
  toolInvocation: ToolInvocationData;
}

export function ToolInvocation({ toolInvocation }: ToolInvocationProps) {
  const { toolName, args, state, result } = toolInvocation;
  const message = formatToolMessage(toolName, args);
  const isComplete = state === "result" && result;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isComplete ? (
        <>
          <div
            className="w-2 h-2 rounded-full bg-emerald-500"
            aria-label="Complete"
          />
          <span className="text-neutral-700">{message}</span>
        </>
      ) : (
        <>
          <Loader2
            className="w-3 h-3 animate-spin text-blue-600"
            aria-label="In progress"
          />
          <span className="text-neutral-700">{message}</span>
        </>
      )}
    </div>
  );
}

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Check, X, Loader2, ChevronDown, ChevronRight, AlertCircle, Wrench
} from "lucide-react";

function statusIcon(status) {
  if (["pending", "running", "in_progress"].includes(status))
    return <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />;
  if (["failed", "error"].includes(status))
    return <X className="w-3.5 h-3.5 text-red-500" />;
  return <Check className="w-3.5 h-3.5 text-green-500" />;
}

function statusLabel(status) {
  const map = {
    pending: "Pendiente", running: "Ejecutando", in_progress: "En progreso",
    completed: "Completado", success: "Éxito", failed: "Falló", error: "Error"
  };
  return map[status] || status;
}

function ToolCallDisplay({ toolCall }) {
  const [expanded, setExpanded] = useState(false);
  const proj = toolCall.display_projection || {};
  const hideDetails = proj.hide_details && proj.details_redacted;

  let parsedResults = null;
  if (toolCall.results) {
    if (typeof toolCall.results === "string") {
      try { parsedResults = JSON.parse(toolCall.results); }
      catch { parsedResults = toolCall.results; }
    } else {
      parsedResults = toolCall.results;
    }
  }

  let parsedArgs = null;
  if (toolCall.arguments_string) {
    try { parsedArgs = JSON.parse(toolCall.arguments_string); }
    catch { parsedArgs = toolCall.arguments_string; }
  }

  const isFailed = ["failed", "error"].includes(toolCall.status) ||
    (typeof parsedResults === "string" && /error|failed/i.test(parsedResults)) ||
    (parsedResults && typeof parsedResults === "object" && parsedResults.success === false);

  const label = isFailed
    ? (proj.error_label || "Error")
    : ["pending", "running", "in_progress"].includes(toolCall.status)
      ? (proj.active_label || statusLabel(toolCall.status))
      : (proj.label || toolCall.name);

  return (
    <div className="mt-2 text-xs border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => !hideDetails && setExpanded(!expanded)}
        className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-muted/50 transition-colors ${hideDetails ? "cursor-default" : "cursor-pointer"}`}
      >
        {hideDetails ? (
          <Wrench className="w-3.5 h-3.5 text-muted-foreground" />
        ) : expanded ? (
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
        )}
        {statusIcon(toolCall.status)}
        <span className="font-medium text-foreground flex-1 text-left">{label}</span>
      </button>
      {expanded && !hideDetails && (
        <div className="px-3 pb-3 space-y-2 bg-muted/30">
          {parsedArgs && (
            <div>
              <p className="text-muted-foreground font-medium mb-1">Parámetros:</p>
              <pre className="bg-background border border-border rounded p-2 overflow-x-auto text-[11px]">
                {JSON.stringify(parsedArgs, null, 2)}
              </pre>
            </div>
          )}
          {parsedResults && (
            <div>
              <p className="text-muted-foreground font-medium mb-1">Resultado:</p>
              <pre className="bg-background border border-border rounded p-2 overflow-x-auto text-[11px]">
                {JSON.stringify(parsedResults, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AgentMessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={isUser ? "flex justify-end" : "flex justify-start"}>
      <div className={`max-w-[85%] ${isUser ? "" : "w-full"}`}>
        {message.content && (
          isUser ? (
            <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-2.5">
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-2.5">
              <ReactMarkdown className="text-sm prose prose-sm dark:prose-invert max-w-none">
                {message.content}
              </ReactMarkdown>
            </div>
          )
        )}
        {message.tool_calls?.map((tc, i) => (
          <ToolCallDisplay key={i} toolCall={tc} />
        ))}
      </div>
    </div>
  );
}
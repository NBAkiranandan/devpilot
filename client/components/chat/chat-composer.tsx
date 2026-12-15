"use client";
import { memo, useState, useLayoutEffect, useRef } from "react";
import { ArrowUp, Square } from "lucide-react";
export const ChatComposer = memo(function ChatComposer({
  streaming,
  onSend,
  onStop,
}: {
  streaming: boolean;
  onSend: (text: string) => Promise<void>;
  onStop: () => void;
}) {
  const [value, setValue] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const node = field.current!;
    // Browsers with field-sizing handle wrapping and viewport changes natively.
    if (CSS.supports("field-sizing", "content")) return;
    let width = 0;
    const resize = () => {
      node.style.height = "auto";
      node.style.height = node.scrollHeight + "px";
    };
    const observer = new ResizeObserver(() => {
      if (width !== node.clientWidth) {
        width = node.clientWidth;
        resize();
      }
    });
    observer.observe(node);
    resize();
    return () => observer.disconnect();
  }, [value]);
  function submit() {
    if (streaming || !value.trim()) return;
    void onSend(value.trim());
    setValue("");
    field.current?.focus();
  }
  return (
    <div className="compose-wrap column">
      <div className="composer">
        <textarea
          ref={field}
          rows={1}
          value={value}
          aria-label="Ask DevPilot"
          placeholder="Ask about your code…"
          title="Enter to send · Shift + Enter for a new line"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing &&
              e.nativeEvent.keyCode !== 229
            ) {
              e.preventDefault();
              submit();
            }
          }}
        />
        {streaming ? (
          <button
            className="stop"
            aria-label="Stop generating"
            onClick={onStop}
          >
            <Square fill="currentColor" />
          </button>
        ) : (
          <button
            aria-label="Send message"
            disabled={!value.trim()}
            onClick={submit}
          >
            <ArrowUp />
          </button>
        )}
      </div>
    </div>
  );
});

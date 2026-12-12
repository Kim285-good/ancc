"use client";

import { useState } from "react";

/** 누르면 text 를 클립보드에 복사합니다. */
export function CopyButton({ text, label = "복사", className = "" }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className={className}
    >
      <span aria-live="polite">{copied ? "복사했습니다 ✓" : label}</span>
    </button>
  );
}

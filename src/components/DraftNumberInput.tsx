"use client";

import React, { useEffect, useState } from "react";

interface DraftNumberInputProps {
  value: number;
  min?: number;
  max?: number;
  onCommit: (nextValue: number) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Allows users to clear digits with Backspace or Select All without mid-typing snap-back,
 * then clamps and commits the validated integer on blur or Enter.
 */
export function DraftNumberInput({
  value,
  min = 0,
  max,
  onCommit,
  ariaLabel,
  className = "",
}: DraftNumberInputProps) {
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const commitDraft = (raw: string) => {
    const trimmed = raw.trim();
    const parsed = parseInt(trimmed, 10);
    if (trimmed === "" || Number.isNaN(parsed)) {
      setDraft(String(value));
      return;
    }
    let clamped = Math.max(min, parsed);
    if (typeof max === "number") {
      clamped = Math.min(max, clamped);
    }
    setDraft(String(clamped));
    onCommit(clamped);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label={ariaLabel}
      value={draft}
      onFocus={(e) => {
        setFocused(true);
        e.target.select();
      }}
      onChange={(e) => {
        const cleaned = e.target.value.replace(/[^\d]/g, "");
        setDraft(cleaned);
        if (cleaned !== "") {
          const parsed = parseInt(cleaned, 10);
          if (!Number.isNaN(parsed) && parsed >= min) {
            const bounded = typeof max === "number" ? Math.min(max, parsed) : parsed;
            onCommit(bounded);
          }
        }
      }}
      onBlur={() => {
        setFocused(false);
        commitDraft(draft);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
}

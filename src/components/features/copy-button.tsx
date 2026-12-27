"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface CopyButtonProps {
  text: string;
  label?: string;
}

export function CopyButton({ text, label = "Copy" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      className="h-8 px-2"
      aria-label={copied ? "Copied" : label}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 mr-1" />
          <span className="text-sm" aria-live="polite">
            Copied
          </span>
        </>
      ) : (
        <>
          <Copy className="h-4 w-4 mr-1" />
          <span className="text-sm">{label}</span>
        </>
      )}
    </Button>
  );
}

"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.4-1.67 4.1-5.5 4.1-3.31 0-6.01-2.74-6.01-6.2S8.69 5.8 12 5.8c1.89 0 3.15.8 3.87 1.5l2.64-2.54C16.82 3.16 14.62 2.2 12 2.2 6.59 2.2 2.2 6.62 2.2 12s4.39 9.8 9.8 9.8c5.66 0 9.41-3.98 9.41-9.58 0-.64-.07-1.13-.16-1.62H12z"
      />
    </svg>
  );
}

export function GoogleButton({
  label,
  loading,
  disabled,
  onClick,
}: {
  label: string;
  loading: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-10 w-full"
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <GoogleIcon />}
      {loading ? "Redirecting to Google..." : label}
    </Button>
  );
}

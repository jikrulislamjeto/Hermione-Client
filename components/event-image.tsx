"use client";

import * as React from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function EventImage({
  src,
  alt,
  className,
  aspectClassName = "aspect-[16/10]",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  aspectClassName?: string;
}) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-primary/10",
        aspectClassName,
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src as string}
          alt={alt}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/15 via-secondary to-accent/40 text-primary">
          <ImageOff className="size-8 opacity-60" aria-hidden="true" />
          <span className="sr-only">{alt}</span>
        </div>
      )}
    </div>
  );
}

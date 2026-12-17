"use client";

import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import { Spinner, cn } from "@splitscale/ferrite";
import { FileViewerFallback } from "@/components/file-viewer";
import { ViewerFullscreenButton, ViewerRotateButton, ViewerToolbar, ViewerToolbarSeparator, ViewerZoomControls } from "@/components/viewer-toolbar";
import { useFileViewer } from "@/hooks/use-file-viewer";
import { useZoomPan } from "@/hooks/use-zoom-pan";
import type { Size } from "@/lib/types/viewer";

type LoadState = "loading" | "ready" | "failed";

export type ImageViewerProps = ComponentProps<"div"> & { alt?: string };

export function ImageViewer({ alt, className, ...props }: ImageViewerProps) {
  const { file } = useFileViewer();
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<Size | null>(null);
  const [load, setLoad] = useState<LoadState>("loading");
  const imageRef = useRef<HTMLImageElement>(null);
  const view = useZoomPan({ frameRef, content });
  const readImage = useCallback((image: HTMLImageElement) => {
    if (image.naturalWidth === 0) return setLoad("failed");
    setContent({ width: image.naturalWidth, height: image.naturalHeight });
    setLoad("ready");
  }, []);

  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete) readImage(image);
  }, [readImage, file.url]);
  const { scale, x, y, rotation } = view.state;

  if (load === "failed") return <FileViewerFallback title="This image could not be loaded" />;

  return (
    <div ref={rootRef} data-slot="image-viewer" className={cn("flex h-full flex-col bg-surface", className)} {...props}>
      <ViewerToolbar aria-label="Image tools">
        <ViewerZoomControls scale={scale} onZoomIn={view.zoomIn} onZoomOut={view.zoomOut} onFit={view.fit} onActualSize={view.actualSize} />
        <ViewerToolbarSeparator />
        <ViewerRotateButton onClick={view.rotateRight} />
        <ViewerFullscreenButton target={() => rootRef.current} />
        {content ? (
          <span className="ml-auto pr-1 text-body-sm text-fg-muted tabular-nums">
            {content.width} x {content.height} px
          </span>
        ) : null}
      </ViewerToolbar>
      <div
        ref={frameRef}
        data-slot="image-viewer-frame"
        tabIndex={0}
        aria-label={`${file.name}, ${Math.round(scale * 100)}% zoom. Use plus and minus to zoom, 0 to fit.`}
        onKeyDown={(event) => {
          const action = { "+": view.zoomIn, "=": view.zoomIn, "-": view.zoomOut, "0": view.fit, r: view.rotateRight }[event.key];
          if (!action) return;
          event.preventDefault();
          action();
        }}
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden bg-[repeating-conic-gradient(var(--frte-surface-hover)_0_25%,transparent_0_50%)] bg-[length:16px_16px] outline-none select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus active:cursor-grabbing"
        {...view.handlers}
      >
        {load === "loading" ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Spinner aria-label="Loading image" />
          </div>
        ) : null}
        <img
          ref={imageRef}
          src={file.url}
          alt={alt ?? file.name}
          draggable={false}
          onLoad={(event) => readImage(event.currentTarget)}
          onError={() => setLoad("failed")}
          className={cn("absolute top-0 left-0 max-w-none origin-top-left", load !== "ready" && "invisible")}
          style={{
            width: content?.width,
            height: content?.height,
            transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rotation}deg)`,
            transformOrigin: content ? `${content.width / 2}px ${content.height / 2}px` : undefined,
          }}
        />
      </div>
    </div>
  );
}

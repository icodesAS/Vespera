"use client";

import { Toaster as SonnerToaster, toast } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-right"
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "!bg-bg-1/95 !backdrop-blur-xl !border !border-border !text-text !rounded-2xl !shadow-[0_8px_32px_rgb(124_92_255/0.2)]",
          title: "!text-text !font-medium",
          description: "!text-muted !text-xs",
          actionButton: "!bg-violet !text-text !rounded-lg",
          cancelButton: "!bg-surface !text-muted !rounded-lg",
          closeButton: "!bg-surface !border-border !text-muted hover:!text-text",
          success: "!border-like/40",
          error: "!border-skip/40",
          warning: "!border-amber/40",
          info: "!border-cyan/40",
        },
      }}
    />
  );
}

export { toast };

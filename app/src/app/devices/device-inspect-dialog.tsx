"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@base-ui/react/button";

import type { DeviceService } from "@marshal/services";
import { btnClass } from "@/utils/styles";
// import { VncScreenHandle } from "react-vnc";
// import { buildBrowserVncWebSocketUrl } from "@/utils/vnc-url";

const VncScreen = dynamic(
  () => import("react-vnc").then((m) => m.VncScreen),
  { ssr: false },
);

type DeviceInspectDialogProps = {
  deviceService: DeviceService;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function formatJobMetadata(metadata: Record<string, unknown>) {
  const rows: { key: string; value: string }[] = [];
  for (const [key, value] of Object.entries(metadata)) {
    rows.push({
      key,
      value:
        typeof value === "object" && value !== null
          ? JSON.stringify(value)
          : String(value),
    });
  }
  return rows;
}

export function DeviceInspectDialog({
  deviceService,
  open,
  onOpenChange,
}: DeviceInspectDialogProps) {
  const { device, loading } = useSnapshot(deviceService.state);
  const [name, setName] = useState(device.name);
  const [description, setDescription] = useState(device.description ?? "");
  const [saveError, setSaveError] = useState<string | null>(null);

  console.log(device);

  useEffect(() => {
    if (!open) return;
    setName(device.name);
    setDescription(device.description ?? "");
    setSaveError(null);
  }, [open, device.name, device.description]);

  const vncUrl = useMemo(() => {
    if (!open || typeof window === "undefined") {
      return null;
    }

    const { hostname, port } = window.location;
    const host = port ? `${hostname}:${port}` : hostname;
    return `ws://${host}/websockify?device_id=${device.id}`;
  }, [open, device]);

  const onSave = useCallback(() => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setSaveError("Name cannot be empty");
      return;
    }
    setSaveError(null);
    deviceService.updateDevice(
      {
        name: trimmedName,
        description: description.trim(),
      },
      {
        onSuccess: () => setSaveError(null),
        onError: (err: unknown) => {
          setSaveError(err instanceof Error ? err.message : String(err));
        },
      },
    );
  }, [deviceService, name, description]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 min-h-dvh bg-black/50 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Popup className="fixed inset-4 flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white text-zinc-900 shadow-xl outline-none transition-[opacity,transform] data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 sm:inset-6 md:inset-8">
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800 sm:px-5">
            <div className="min-w-0">
              <Dialog.Title className="text-lg font-semibold tracking-tight">
                {device.name}
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {device.id}
              </Dialog.Description>
            </div>
            <Dialog.Close
              className={`${btnClass} h-8 shrink-0 px-2 text-xs`}
              type="button"
            >
              Close
            </Dialog.Close>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-0 lg:grid-cols-[minmax(280px,340px)_1fr] lg:divide-x lg:divide-zinc-200 dark:lg:divide-zinc-800">
            <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto p-4 sm:p-5">
              <section className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Device Details
                </h3>
                <label className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                  Name
                  <input
                    className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="off"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                  Description
                  <textarea
                    className="min-h-[88px] rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                  />
                </label>
                {saveError ? (
                  <p className="text-xs text-red-600 dark:text-red-400">{saveError}</p>
                ) : null}
                <div className="flex justify-between gap-2">
                  <Button
                    type="button"
                    className={btnClass}
                    disabled={loading}
                    onClick={onSave}
                  >
                    {loading ? "Saving…" : "Save"}
                  </Button>
                </div>
              </section>

            </aside>

            <main className="flex min-h-[min(50vh,420px)] min-w-0 flex-col gap-2 p-4 sm:p-5 lg:min-h-0">
              <div className="relative flex justify-center items-center min-h-0 flex-1 overflow-scroll rounded-lg border border-zinc-800 bg-black">
                <div style={{ width: "540px", height: "100%", background: "#000" }} >
                  <VncScreen
                    url={vncUrl!}
                    autoConnect={true}
                    retryDuration={1000}
                    clipViewport
                    background="#000000"
                    style={{ width: "540px", height: "960px" }}
                  />
                </div>
              </div>
            </main>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

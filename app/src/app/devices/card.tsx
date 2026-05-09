"use client";

import { useState } from "react";
import { statusTone } from "@/utils/tone";
import type { DeviceService } from "@marshal/services";
import { useSnapshot } from "valtio";
import { Button } from "@base-ui/react/button";
import { btnClass, btnDanger } from "@/utils/styles";
import { useAppContext } from "@/providers/context";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DeviceInspectDialog } from "./device-inspect-dialog";

export function DeviceCard({ deviceService }: { deviceService: DeviceService }) {
  const { deviceManagerService } = useAppContext()!;
  const device = useSnapshot(deviceService.state.device);
  const [inspectOpen, setInspectOpen] = useState(false);

  return (
    <>
      <article className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-950">
        <div className="min-w-0 space-y-2">
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusTone(`status-${device.id}`)}`}
          >
            {device.id}
          </span>
          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {device.name}
          </p>
        </div>
        <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <Button className={btnClass} type="button" onClick={() => setInspectOpen(true)}>
            Inspect
          </Button>
        </div>
      </article>
      <DeviceInspectDialog
        deviceService={deviceService}
        open={inspectOpen}
        onOpenChange={setInspectOpen}
      />
    </>
  );
}
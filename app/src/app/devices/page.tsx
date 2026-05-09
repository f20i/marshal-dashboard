"use client";

import { Button } from "@base-ui/react/button";

import { btnClass } from "@/utils/styles";
import { useAppContext } from "@/providers/context";
import { useEffect, useMemo, useState } from "react";
import { useSnapshot } from "valtio";
import { DeviceCard } from "./card";

export default function Page() {
  const { deviceManagerService } = useAppContext()!;
  const { list } = useSnapshot(deviceManagerService.state);

  const deviceServices = useMemo(() => {
    return list.map((deviceId) => deviceManagerService.deviceServices.get(deviceId)!);
  }, [deviceManagerService.deviceServices, list]);

  useEffect(() => {
    if (list.length === 0) {
      deviceManagerService.fetchDevices({ limit: 100, offset: 0 });
    }
  }, [deviceManagerService, list]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-2">
        <Button
          className={btnClass}
          disabled={false}
          onClick={() => deviceManagerService.fetchDevices({ limit: 100, offset: 0 })}
        >
          Refresh
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {deviceServices.map((deviceService) => (
          <DeviceCard key={deviceService.state.device.id} deviceService={deviceService} />
        ))}
      </div>
    </section>
  );
}

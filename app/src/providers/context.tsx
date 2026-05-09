"use client";

import { createContext, useContext, useMemo } from "react";

import { DeviceManagerService } from "@marshal/services";

export interface AppContextType {
  deviceManagerService: DeviceManagerService;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppContextProvider({ children }: { children: React.ReactNode }) {
  // const sessionService = useMemo(() => SessionService.createService({
  //   apiEndpoint: null,
  //   edgeEndpoint: null,
  // }), []);
  const deviceManagerService = useMemo(() => DeviceManagerService.createService(), []);
  
  return <AppContext.Provider value={{
    deviceManagerService,
  }}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  return useContext(AppContext);
}
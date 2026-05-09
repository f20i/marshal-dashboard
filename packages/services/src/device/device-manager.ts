import { proxy } from 'valtio'
import z from 'zod'
import { DeviceService } from './device'
import { DeviceListSchema } from '@marshal/schemas'
import { device as api } from '@marshal/api'

export interface DeviceManagerServiceState {
  list: string[]
  loading: boolean
}

export class DeviceManagerService {
  state: DeviceManagerServiceState
  deviceServices: Map<string, DeviceService> = new Map()

  constructor() {
    this.state = proxy({
      list: [],
      loading: false,
    })
  }

  static createService() {
    return new DeviceManagerService()
  }

  subscribe = z.function({
    input: [],
    output: z.void()
  })
  .implement(() => {
    // Reserved for future real-time subscription wiring.
  })

  fetchDevices = z.function({
    input: [
      z.object({
        limit: z.number().optional().default(100),
        offset: z.number().optional().default(0),
      }),
      z.object({
        onSuccess: z.function().input(z.void()).output(z.void()).optional(),
        onError: z.function().input(z.any()).output(z.void()).optional(),
      }).optional(),
    ],
    output: z.void()
  })
  .implement((params, options) => {
    this.state.loading = true;
    (async () => {
      try {
        const devices = await api.getDevices({
          limit: params.limit,
          offset: params.offset,
        })
        const result = DeviceListSchema.parse(devices)

        for (const device of result.items) {
          this.deviceServices.set(device.id, DeviceService.createService(device))
        }

        if (params.offset > 0) {
          this.state.list = [...this.state.list, ...result.items.map((browser) => browser.id)]
        } else {
          this.state.list = result.items.map((browser) => browser.id)
        }
        options?.onSuccess?.()
      } catch (error) {
        console.error(error);
        options?.onError?.(error)
      } finally {
        this.state.loading = false
      }
    })()
  })
}
import { proxy } from 'valtio'
import { DeviceSchema, type Device } from '@marshal/schemas'
import z from 'zod'
import { device as api } from '@marshal/api'

export interface DeviceServiceState {
  device: Device
  loading: boolean
  launchLoading: boolean
  terminateLoading: boolean
}

export class DeviceService {
  state: DeviceServiceState

  constructor(device: Device) {
    this.state = proxy({
      device,
      loading: false,
      launchLoading: false,
      terminateLoading: false,
    })
  }

  static createService(device: Device) {
    return new DeviceService(device)
  }

  updateDevice = z.function({
    input: [
      z.object({
        name: z.string().optional(),
        description: z.string().optional(),
      }),
      z.object({
        onSuccess: z.function().optional(),
        onError: z.function().input(z.any()).optional(),
      }).optional(),
    ],
  })
  .implement((params, options) => {
    if (this.state.loading) {
      return
    }
    this.state.loading = true;
    (async () => {
      try {
        const device = await api.updateDevice({
          deviceId: this.state.device.id,
          name: params.name ?? this.state.device.name,
          description: params.description ?? this.state.device.description,
        })
        if (!device) {
          throw new Error('Failed to update device')
        }
        this.state.device = DeviceSchema.parse(device)
        options?.onSuccess?.()
      } catch (error) {
        options?.onError?.(error)
      } finally {
        this.state.loading = false
      }
    })()
  })
}
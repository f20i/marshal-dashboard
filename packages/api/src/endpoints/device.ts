import { request } from '../request'
import { DeviceList, Device } from '@marshal/schemas'

export const device = {
  getDevices: async <T extends DeviceList>(params: {
    limit: number
    offset: number
  }): Promise<T> => {
    return request<T>('GET', '/api/v1/devices', {
      limit: params.limit,
      offset: params.offset,
    })
  },
  getDevice: async <T extends Device>(params: {
    deviceId: string
  }): Promise<T> => {
    return request<T>('GET', `/api/v1/devices/${params.deviceId}`)
  },
  updateDevice: async <T extends Device>(params: {
    deviceId: string
    name: string | null
    description: string | null
  }): Promise<T> => {
    return request<T>('PATCH', `/api/v1/devices/${params.deviceId}`, {}, params)
  },
}
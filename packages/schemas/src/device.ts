import { z } from 'zod'

export const DeviceSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  metadata: z.record(z.string(), z.any()),
  created_at: z.string(),
  updated_at: z.string(),
  deleted_at: z.string().nullable(),
}).transform((data) => {
  return {
    id: data.id,
    name: data.name,
    description: data.description,
    metadata: data.metadata,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    deletedAt: data.deleted_at,
  }
})

export const DeviceListSchema = z.object({
  items: z.array(DeviceSchema),
  total: z.number(),
})

export type Device = z.infer<typeof DeviceSchema>
export type DeviceList = z.infer<typeof DeviceListSchema>
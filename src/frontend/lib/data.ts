import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Package, Project, Service, SiteSetting } from '@/backend/payload-types'

export const getPayloadClient = cache(() => getPayload({ config }))

export const getSettings = cache(async (): Promise<SiteSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 0 })
})

export const getServices = cache(async (department?: Service['department']): Promise<Service[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'services',
    where: department ? { department: { equals: department } } : undefined,
    sort: 'order',
    limit: 100,
    depth: 0,
  })
  return res.docs
})

export const getPackages = cache(async (category?: Package['category']): Promise<Package[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'packages',
    where: category ? { category: { equals: category } } : undefined,
    sort: 'order',
    limit: 100,
    depth: 0,
  })
  return res.docs
})

export const getProjects = cache(async (opts: { featured?: boolean } = {}): Promise<Project[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'projects',
    where: opts.featured ? { featured: { equals: true } } : undefined,
    sort: 'order',
    limit: 100,
    depth: 1,
  })
  return res.docs
})

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'projects',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return res.docs[0] ?? null
})

export { deptLabel, formatUSD } from './format'

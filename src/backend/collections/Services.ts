import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { departmentOptions, orderField, slugField } from './fields'

export const iconOptions = [
  'server',
  'globe',
  'container',
  'wrench',
  'search',
  'migrate',
  'bot',
  'library',
  'plug',
  'workflow',
  'document',
  'cog',
] as const

export const Services: CollectionConfig = {
  slug: 'services',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'department', 'order', 'updatedAt'],
    group: 'Catalogue',
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    {
      name: 'department',
      type: 'select',
      required: true,
      options: departmentOptions,
      admin: { position: 'sidebar' },
    },
    orderField,
    {
      name: 'icon',
      type: 'select',
      defaultValue: 'cog',
      options: iconOptions.map((v) => ({ label: v, value: v })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: { description: 'One or two sentences shown on service cards.' },
    },
    {
      name: 'deliverables',
      type: 'array',
      labels: { singular: 'Deliverable', plural: 'Deliverables' },
      fields: [{ name: 'item', type: 'text', required: true }],
    },
  ],
}

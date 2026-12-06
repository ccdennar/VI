import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { orderField, slugField } from './fields'

export const Packages: CollectionConfig = {
  slug: 'packages',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'introPrice', 'standardPrice', 'billing'],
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
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Infrastructure', value: 'infrastructure' },
        { label: 'AI & Automation', value: 'ai' },
        { label: 'Combined', value: 'combined' },
      ],
      admin: { position: 'sidebar' },
    },
    orderField,
    {
      name: 'highlighted',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Visually emphasise this package.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'introPrice',
          label: 'Introductory price (USD)',
          type: 'number',
          required: true,
          min: 0,
        },
        {
          name: 'standardPrice',
          label: 'Standard price (USD)',
          type: 'number',
          min: 0,
          admin: { description: 'Optional. Shown struck through next to the introductory price.' },
        },
        {
          name: 'billing',
          type: 'select',
          required: true,
          defaultValue: 'one-time',
          options: [
            { label: 'One-time', value: 'one-time' },
            { label: 'Monthly', value: 'monthly' },
          ],
        },
      ],
    },
    { name: 'summary', type: 'textarea' },
    {
      name: 'features',
      type: 'array',
      fields: [{ name: 'item', type: 'text', required: true }],
    },
  ],
}

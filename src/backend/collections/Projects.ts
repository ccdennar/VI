import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access'
import { orderField, slugField } from './fields'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'department', 'isSample', 'featured', 'updatedAt'],
    group: 'Content',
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
      options: [
        { label: 'Infrastructure', value: 'infrastructure' },
        { label: 'AI & Automation', value: 'ai' },
        { label: 'Integrated', value: 'integrated' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'isSample',
      label: 'Sample / reference engagement',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description:
          'Keep ticked for illustrative scopes. Untick only for real, delivered client work. A "Sample" badge is shown on the site while ticked.',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Show on the home page.' },
    },
    orderField,
    {
      type: 'row',
      fields: [
        { name: 'client', type: 'text', admin: { description: 'Client name or sector descriptor.' } },
        { name: 'industry', type: 'text' },
        { name: 'duration', type: 'text', admin: { description: 'e.g. "2 weeks"' } },
      ],
    },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'challenge', type: 'textarea' },
    { name: 'approach', type: 'textarea' },
    { name: 'outcome', type: 'textarea' },
    {
      name: 'highlights',
      type: 'array',
      admin: { description: 'Short scope facts, e.g. label "Containers", value "6 services".' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'value', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'stack',
      type: 'array',
      fields: [{ name: 'name', type: 'text', required: true }],
    },
  ],
}

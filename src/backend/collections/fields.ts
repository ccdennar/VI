import type { Field } from 'payload'

/** Lower-case, URL-safe slug from any string. */
export const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

/** Slug field that auto-fills from another field when left empty. */
export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: `Used in the URL. Leave empty to generate it from "${from}".`,
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return toSlug(value)
        const source = data?.[from]
        return typeof source === 'string' ? toSlug(source) : value
      },
    ],
  },
})

export const orderField: Field = {
  name: 'order',
  type: 'number',
  defaultValue: 10,
  admin: { position: 'sidebar', description: 'Lower numbers appear first.' },
}

export const departmentOptions = [
  { label: 'Department 01 — Infrastructure Engineering', value: 'infrastructure' },
  { label: 'Department 02 — AI & Intelligent Automation', value: 'ai' },
]

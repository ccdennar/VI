import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '../access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: { group: 'Administration' },
  access: { read: anyone, update: authenticated },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            { name: 'companyName', type: 'text', defaultValue: 'Veritas Imperium', required: true },
            {
              name: 'tagline',
              type: 'text',
              defaultValue: 'Where Integrity Meets Innovation.',
              required: true,
            },
            {
              name: 'pillars',
              type: 'text',
              defaultValue: 'Integrity. Intelligence. Authority.',
            },
            {
              name: 'availability',
              type: 'text',
              defaultValue: 'Now accepting new engagements',
              admin: { description: 'Short status line shown in the header and hero.' },
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'email', type: 'email', defaultValue: 'info@veritasimperium.com', required: true },
            { name: 'phone', type: 'text' },
            { name: 'location', type: 'text', defaultValue: 'Remote-first · Serving clients worldwide' },
            { name: 'responseTime', type: 'text', defaultValue: 'Replies within one business day' },
            {
              name: 'socials',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: ['LinkedIn', 'GitHub', 'X', 'YouTube'].map((v) => ({
                        label: v,
                        value: v.toLowerCase(),
                      })),
                    },
                    { name: 'url', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Legal & pricing notes',
          fields: [
            {
              name: 'pricingNote',
              type: 'textarea',
              defaultValue:
                'Prices in USD. Packages are starting scopes, not unlimited service commitments. Each proposal defines limits for revisions, integrations, usage, support hours, hosting and third-party API charges.',
            },
            {
              name: 'combinedNote',
              type: 'textarea',
              defaultValue:
                'Illustrative launch packages. Hosting, model usage, domain registration and other external costs are additional. Production readiness and ongoing support are scoped separately.',
            },
          ],
        },
      ],
    },
  ],
}

import type { CollectionConfig } from 'payload'

import { authenticated } from '../access'

const escape = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string,
  )

/**
 * Contact-form submissions. Created by the public contact form through a
 * server action (Local API), so REST/GraphQL creation stays locked to admins.
 */
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'company', 'status', 'createdAt'],
    group: 'Sales',
    description: 'Messages submitted through the website contact form.',
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Proposal sent', value: 'proposal' },
        { label: 'Won', value: 'won' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'internalNotes', type: 'textarea', admin: { position: 'sidebar' } },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'company', type: 'text' },
        { name: 'phone', type: 'text' },
      ],
    },
    {
      name: 'interests',
      type: 'text',
      hasMany: true,
      admin: { description: 'Packages or services selected on the form.' },
    },
    {
      name: 'estimate',
      label: 'Indicative estimate (USD, introductory pricing)',
      type: 'number',
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'budget',
          type: 'select',
          options: [
            { label: 'Under $500', value: 'lt500' },
            { label: '$500 – $2,000', value: '500-2000' },
            { label: '$2,000 – $5,000', value: '2000-5000' },
            { label: '$5,000+', value: 'gt5000' },
            { label: 'Not sure yet', value: 'unsure' },
          ],
        },
        {
          name: 'timeline',
          type: 'select',
          options: [
            { label: 'As soon as possible', value: 'asap' },
            { label: 'Within a month', value: 'month' },
            { label: 'This quarter', value: 'quarter' },
            { label: 'Just exploring', value: 'exploring' },
          ],
        },
      ],
    },
    { name: 'message', type: 'textarea', required: true },
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create' || !process.env.SMTP_HOST) return doc
        try {
          await req.payload.sendEmail({
            to: process.env.NOTIFY_EMAIL || 'info@veritasimperium.com',
            replyTo: doc.email,
            subject: `New inquiry — ${doc.name}${doc.company ? ` (${doc.company})` : ''}`,
            html: `
              <h2>New website inquiry</h2>
              <p><strong>Name:</strong> ${escape(doc.name)}<br/>
              <strong>Email:</strong> ${escape(doc.email)}<br/>
              <strong>Company:</strong> ${escape(doc.company)}<br/>
              <strong>Interests:</strong> ${escape((doc.interests || []).join(', '))}<br/>
              <strong>Estimate:</strong> ${doc.estimate ? `$${doc.estimate}` : '—'}<br/>
              <strong>Budget:</strong> ${escape(doc.budget)} · <strong>Timeline:</strong> ${escape(doc.timeline)}</p>
              <p>${escape(doc.message).replace(/\n/g, '<br/>')}</p>`,
          })
        } catch (err) {
          req.payload.logger.error({ err, msg: 'Inquiry notification email failed' })
        }
        return doc
      },
    ],
  },
}

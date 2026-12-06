'use server'

import { headers } from 'next/headers'

import { getPayloadClient } from '@/frontend/lib/data'

export type ContactState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  errors?: Partial<Record<'name' | 'email' | 'message', string>>
}

const BUDGETS = ['lt500', '500-2000', '2000-5000', 'gt5000', 'unsure'] as const
const TIMELINES = ['asap', 'month', 'quarter', 'exploring'] as const

// Simple in-memory rate limit: 5 submissions per IP per 10 minutes.
const hits = new Map<string, number[]>()
function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 5
}

const str = (v: FormDataEntryValue | null, max: number) => String(v ?? '').trim().slice(0, max)

export async function submitInquiry(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot — real visitors never fill this hidden field.
  if (str(formData.get('website'), 200)) return { status: 'success' }

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  if (rateLimited(ip)) {
    return { status: 'error', message: 'Too many submissions. Please wait a few minutes or email us directly.' }
  }

  const name = str(formData.get('name'), 120)
  const email = str(formData.get('email'), 200)
  const company = str(formData.get('company'), 160)
  const phone = str(formData.get('phone'), 60)
  const message = str(formData.get('message'), 5000)
  const budget = str(formData.get('budget'), 40)
  const timeline = str(formData.get('timeline'), 40)
  const interestSlugs = formData.getAll('interests').map((v) => String(v).slice(0, 120)).slice(0, 20)

  const errors: ContactState['errors'] = {}
  if (name.length < 2) errors.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email address.'
  if (message.length < 10) errors.message = 'Please tell us a little more (at least 10 characters).'
  if (Object.keys(errors).length) return { status: 'error', errors, message: 'Please check the highlighted fields.' }

  try {
    const payload = await getPayloadClient()

    // Resolve selected packages server-side so the estimate cannot be tampered with.
    let interests: string[] = []
    let estimate = 0
    if (interestSlugs.length) {
      const pkgs = await payload.find({
        collection: 'packages',
        where: { slug: { in: interestSlugs } },
        limit: 50,
        depth: 0,
      })
      interests = pkgs.docs.map((p) => p.name)
      estimate = pkgs.docs.reduce((sum, p) => sum + (p.introPrice || 0), 0)
    }

    await payload.create({
      collection: 'inquiries',
      data: {
        name,
        email,
        company: company || undefined,
        phone: phone || undefined,
        message,
        interests,
        estimate: estimate || undefined,
        budget: (BUDGETS as readonly string[]).includes(budget) ? (budget as (typeof BUDGETS)[number]) : undefined,
        timeline: (TIMELINES as readonly string[]).includes(timeline)
          ? (timeline as (typeof TIMELINES)[number])
          : undefined,
        status: 'new',
      },
    })

    return { status: 'success' }
  } catch (err) {
    console.error('Inquiry submission failed', err)
    return { status: 'error', message: 'Something went wrong on our side. Please email us directly.' }
  }
}

import type { Metadata } from 'next'
import React from 'react'

import { AssistantDemo } from '@/frontend/components/site/AssistantDemo'
import { DepartmentPage } from '@/frontend/components/site/DepartmentPage'
import { getPackages, getServices, getSettings } from '@/frontend/lib/data'

export const metadata: Metadata = {
  title: 'AI & Intelligent Automation',
  description:
    'Website AI assistants, private knowledge assistants, AI API integration, n8n and Python workflow automation, and document intelligence for growing businesses.',
}

export default async function AiPage() {
  const [settings, services, packages] = await Promise.all([
    getSettings(),
    getServices('ai'),
    getPackages('ai'),
  ])

  return (
    <DepartmentPage
      dept="ai"
      number="02"
      name="AI & Intelligent Automation"
      headline={
        <>
          Intelligence, <em>put to work.</em>
        </>
      }
      intro="Practical AI that answers your customers, searches your documents and automates repetitive work — grounded in your approved information, connected to the tools you already use, and built with people in the loop."
      visual={<AssistantDemo />}
      demoTitle={
        <>
          Answers you can <em>trace and trust.</em>
        </>
      }
      demoText="Our assistants answer from the content you approve, show where each answer came from, and hand the conversation to your team the moment a person is needed."
      demoPoints={['Grounded in your approved documents', 'Source shown with every answer', 'Automatic hand-off to a human', 'Conversation logs for weekly review', 'Usage limits keep costs predictable']}
      services={services}
      packages={packages}
      pricingNote={`${settings.pricingNote ?? ''} AI model usage (API) charges are billed by the provider and are not included in package prices.`.trim()}
      standardsTitle={
        <>
          Responsible AI, <em>by design.</em>
        </>
      }
      standardsLede="Useful AI is trustworthy AI. Every assistant and automation we build follows these principles."
      standards={[
        { icon: 'library', title: 'Approved knowledge only', text: 'Assistants answer from content you have reviewed and approved — not from guesswork.' },
        { icon: 'document', title: 'Answers with sources', text: 'Where possible, responses cite the document they came from so they can be checked.' },
        { icon: 'user', title: 'Human hand-off', text: 'Clear escalation to a person whenever a question is sensitive, uncertain or outside scope.' },
        { icon: 'shield', title: 'Your data stays yours', text: 'Access controls, minimal data retention and private deployment options for sensitive material.' },
        { icon: 'eye', title: 'Transparent usage costs', text: 'Usage limits and monitoring so model costs stay predictable — no surprise invoices.' },
        { icon: 'workflow', title: 'Review before automation', text: 'Automations include human approval points wherever a mistake would be costly.' },
      ]}
      faq={[
        { q: 'Which AI models do you work with?', a: 'We integrate leading commercial model APIs and open-source models that can be self-hosted. We recommend a model based on your quality, privacy and budget requirements.' },
        { q: 'Are AI usage costs included in the package price?', a: 'No. Model usage is billed by the AI provider based on how much the assistant is used. We set usage limits and help you estimate monthly costs before launch.' },
        { q: 'Will the assistant make things up?', a: 'We design assistants to answer only from your approved content, to say when they do not know, and to hand off to a person. No AI system is perfect, so we test thoroughly and review logs after launch.' },
        { q: 'Can my documents stay private?', a: 'Yes. For sensitive material we can deploy the knowledge assistant on infrastructure you control, with access limited to your staff — a natural fit with our Infrastructure department.' },
        { q: 'What is n8n and why do you use it?', a: 'n8n is a workflow automation platform that can be self-hosted. It lets us connect your tools visually, with Python for anything custom, while keeping workflows understandable and owned by you.' },
      ]}
    />
  )
}

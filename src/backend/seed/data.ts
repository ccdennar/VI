/**
 * Starter content. Loaded automatically the first time the app boots with an
 * empty database (see src/seed/index.ts), or on demand with `npm run seed`.
 * Everything here is editable afterwards in the admin panel at /admin.
 */

type Dept = 'infrastructure' | 'ai'

export const services: {
  title: string
  department: Dept
  icon: string
  summary: string
  deliverables: string[]
}[] = [
  // ── Department 01 — Infrastructure Engineering ─────────────────────────
  {
    title: 'Linux Server Administration',
    department: 'infrastructure',
    icon: 'server',
    summary:
      'Hardened Ubuntu and Debian servers configured to a documented baseline: users, permissions, SSH and firewall done properly from day one.',
    deliverables: ['Ubuntu & Debian', 'User & group management', 'SSH key-only access', 'Firewall (UFW / nftables)'],
  },
  {
    title: 'Web Server Deployment',
    department: 'infrastructure',
    icon: 'globe',
    summary:
      'Production-grade Nginx or Apache with automatic HTTPS, sensible caching and security headers, so your site is fast and trusted.',
    deliverables: ['Nginx & Apache', "HTTPS via Let's Encrypt", 'Reverse proxy', 'Security headers'],
  },
  {
    title: 'Docker Deployment',
    department: 'infrastructure',
    icon: 'container',
    summary:
      'Applications packaged into containers and orchestrated with Docker Compose, giving you reproducible, portable deployments.',
    deliverables: ['Dockerfiles', 'Docker Compose stacks', 'Volumes & networks', 'Restart policies'],
  },
  {
    title: 'Server Maintenance',
    department: 'infrastructure',
    icon: 'wrench',
    summary:
      'Ongoing care for your servers: patching, monitoring and verified backups, with a monthly report on what was done.',
    deliverables: ['Security updates', 'Uptime monitoring', 'Automated backups', 'Monthly report'],
  },
  {
    title: 'Infrastructure Troubleshooting',
    department: 'infrastructure',
    icon: 'search',
    summary:
      'Methodical diagnosis of outages, slowdowns and misconfigurations, followed by a fix and a written root-cause summary.',
    deliverables: ['Log analysis', 'Root-cause diagnosis', 'Remediation', 'Incident summary'],
  },
  {
    title: 'Server Migration',
    department: 'infrastructure',
    icon: 'migrate',
    summary:
      'Planned moves of applications and data between servers or providers, with rehearsal, cut-over and rollback planning.',
    deliverables: ['Migration plan', 'Data transfer', 'DNS cut-over', 'Rollback plan'],
  },

  // ── Department 02 — AI & Intelligent Automation ────────────────────────
  {
    title: 'AI Customer Assistants',
    department: 'ai',
    icon: 'bot',
    summary:
      'Website support assistants that answer common questions from your approved content and hand off to a human when needed.',
    deliverables: ['Website chat widget', 'Approved answers only', 'Human hand-off', 'Conversation logs'],
  },
  {
    title: 'Private Knowledge Assistants',
    department: 'ai',
    icon: 'library',
    summary:
      'Search and question your company documents in plain language, with answers that cite the source they came from.',
    deliverables: ['Document ingestion', 'Semantic search', 'Source citations', 'Access controls'],
  },
  {
    title: 'AI API Integration',
    department: 'ai',
    icon: 'plug',
    summary:
      'Connect your existing applications to leading AI models through clean, secure and cost-aware API integrations.',
    deliverables: ['Model selection', 'Secure API keys', 'Usage limits', 'Error handling'],
  },
  {
    title: 'Workflow Automation',
    department: 'ai',
    icon: 'workflow',
    summary:
      'Repetitive processes turned into reliable automated workflows using n8n, Python and the APIs of the tools you already use.',
    deliverables: ['n8n workflows', 'Python scripts', 'API connections', 'Run monitoring'],
  },
  {
    title: 'Document Intelligence',
    department: 'ai',
    icon: 'document',
    summary:
      'Extract structured data from invoices, forms and reports, and produce concise summaries of long documents.',
    deliverables: ['Data extraction', 'Summarisation', 'Classification', 'Export to your systems'],
  },
  {
    title: 'AI Business Automation',
    department: 'ai',
    icon: 'cog',
    summary:
      'End-to-end automation of repetitive business tasks, combining AI judgement with rule-based steps and human review.',
    deliverables: ['Process mapping', 'AI-assisted steps', 'Human review points', 'Time-saved tracking'],
  },
]

export const packages: {
  name: string
  category: 'infrastructure' | 'ai' | 'combined'
  introPrice: number
  standardPrice?: number
  billing: 'one-time' | 'monthly'
  highlighted?: boolean
  summary: string
  features: string[]
}[] = [
  // Infrastructure
  {
    name: 'Server Health Assessment',
    category: 'infrastructure',
    introPrice: 49,
    standardPrice: 99,
    billing: 'one-time',
    summary: 'A structured review of one server’s security, performance and backup posture.',
    features: ['Security & update audit', 'Resource and service review', 'Backup check', 'Written findings report'],
  },
  {
    name: 'Basic Linux Setup',
    category: 'infrastructure',
    introPrice: 99,
    standardPrice: 199,
    billing: 'one-time',
    summary: 'A fresh Ubuntu or Debian server, hardened and ready for applications.',
    features: ['OS configuration', 'Users & SSH keys', 'Firewall rules', 'Automatic security updates'],
  },
  {
    name: 'Docker Deployment',
    category: 'infrastructure',
    introPrice: 149,
    standardPrice: 299,
    billing: 'one-time',
    highlighted: true,
    summary: 'Your application containerised and running with Docker Compose.',
    features: ['Docker & Compose install', 'Up to 3 services', 'Persistent volumes', 'Deployment notes'],
  },
  {
    name: 'Server Maintenance',
    category: 'infrastructure',
    introPrice: 99,
    standardPrice: 199,
    billing: 'monthly',
    summary: 'Ongoing patching, monitoring and backups for one server.',
    features: ['Monthly patching', 'Uptime monitoring', 'Backup verification', 'Monthly report'],
  },
  // AI
  {
    name: 'Basic AI Chatbot',
    category: 'ai',
    introPrice: 149,
    standardPrice: 299,
    billing: 'one-time',
    summary: 'A focused chatbot answering FAQs from your approved content.',
    features: ['Up to 25 FAQ topics', 'Website embed', 'Branded styling', 'Basic testing'],
  },
  {
    name: 'Website AI Assistant',
    category: 'ai',
    introPrice: 249,
    standardPrice: 499,
    billing: 'one-time',
    highlighted: true,
    summary: 'A fuller website assistant trained on your pages and documents.',
    features: ['Knowledge from site & docs', 'Lead capture', 'Human hand-off', 'Conversation logs'],
  },
  {
    name: 'Business Workflow Automation',
    category: 'ai',
    introPrice: 199,
    standardPrice: 499,
    billing: 'one-time',
    summary: 'One business process automated end to end.',
    features: ['Process mapping', 'n8n or Python build', 'Up to 3 integrations', 'Run monitoring'],
  },
  {
    name: 'Private Document Assistant',
    category: 'ai',
    introPrice: 349,
    standardPrice: 799,
    billing: 'one-time',
    summary: 'Ask questions of your internal documents, privately.',
    features: ['Document ingestion', 'Cited answers', 'Access controls', 'Admin handover'],
  },
  {
    name: 'AI Maintenance',
    category: 'ai',
    introPrice: 79,
    standardPrice: 149,
    billing: 'monthly',
    summary: 'Keep your assistant accurate, monitored and up to date.',
    features: ['Content refreshes', 'Quality review', 'Usage monitoring', 'Monthly report'],
  },
  // Combined
  {
    name: 'Infrastructure Starter',
    category: 'combined',
    introPrice: 199,
    billing: 'one-time',
    summary: 'A secure web server foundation, ready to host your site or application.',
    features: ['Linux server setup', 'Nginx configuration', 'HTTPS configuration', 'Basic server health report'],
  },
  {
    name: 'AI Business Starter',
    category: 'combined',
    introPrice: 299,
    billing: 'one-time',
    summary: 'Your first website AI assistant, deployed and handed over.',
    features: ['Basic website AI assistant', 'Approved knowledge-base content', 'Basic deployment', 'Testing and handover'],
  },
  {
    name: 'Intelligent Infrastructure',
    category: 'combined',
    introPrice: 599,
    billing: 'one-time',
    highlighted: true,
    summary: 'Both departments, one engagement: the server and the intelligence that runs on it.',
    features: [
      'Linux server deployment',
      'Docker-based application hosting',
      'AI assistant integration',
      'Basic monitoring and backup configuration',
      'Technical documentation',
    ],
  },
]

export const projects: {
  title: string
  department: 'infrastructure' | 'ai' | 'integrated'
  featured: boolean
  client: string
  industry: string
  duration: string
  summary: string
  challenge: string
  approach: string
  outcome: string
  highlights: { label: string; value: string }[]
  stack: string[]
}[] = [
  {
    title: 'Hardened Web Platform for a Professional Services Firm',
    department: 'infrastructure',
    featured: true,
    client: 'Sample engagement',
    industry: 'Professional services',
    duration: '1 week',
    summary:
      'A reference scope: migrating a WordPress site from shared hosting to a hardened Ubuntu VPS with Nginx, HTTPS and automated backups.',
    challenge:
      'Slow shared hosting, no backups the team could verify, and SSH access shared by password between several people.',
    approach:
      'Provision a fresh Ubuntu LTS server, apply a security baseline (key-only SSH, firewall, unattended upgrades), containerise the site with Docker Compose behind Nginx, issue certificates automatically and schedule off-site backups.',
    outcome:
      'A documented, reproducible server the firm owns, with individual access per person, restore-tested backups and a monitoring alert path.',
    highlights: [
      { label: 'Scope', value: 'Single VPS' },
      { label: 'Backups', value: 'Daily, off-site' },
      { label: 'Access', value: 'Key-only SSH' },
    ],
    stack: ['Ubuntu LTS', 'Nginx', 'Docker Compose', "Let's Encrypt", 'UFW', 'restic'],
  },
  {
    title: 'Support Assistant for an Online Retailer',
    department: 'ai',
    featured: true,
    client: 'Sample engagement',
    industry: 'E-commerce',
    duration: '2 weeks',
    summary:
      'A reference scope: a website assistant answering shipping, returns and sizing questions from approved policy content, with hand-off to the support inbox.',
    challenge:
      'A small team answering the same handful of questions by email every day, with slow replies during peak season.',
    approach:
      'Collect and approve the source content, build a retrieval-based assistant that answers only from that content, add a clear human hand-off, and log conversations for weekly review.',
    outcome:
      'Customers get instant answers to routine questions, and the team receives only the conversations that genuinely need a person.',
    highlights: [
      { label: 'Knowledge', value: 'Approved policies' },
      { label: 'Hand-off', value: 'Support inbox' },
      { label: 'Review', value: 'Weekly logs' },
    ],
    stack: ['LLM API', 'Vector search', 'Next.js widget', 'n8n'],
  },
  {
    title: 'Private Document Search for an Engineering Consultancy',
    department: 'integrated',
    featured: true,
    client: 'Sample engagement',
    industry: 'Engineering',
    duration: '3 weeks',
    summary:
      'A reference scope: a self-hosted knowledge assistant over internal reports and specifications, deployed on the client’s own server.',
    challenge:
      'Years of project reports spread across shared drives, with no practical way to find past decisions or reuse prior work.',
    approach:
      'Deploy a Docker-based stack on a dedicated Linux server, ingest approved document folders, enable cited answers and restrict access to staff accounts.',
    outcome:
      'Staff can ask questions in plain language and jump straight to the source paragraph, on infrastructure the consultancy controls.',
    highlights: [
      { label: 'Hosting', value: 'Client-owned' },
      { label: 'Answers', value: 'With citations' },
      { label: 'Access', value: 'Staff only' },
    ],
    stack: ['Debian', 'Docker', 'PostgreSQL + pgvector', 'Python', 'Nginx'],
  },
  {
    title: 'Invoice Processing Automation',
    department: 'ai',
    featured: false,
    client: 'Sample engagement',
    industry: 'Logistics',
    duration: '10 days',
    summary:
      'A reference scope: extracting key fields from supplier invoices and pushing them into accounting software with a human approval step.',
    challenge: 'Invoices arriving by email in many formats, typed into accounting software by hand.',
    approach:
      'Watch the invoices mailbox with n8n, extract fields with a document model, validate totals with rules, and route anything uncertain to a person for approval.',
    outcome: 'Routine invoices flow through with a single click of approval; exceptions are flagged with a reason.',
    highlights: [
      { label: 'Trigger', value: 'Email inbox' },
      { label: 'Review', value: 'Human approval' },
      { label: 'Output', value: 'Accounting API' },
    ],
    stack: ['n8n', 'Python', 'Document AI', 'REST APIs'],
  },
  {
    title: 'Zero-Downtime Server Migration',
    department: 'infrastructure',
    featured: false,
    client: 'Sample engagement',
    industry: 'SaaS',
    duration: '1 week',
    summary:
      'A reference scope: moving a containerised application and its database to a new provider with rehearsed cut-over and rollback.',
    challenge: 'An ageing server nearing end-of-life, with no tested process to move it.',
    approach:
      'Rebuild the stack on the new host with Docker Compose, replicate data, rehearse the cut-over, lower DNS TTLs in advance and keep the old host ready for rollback.',
    outcome: 'A planned, low-risk move with a written runbook the team can reuse.',
    highlights: [
      { label: 'Method', value: 'Rehearsed cut-over' },
      { label: 'Safety', value: 'Rollback ready' },
      { label: 'Docs', value: 'Runbook' },
    ],
    stack: ['Docker Compose', 'PostgreSQL', 'rsync', 'Cloudflare DNS'],
  },
  {
    title: 'Monitored Automation Server',
    department: 'integrated',
    featured: false,
    client: 'Sample engagement',
    industry: 'Marketing agency',
    duration: '1 week',
    summary:
      'A reference scope: a self-hosted n8n instance on a hardened server, with backups, monitoring and a first set of AI-assisted workflows.',
    challenge: 'Automation spread across several paid SaaS tools, with rising costs and no central view.',
    approach:
      'Deploy n8n with Docker behind Nginx and HTTPS, add uptime monitoring and nightly backups, then rebuild the three most-used automations on it.',
    outcome: 'One owned automation platform with clear monitoring, ready for further workflows.',
    highlights: [
      { label: 'Platform', value: 'Self-hosted n8n' },
      { label: 'Monitoring', value: 'Uptime alerts' },
      { label: 'Workflows', value: '3 migrated' },
    ],
    stack: ['Ubuntu', 'Docker', 'n8n', 'Nginx', 'Uptime Kuma'],
  },
]

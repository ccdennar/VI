import type { Metadata } from 'next'
import React from 'react'

import { DepartmentPage } from '@/frontend/components/site/DepartmentPage'
import { TerminalPanel } from '@/frontend/components/site/TerminalPanel'
import { getPackages, getServices, getSettings } from '@/frontend/lib/data'

export const metadata: Metadata = {
  title: 'Infrastructure Engineering',
  description:
    'Linux server administration, Nginx and Apache deployment, Docker, server maintenance, troubleshooting and migration — delivered to a documented security baseline.',
}

export default async function InfrastructurePage() {
  const [settings, services, packages] = await Promise.all([
    getSettings(),
    getServices('infrastructure'),
    getPackages('infrastructure'),
  ])

  return (
    <DepartmentPage
      dept="infrastructure"
      number="01"
      name="Infrastructure Engineering"
      headline={
        <>
          Servers that are <em>secure by default.</em>
        </>
      }
      intro="We build and look after the Linux infrastructure your business runs on — Ubuntu and Debian servers, Nginx and Apache, Docker and Compose — configured to a documented baseline and handed over in full."
      visual={<TerminalPanel />}
      demoTitle={
        <>
          From blank server <em>to production.</em>
        </>
      }
      demoText="Every build follows the same documented sequence: secure access, lock down the network, deploy in containers, enforce HTTPS and verify backups. Nothing is skipped, and everything is written down."
      demoPoints={['Key-only SSH from the first login', 'Firewall with only required ports open', 'Containerised with Docker Compose', 'HTTPS and security headers enforced', 'Off-site backups, restore-tested']}
      services={services}
      packages={packages}
      pricingNote={settings.pricingNote}
      standardsTitle={
        <>
          The baseline <em>every server receives.</em>
        </>
      }
      standardsLede="Whatever the size of the engagement, these practices are non-negotiable."
      standards={[
        { icon: 'key', title: 'Key-only SSH', text: 'Password logins disabled, root login restricted and individual keys for every person with access.' },
        { icon: 'shield', title: 'Firewall & least privilege', text: 'Only required ports open. Services run as dedicated users with the minimum permissions they need.' },
        { icon: 'cog', title: 'Automatic security updates', text: 'Unattended security patches, with scheduled windows for anything that requires a restart.' },
        { icon: 'layers', title: 'Tested, off-site backups', text: 'Automated backups stored away from the server — and restore-tested, because untested backups are hopes.' },
        { icon: 'eye', title: 'Monitoring & alerts', text: 'Uptime, disk and certificate expiry monitored, with alerts that reach a person before customers notice.' },
        { icon: 'document', title: 'Written documentation', text: 'A clear record of what was installed, where configs live and how to recover — yours to keep.' },
      ]}
      faq={[
        { q: 'Which operating systems do you support?', a: 'We specialise in Ubuntu LTS and Debian stable. Other distributions can be scoped on request.' },
        { q: 'Do you provide the server or hosting?', a: 'You keep ownership of your hosting account (for example DigitalOcean, Hetzner, AWS or Linode). We can recommend a provider and size the server for you; hosting costs are paid directly to the provider.' },
        { q: 'Will I have full access to everything you set up?', a: 'Yes. All credentials, keys and configuration are documented and handed over. Nothing is locked to us.' },
        { q: 'What does “Server maintenance” include each month?', a: 'Security patching, uptime monitoring, backup verification and a short monthly report for one server, within the support hours defined in your proposal. Emergency work outside that scope is quoted separately.' },
        { q: 'Can you fix a server that is already having problems?', a: 'Yes — start with the Server Health Assessment or contact us for troubleshooting. We diagnose first, explain what we found, and agree the fix before changing anything.' },
      ]}
    />
  )
}

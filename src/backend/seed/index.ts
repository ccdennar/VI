import type { Payload } from 'payload'

import { packages, projects, services } from './data'

/**
 * Inserts starter content. Skips any collection that already has documents,
 * so it is safe to run more than once.
 */
export async function seed(payload: Payload): Promise<void> {
  const { totalDocs: serviceCount } = await payload.count({ collection: 'services' })
  if (serviceCount === 0) {
    payload.logger.info('Seeding services…')
    for (const [i, s] of services.entries()) {
      await payload.create({
        collection: 'services',
        data: {
          title: s.title,
          department: s.department,
          icon: s.icon as never,
          summary: s.summary,
          order: i + 1,
          deliverables: s.deliverables.map((item) => ({ item })),
        },
      })
    }
  }

  const { totalDocs: packageCount } = await payload.count({ collection: 'packages' })
  if (packageCount === 0) {
    payload.logger.info('Seeding packages…')
    for (const [i, p] of packages.entries()) {
      await payload.create({
        collection: 'packages',
        data: {
          name: p.name,
          category: p.category,
          introPrice: p.introPrice,
          standardPrice: p.standardPrice,
          billing: p.billing,
          highlighted: Boolean(p.highlighted),
          summary: p.summary,
          order: i + 1,
          features: p.features.map((item) => ({ item })),
        },
      })
    }
  }

  const { totalDocs: projectCount } = await payload.count({ collection: 'projects' })
  if (projectCount === 0) {
    payload.logger.info('Seeding sample projects…')
    for (const [i, p] of projects.entries()) {
      await payload.create({
        collection: 'projects',
        data: {
          ...p,
          isSample: true,
          order: i + 1,
          stack: p.stack.map((name) => ({ name })),
        },
      })
    }
  }
}

/** Manual seed: `npm run seed` */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seed } from './index'

const payload = await getPayload({ config })
await seed(payload)
payload.logger.info('Seed complete.')
process.exit(0)

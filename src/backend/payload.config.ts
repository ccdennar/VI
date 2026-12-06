import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Inquiries } from './collections/Inquiries'
import { Media } from './collections/Media'
import { Packages } from './collections/Packages'
import { Projects } from './collections/Projects'
import { Services } from './collections/Services'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { migrations } from './migrations'
import { seed } from './seed'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
      importMapFile: path.resolve(dirname, '../app/(payload)/admin/importMap.js'),
    },
    meta: {
      titleSuffix: ' — Veritas Imperium',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' }],
    },
    components: {
      graphics: {
        Logo: '/admin/Logo#Logo',
        Icon: '/admin/Logo#Icon',
      },
    },
  },
  collections: [Services, Packages, Projects, Inquiries, Media, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URL || 'file:./veritas.db' },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Apply pending migrations automatically when the app boots in production.
    prodMigrations: migrations,
  }),
  // Email notifications for new inquiries are sent only when SMTP is configured.
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || 'info@veritasimperium.com',
        defaultFromName: 'Veritas Imperium',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  cors: [serverURL],
  csrf: [serverURL],
  sharp,
  onInit: async (payload) => {
    if (process.env.SEED_ON_INIT === 'false') return
    try {
      await seed(payload)
    } catch (err) {
      payload.logger.error({ err, msg: 'Starter content seed failed' })
    }
  },
})

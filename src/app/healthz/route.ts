import { getPayloadClient } from '@/frontend/lib/data'

export const dynamic = 'force-dynamic'

/**
 * Health check for Docker, Komodo and uptime monitors.
 * Returns 200 when the app is up and the database answers; 503 otherwise.
 */
export async function GET() {
  const started = Date.now()
  try {
    const payload = await getPayloadClient()
    await payload.count({ collection: 'services' })
    return Response.json(
      {
        status: 'ok',
        version: process.env.APP_VERSION || 'dev',
        uptime: Math.round(process.uptime()),
        dbLatencyMs: Date.now() - started,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch {
    return Response.json({ status: 'error' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}

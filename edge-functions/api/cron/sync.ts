import { syncEnv, type EdgeOneEnv } from '../../env.ts'
import { edgeOneSnapshotKey } from '../../../worker/snapshot.ts'
import { readSnapshot, synchronize } from '../../../worker/snapshot.ts'
import { channels } from '../../../shared/downloads.ts'

const lastAttemptKey = 'edgeone_sync_attempt'
const minimumInterval = 23 * 60 * 60 * 1000

interface Context {
  request: Request
  env?: EdgeOneEnv
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } })

  try {
    const storageEnv = syncEnv(env)
    const lastAttempt = await storageEnv.DOWNLOADS.get(lastAttemptKey, 'text')
    const lastAttemptAt = typeof lastAttempt === 'string' ? Date.parse(lastAttempt) : NaN
    if (Number.isFinite(lastAttemptAt) && Date.now() - lastAttemptAt < minimumInterval) {
      return new Response(null, { status: 204 })
    }

    await storageEnv.DOWNLOADS.put(lastAttemptKey, new Date().toISOString())
    const previous = await readSnapshot(storageEnv, edgeOneSnapshotKey)
    await synchronize(storageEnv, fetch, edgeOneSnapshotKey)
    const current = await readSnapshot(storageEnv, edgeOneSnapshotKey)
    const updated = channels.some(channel => current.channels[channel]?.checkedAt !== previous.channels[channel]?.checkedAt)
    if (!updated) return new Response('Sync failed', { status: 503 })
    return new Response(null, { status: 204 })
  } catch {
    console.error('downloads_edgeone_sync_failed')
    return new Response('Sync failed', { status: 503 })
  }
}

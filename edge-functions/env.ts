import type { DownloadEnv, SnapshotStorage, SyncEnv } from '../worker/env.ts'

// EdgeOne injects KV bindings as globals; the env fallback keeps handlers unit-testable.
declare const DOWNLOADS: SnapshotStorage | undefined

export type EdgeOneEnv = Partial<SyncEnv> & Record<string, unknown>

function boundStorage(env: EdgeOneEnv): SnapshotStorage | undefined {
  return typeof DOWNLOADS === 'undefined' ? env.DOWNLOADS : DOWNLOADS
}

export function downloadEnv(env: EdgeOneEnv = {}): DownloadEnv {
  const storage = boundStorage(env)
  if (!storage) throw new Error('EdgeOne DOWNLOADS KV binding is not configured')
  return { ...env, DOWNLOADS: storage } as DownloadEnv
}

export function syncEnv(env: EdgeOneEnv = {}): SyncEnv {
  return downloadEnv(env) as SyncEnv
}

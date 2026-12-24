import type { ChannelVariables } from '../shared/downloads.ts'

export interface SnapshotStorage {
  get(key: string, type: 'json' | 'text'): Promise<unknown>
  put(key: string, value: string): Promise<void>
}

export interface DownloadEnv extends ChannelVariables {
  DOWNLOADS: SnapshotStorage
}

export interface ReleaseTokens {
  GITHUB_TOKEN?: string
  GITEE_TOKEN?: string
  GITCODE_TOKEN?: string
}

export interface SyncEnv extends DownloadEnv, ReleaseTokens {}

export interface Env extends SyncEnv {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

export interface ScheduledContext {
  waitUntil(promise: Promise<unknown>): void
}

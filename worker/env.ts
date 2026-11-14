import type { ChannelVariables } from '../shared/downloads.ts'

export interface SnapshotStorage {
  get(key: string, type: 'json'): Promise<unknown>
  put(key: string, value: string): Promise<void>
}

export interface Env extends ChannelVariables {
  DOWNLOADS: SnapshotStorage
  ASSETS: { fetch(request: Request): Promise<Response> }
  GITHUB_TOKEN?: string
  GITEE_TOKEN?: string
  GITCODE_TOKEN?: string
}

export interface ScheduledContext {
  waitUntil(promise: Promise<unknown>): void
}

import { targets, type Channel, type DownloadSnapshot } from '../shared/downloads.ts'
import { assetFilename, repositories } from '../shared/sources.ts'
import type { Env } from '../worker/env.ts'

export function releasePayload(channel: Channel, version = '2.1.1') {
  const repository = repositories[channel]
  return {
    tag_name: `v${version}`,
    published_at: '2026-11-13T07:10:54Z',
    prerelease: false,
    draft: false,
    assets: targets.map(target => ({
      name: assetFilename(target, version),
      browser_download_url: `${repository.origin}/${repository.path}/releases/download/v${version}/${assetFilename(target, version)}`,
      type: 'attach',
      size: 12345,
    })),
  }
}

export function gitcodeWebRelease(version = '2.1.1') {
  const payload = releasePayload('gitcode', version)
  return {
    tag_name: payload.tag_name,
    release_status: 2,
    created_at: payload.published_at,
    assets: { links: payload.assets.map(asset => ({
      name: asset.name,
      url: `https://gitcode.com/${repositories.gitcode.webPath}/releases/download/${payload.tag_name}/${asset.name}`,
      external: false,
      attachment_id: '123',
      size_bytes: asset.size,
    })) },
  }
}

export function giteePage(version = '2.1.1') {
  const payload = releasePayload('gitee', version)
  return {
    release: {
      tag: { name: payload.tag_name },
      release: {
        created_at: payload.published_at,
        is_prerelease: false,
        attach_files: payload.assets.map(asset => ({ name: asset.name, cli_download_url: asset.browser_download_url, censor_failed: false })),
      },
    },
  }
}

export function environment(saved: unknown = null) {
  const writes: DownloadSnapshot[] = []
  const env: Env = {
    DOWNLOADS: {
      async get() { return saved },
      async put(_key, value) { saved = JSON.parse(value); writes.push(saved as DownloadSnapshot) },
    },
    ASSETS: { async fetch() { return new Response('<!doctype html><html lang="zh-CN"><title>Title</title><meta name="description" content="Description"><!--site-bootstrap--><div id="app"></div></html>', { headers: { ETag: 'old', 'Content-Type': 'text/html' } }) } },
  }
  return { env, writes }
}

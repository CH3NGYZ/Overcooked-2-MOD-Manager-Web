import assert from 'node:assert/strict'
import { test } from 'node:test'
import { channels, compareVersions, defaultChannelOrder, downloadEntryPath, downloadPath, latestVersion, parseChannelOrder, preferredChannel, resolveChannelOrder } from '../shared/downloads.ts'
import { initialDownloads } from '../shared/initial-downloads.ts'
import { isOfficialDownload } from '../shared/sources.ts'

test('channel variables accept only a complete, distinct channel order', () => {
  assert.deepEqual(parseChannelOrder(' GITHUB ,GitCode,gitee ', channels.slice()), ['github', 'gitcode', 'gitee'])
  for (const invalid of ['', 'github', 'github,gitcode,github', 'github,gitcode,gitee,other', 'github,gitcode,other']) {
    assert.throws(() => parseChannelOrder(invalid, channels.slice()))
  }
  const invalidNames: string[] = []
  assert.deepEqual(resolveChannelOrder({ DOWNLOAD_CHANNEL_ORDER_ZH_CN: 'bad', DOWNLOAD_CHANNEL_ORDER_DEFAULT: '' }, name => invalidNames.push(name)), defaultChannelOrder)
  assert.equal(invalidNames.length, 2)
  assert.deepEqual(resolveChannelOrder({ DOWNLOAD_CHANNEL_ORDER_ZH_CN: 'gitcode,gitee,github' }).zhCN, ['gitcode', 'gitee', 'github'])
})

test('Chinese defaults to Gitee, other languages to GitHub when versions match', () => {
  for (const target of ['windows-x64', 'macos-arm64', 'macos-x64'] as const) {
    assert.equal(preferredChannel(initialDownloads, target, defaultChannelOrder.zhCN), 'gitee')
    assert.equal(preferredChannel(initialDownloads, target, defaultChannelOrder.default), 'github')
  }
})

test('recommendation prefers an up-to-date mirror and preserves old downloads', () => {
  const snapshot = structuredClone(initialDownloads)
  snapshot.channels.gitee!.version = '2.0.9'
  assert.equal(preferredChannel(snapshot, 'macos-arm64', defaultChannelOrder.zhCN), 'gitcode')
  snapshot.channels.gitcode!.version = '2.1.0'
  assert.equal(preferredChannel(snapshot, 'macos-arm64', defaultChannelOrder.zhCN), 'github')
  delete snapshot.channels.github!.assets['macos-arm64']
  assert.equal(preferredChannel(snapshot, 'macos-arm64', defaultChannelOrder.zhCN), 'gitee')
  delete snapshot.channels.gitee!.assets['macos-arm64']
  delete snapshot.channels.gitcode!.assets['macos-arm64']
  assert.equal(preferredChannel(snapshot, 'macos-arm64', defaultChannelOrder.zhCN), undefined)
})

test('official release sets the baseline and numeric versions compare correctly', () => {
  assert.ok(compareVersions('2.10.1', '2.9.9') > 0)
  assert.equal(compareVersions('2.1.1', '2.1.1'), 0)
  for (const channel of channels) assert.equal(initialDownloads.channels[channel]?.tag, 'v2.6.5')
  const snapshot = structuredClone(initialDownloads)
  snapshot.channels.gitcode!.version = '3.0.0'
  assert.equal(latestVersion(snapshot), '2.6.5')
  delete snapshot.channels.github
  assert.equal(latestVersion(snapshot), '3.0.0')
})

test('only exact official attachment paths can be stored as download destinations', () => {
  for (const channel of channels) {
    const release = initialDownloads.channels[channel]!
    const asset = release.assets['windows-x64']!
    assert.equal(isOfficialDownload(channel, asset.url, release.tag, asset.name), true)
    for (const url of [asset.url.replace('https:', 'http:'), `${asset.url}?token=secret`, `${asset.url}#hash`, asset.url.replace('releases/download', 'releases/latest/download'), asset.url.replace(`_${release.version}_`, '_0.0.0_'), asset.url.replace(new URL(asset.url).hostname, 'attacker.example')]) {
      assert.equal(isOfficialDownload(channel, url, release.tag, asset.name), false, url)
    }
  }
  assert.equal(downloadPath('macos-arm64', 'gitcode', 'zh-CN'), '/download/macos-arm64/gitcode?lang=zh-CN')
  assert.equal(downloadPath('macos-arm64', 'latest', 'zh-CN'), '/download/macos-arm64/latest?lang=zh-CN')
})

test('only Windows download links open a thank-you page with the selected channel and language', () => {
  assert.equal(downloadEntryPath('windows-x64', 'latest', 'zh-TW'), '/thanks?channel=latest&lang=zh-TW&start=1')
  for (const channel of channels) {
    assert.equal(downloadEntryPath('windows-x64', channel, 'zh-TW'), `/thanks?channel=${channel}&lang=zh-TW&start=1`)
    for (const target of ['macos-arm64', 'macos-x64'] as const) {
      assert.equal(downloadEntryPath(target, channel, 'ja'), downloadPath(target, channel, 'ja'))
    }
  }
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { detectLocale, locales, requestLocale } from '../shared/locale.ts'
import { messages, translate } from '../shared/messages/index.ts'
import { generalMessages } from '../shared/messages/general.ts'
import { downloadMessages } from '../shared/messages/download.ts'
import { featureMessages } from '../shared/messages/features.ts'
import { privacyMessages } from '../shared/messages/privacy.ts'
import { detectPlatform } from '../shared/platform.ts'

test('all message keys cover the manager’s 12 languages with matching placeholders and no duplicates', () => {
  assert.deepEqual(locales, ['en', 'de', 'fr', 'it', 'ko', 'es-ES', 'zh-CN', 'zh-TW', 'ru', 'ja', 'pl', 'pt-BR'])
  const domains = [generalMessages, downloadMessages, featureMessages, privacyMessages]
  assert.equal(Object.keys(messages).length, domains.reduce((total, domain) => total + Object.keys(domain).length, 0))
  for (const [key, table] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(table).sort(), locales.slice().sort(), key)
    const parameters = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()
    for (const locale of locales) {
      assert.ok(table[locale].trim(), `${key}:${locale}`)
      assert.deepEqual(parameters(table[locale]), parameters(table.en), `${key}:${locale}`)
    }
  }
  assert.equal(translate('zh-CN', 'hero.title'), '专为《胡闹厨房2》设计，使用超便捷。')
  assert.equal(translate('en', 'download.alternatives', { platform: 'Windows' }), 'Alternative Windows downloads')
})

test('browser language detection handles Chinese scripts and regions and unsupported languages', () => {
  const cases = [
    [['zh-CN'], 'zh-CN'], [['zh_SG'], 'zh-CN'], [['zh-Hans'], 'zh-CN'],
    [['zh-Hant'], 'zh-TW'], [['zh-HK'], 'zh-TW'], [['zh-TW'], 'zh-TW'], [['zh-MO'], 'zh-TW'],
    [['ja-JP'], 'ja'], [['ko-KR'], 'ko'], [['en-GB'], 'en'], [['de-AT'], 'de'], [['fr-CA'], 'fr'],
    [['it-IT'], 'it'], [['es-MX'], 'es-ES'], [['pt-PT'], 'pt-BR'], [['pt_BR'], 'pt-BR'], [['ru-RU'], 'ru'], [['pl-PL'], 'pl'],
    [['nl-NL', 'fr'], 'fr'], [['nl'], 'en'], [[], 'en'],
  ] as const
  for (const [languages, expected] of cases) assert.equal(detectLocale(languages), expected)
})

test('server language negotiation respects q values, disabled languages and explicit choices', () => {
  assert.equal(requestLocale(new Request('https://example.com/', { headers: { 'Accept-Language': 'en;q=0.3,ja-JP;q=1,zh-CN;q=0' } })), 'ja')
  assert.equal(requestLocale(new Request('https://example.com/?lang=pt-BR', { headers: { 'Accept-Language': 'zh-CN' } })), 'pt-BR')
  assert.equal(requestLocale(new Request('https://example.com/', { headers: { 'Accept-Language': 'es-MX;q=0.8,de-DE;q=0.3' } })), 'es-ES')
  assert.equal(requestLocale(new Request('https://example.com/?lang=invalid', { headers: { 'Accept-Language': 'zh-HK' } })), 'zh-TW')
})

test('platform detection keeps iPadOS and mobile clients out of the Mac download default', () => {
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }), 'windows')
  assert.equal(detectPlatform({ userAgentData: { platform: 'Windows' } }), 'windows')
  assert.equal(detectPlatform({ platform: 'MacIntel', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' }), 'macos')
  assert.equal(detectPlatform({ platform: 'MacIntel', maxTouchPoints: 5 }), 'other')
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' }), 'other')
  assert.equal(detectPlatform({ userAgentData: { platform: 'Android', mobile: true } }), 'other')
  assert.equal(detectPlatform({ userAgent: 'X11; Linux x86_64' }), 'other')
  assert.equal(detectPlatform({}), 'other')
})

import type { Locale } from '../locale.ts'
import { generalMessages } from './general.ts'
import { downloadMessages } from './download.ts'
import { featureMessages } from './features.ts'
import { privacyMessages } from './privacy.ts'

export const messages = { ...generalMessages, ...downloadMessages, ...featureMessages, ...privacyMessages }
export type MessageKey = keyof typeof messages

export function translate(locale: Locale, key: MessageKey, parameters: Record<string, string> = {}): string {
  return messages[key][locale].replace(/\{(\w+)\}/g, (placeholder: string, name: string) => parameters[name] ?? placeholder)
}

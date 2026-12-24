import type { Example } from './types'

export function kana(marked: string): string {
  return marked.replace(/\{[^{}|]+\|([^{}|]+)\}/g, '$1')
    .replace(/[ァ-ヶ]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0x60))
}

export function example(jp: string, vi: string): Example {
  return { jp, vi, reading: kana(jp) }
}

export function keywords(entries: readonly (readonly [string, string, string])[]) {
  return entries.map(([jp, reading, vi]) => ({ jp, reading, vi }))
}

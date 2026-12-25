import { useEffect, useState } from 'react'

const WORD_TYPES: Record<string, string> = {
  n: 'noun',
  v: 'verb',
  a: 'adjective',
  d: 'adverb',
  p: 'preposition',
  // "x" marks numbers, greetings and the like, which go without a label.
}

type Meanings = Record<string, string>

// Loads in the background as the game opens, so it's ready by the first result.
// If it can't load, results simply show without a meaning.
const loading: Promise<Meanings> = import('../data/meanings.json').then(
  (file) => file.default,
  () => ({}),
)

/** Each entry in meanings.json is one letter for the word type, then the meaning. */
export function useMeaning(word: string) {
  const [meanings, setMeanings] = useState<Meanings>({})

  useEffect(() => {
    let active = true
    void loading.then((loaded) => {
      if (active) setMeanings(loaded)
    })
    return () => {
      active = false
    }
  }, [])

  const entry = meanings[word]
  return entry ? { type: WORD_TYPES[entry[0]], text: entry.slice(1) } : null
}

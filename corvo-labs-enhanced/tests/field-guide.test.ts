import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { CHAPTERS, getVisibleChapters, numberWord } from '../src/app/(letterpress)/blog/chapters'

/**
 * Field Guide index: chapter definitions, hiding of empty lines and the
 * H1 number word that follows the count of lines actually shown.
 */

const root = process.cwd()
const read = (rel: string) => readFileSync(path.join(root, rel), 'utf8')

describe('field guide chapters', () => {
  it('appends the enrollment and product lines after the original five', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual([
      'evals',
      'editorial',
      'ai',
      'perf',
      'studio',
      'enrollment',
      'product',
    ])
    const byId = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]))
    expect(byId.enrollment.headline).toBe('Where do patients stop?')
    expect(byId.product.headline).toBe('What should we build, and who decides?')
  })

  it('has no sketch for the new lines rather than a made-up path', () => {
    const byId = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]))
    expect(byId.enrollment.sketch).toBeUndefined()
    expect(byId.product.sketch).toBeUndefined()
  })

  it('lets posts name the new chapters in the blog type', () => {
    const source = read('src/lib/blog.ts')
    expect(source).toContain("'enrollment'")
    expect(source).toContain("'product'")
  })
})

describe('field guide visible chapters', () => {
  it('shows only the five original lines when the new ones have no posts', () => {
    const posts = ['evals', 'editorial', 'ai', 'perf', 'studio'].map((chapter) => ({ chapter }))
    const visible = getVisibleChapters(posts)
    expect(visible).toHaveLength(5)
    expect(visible.map((c) => c.id)).not.toContain('enrollment')
    expect(visible.map((c) => c.id)).not.toContain('product')
  })

  it('adds a line as soon as it has one post, keeping definition order', () => {
    const posts = [{ chapter: 'enrollment' }, { chapter: 'evals' }, { chapter: '' }]
    expect(getVisibleChapters(posts).map((c) => c.id)).toEqual(['evals', 'enrollment'])
  })

  it('shows nothing for an empty post list', () => {
    expect(getVisibleChapters([])).toEqual([])
  })
})

describe('field guide number word', () => {
  it('spells one through ten as capitalised words', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(numberWord)).toEqual([
      'One',
      'Two',
      'Three',
      'Four',
      'Five',
      'Six',
      'Seven',
      'Eight',
      'Nine',
      'Ten',
    ])
  })

  it('falls back to digits past ten', () => {
    expect(numberWord(11)).toBe('11')
  })
})

describe('field guide page', () => {
  const page = read('src/app/(letterpress)/blog/page.tsx')

  it('derives the H1 count from the visible lines and stays a server component', () => {
    expect(page).toContain('numberWord(lineCount)')
    expect(page).not.toContain('Five lines')
    expect(page).not.toContain("'use client'")
  })

  it('page and island select visible lines with the same helper', () => {
    const island = read('src/app/(letterpress)/blog/FieldGuide.tsx')
    expect(page).toContain('getVisibleChapters(')
    expect(island).toContain('getVisibleChapters(')
    // The island must not fall back to the full list, or an empty line
    // could render while the H1 still counts only the visible ones.
    expect(island).not.toMatch(/\bCHAPTERS\b/)
  })
})

import { describe, it, expect } from 'vitest'
import {
  formatDate,
  truncate,
  getInitials,
  slugify,
  formatCurrency,
  formatSalaryRange,
  parseJsonSafe
} from '../../src/lib/utils'

describe('Utility Functions', () => {
  describe('formatDate', () => {
    it('returns default placeholder for null or undefined dates', () => {
      expect(formatDate(null)).toBe('—')
      expect(formatDate(undefined)).toBe('—')
    })

    it('formats a date string or Date object correctly', () => {
      const dateStr = '2026-06-02T12:00:00.000Z'
      expect(formatDate(dateStr, 'yyyy-MM-dd')).toBe('2026-06-02')
    })
  })

  describe('truncate', () => {
    it('truncates strings longer than maxLength', () => {
      expect(truncate('Hello World', 5)).toBe('Hello…')
    })

    it('returns original string if within maxLength', () => {
      expect(truncate('Hello', 10)).toBe('Hello')
    })
  })

  describe('getInitials', () => {
    it('returns initials for full name', () => {
      expect(getInitials('Shahebaaz Sajid Kazi')).toBe('SS')
      expect(getInitials('John Doe')).toBe('JD')
    })
  })

  describe('slugify', () => {
    it('converts names to slugs correctly', () => {
      expect(slugify('Google Software Engineer')).toBe('google-software-engineer')
      expect(slugify('React & TypeScript Developer')).toBe('react-typescript-developer')
    })
  })

  describe('formatCurrency', () => {
    it('returns placeholder for null or undefined amounts', () => {
      expect(formatCurrency(null)).toBe('—')
      expect(formatCurrency(undefined)).toBe('—')
    })

    it('formats currency with commas and symbols', () => {
      expect(formatCurrency(1200000, 'INR')).toContain('12,00,000')
    })
  })

  describe('formatSalaryRange', () => {
    it('returns Not specified if min and max are not provided', () => {
      expect(formatSalaryRange(null, null)).toBe('Not specified')
    })

    it('returns ranges correctly', () => {
      expect(formatSalaryRange(1200000, 1800000, 'INR')).toContain('12,00,000')
      expect(formatSalaryRange(1200000, 1800000, 'INR')).toContain('18,00,000')
    })
  })

  describe('parseJsonSafe', () => {
    it('returns fallback on invalid JSON', () => {
      expect(parseJsonSafe('invalid-json', { a: 1 })).toEqual({ a: 1 })
    })

    it('parses valid JSON string or returns object directly', () => {
      expect(parseJsonSafe('{"x": 10}', {})).toEqual({ x: 10 })
      expect(parseJsonSafe({ y: 20 }, {})).toEqual({ y: 20 })
    })
  })
})

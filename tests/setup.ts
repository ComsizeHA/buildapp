import { vi } from 'vitest'

// Only load testing-library/jest-dom if we're in jsdom environment
if (typeof window !== 'undefined') {
  import('@testing-library/jest-dom')
}

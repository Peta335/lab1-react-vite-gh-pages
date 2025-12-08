import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Переопределяем глобальный fetch для тестов
globalThis.fetch = vi.fn()

import '@testing-library/jest-dom'
import { vi } from 'vitest'
import { waitFor } from '@testing-library/react'

// Создаём глобальный объект jest для совместимости с кодом написанным под Jest
declare global {
  // eslint-disable-next-line no-var
  var jest: any
  var fireEvent: any
}

globalThis.jest = {
  fn: vi.fn,
  clearAllMocks: vi.clearAllMocks,
}

// Переопределяем глобальный fetch
globalThis.fetch = vi.fn()

// Оборачиваем fireEvent.click в waitFor для совместимости
const originalFireEvent = require('@testing-library/react').fireEvent
if (originalFireEvent && originalFireEvent.click) {
  const originalClick = originalFireEvent.click
  originalFireEvent.click = async (element: any) => {
    originalClick(element)
    // Даём время для обновления состояния
    await new Promise(resolve => setTimeout(resolve, 10))
  }
}
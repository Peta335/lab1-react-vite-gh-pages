import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PostsTable from './PostsTable'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import '@testing-library/jest-dom'

// Мокируем fetch
global.fetch = vi.fn()

const mockPosts = Array.from({ length: 100 }, (_, index) => ({
  userId: 1,
  id: index + 1,
  title: `Post ${index + 1}`,
  body: `This is the body of post ${index + 1}. Lorem ipsum dolor sit amet.`,
}))

describe('PostsTable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render loading state initially', () => {
    ;(global.fetch as any).mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                json: async () => mockPosts,
              }),
            100
          )
        )
    )

    render(<PostsTable />)
    expect(screen.getByText('Загрузка постов...')).toBeInTheDocument()
  })

  it('should render first 10 posts on initial load', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockPosts,
    })

    render(<PostsTable />)

    await waitFor(() => {
      expect(screen.getByText('Post 1')).toBeInTheDocument()
      expect(screen.getByText('Post 10')).toBeInTheDocument()
    })

    // Проверяем, что постов со страницы 2 нет
    expect(screen.queryByText('Post 11')).not.toBeInTheDocument()
  })

  it('should display posts 11-20 after clicking "Вперед" button', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockPosts,
    })

    const user = userEvent.setup()
    render(<PostsTable />)

    // Ждём загрузки первой страницы
    await waitFor(() => {
      expect(screen.getByText('Post 1')).toBeInTheDocument()
    })

    // Проверяем первую страницу
    expect(screen.getByText('Post 1')).toBeInTheDocument()
    expect(screen.getByText('Post 10')).toBeInTheDocument()
    expect(screen.queryByText('Post 11')).not.toBeInTheDocument()

    // Кликаем на кнопку "Вперед"
    const nextButton = screen.getByRole('button', { name: /Вперед/i })
    await user.click(nextButton)

    // Проверяем вторую страницу
    await waitFor(() => {
      expect(screen.getByText('Post 11')).toBeInTheDocument()
      expect(screen.getByText('Post 20')).toBeInTheDocument()
    })

    // Проверяем, что постов с первой страницы больше нет
    expect(screen.queryByText('Post 1')).not.toBeInTheDocument()
    expect(screen.queryByText('Post 10')).not.toBeInTheDocument()
  })

  it('should disable "Назад" button on first page', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockPosts,
    })

    render(<PostsTable />)

    await waitFor(() => {
      expect(screen.getByText('Post 1')).toBeInTheDocument()
    })

    const backButton = screen.getByRole('button', { name: /Назад/i })
    expect(backButton).toBeDisabled()
  })

  it('should navigate between pages correctly', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockPosts,
    })

    const user = userEvent.setup()
    render(<PostsTable />)

    await waitFor(() => {
      expect(screen.getByText('Post 1')).toBeInTheDocument()
    })

    const nextButton = screen.getByRole('button', { name: /Вперед/i })
    const backButton = screen.getByRole('button', { name: /Назад/i })

    // Переходим на вторую страницу
    await user.click(nextButton)

    await waitFor(() => {
      expect(screen.getByText('Post 11')).toBeInTheDocument()
    })

    // Кнопка "Назад" должна быть активной
    expect(backButton).not.toBeDisabled()

    // Возвращаемся на первую страницу
    await user.click(backButton)

    await waitFor(() => {
      expect(screen.getByText('Post 1')).toBeInTheDocument()
    })

    // Кнопка "Назад" должна быть отключена
    expect(backButton).toBeDisabled()
  })

  it('should display error message on fetch failure', async () => {
    ;(global.fetch as any).mockRejectedValueOnce(
      new Error('Network error')
    )

    render(<PostsTable />)

    await waitFor(() => {
      expect(screen.getByText(/Ошибка:/i)).toBeInTheDocument()
    })
  })

  it('should truncate body to 30 characters', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockPosts,
    })

    render(<PostsTable />)

    await waitFor(() => {
      expect(screen.getByText('This is the body of post 1. Lo...')).toBeInTheDocument()
    })
  })
})

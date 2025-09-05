import '@testing-library/jest-dom'

// Mock Supabase
import { vi } from 'vitest'

vi.mock('../lib/supabase', () => ({
  signIn: vi.fn(),
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
  },
}))

// Mock react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: vi.fn(),
  }
})

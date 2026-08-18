import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mockSignIn = vi.fn()
const mockPush = vi.fn()

vi.mock("next-auth/react", () => ({ signIn: (...args: unknown[]) => mockSignIn(...args) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }))

import LoginPage from "./page"

beforeEach(() => {
  vi.clearAllMocks()
})

describe("LoginPage", () => {
  it("shows a validation error and never calls signIn when the email is invalid", async () => {
    render(<LoginPage />)

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "not-an-email" } })
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "pw-test1" } })
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }))

    expect(await screen.findByText(/valid email/i)).toBeInTheDocument()
    expect(mockSignIn).not.toHaveBeenCalled()
  })

  it("calls signIn with the credentials provider and redirects on success", async () => {
    mockSignIn.mockResolvedValue({ error: null, ok: true })

    render(<LoginPage />)

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "doc@example.com" } })
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "pw-test2" } })
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith(
        "credentials",
        expect.objectContaining({
          email: "doc@example.com",
          password: "pw-test2",
          redirect: false,
        }),
      )
    })
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/patient"))
  })

  it("shows an error message and does not redirect when signIn fails", async () => {
    mockSignIn.mockResolvedValue({ error: "CredentialsSignin", ok: false })

    render(<LoginPage />)

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "doc@example.com" } })
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "pw-test3" } })
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }))

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument()
    expect(mockPush).not.toHaveBeenCalled()
  })
})

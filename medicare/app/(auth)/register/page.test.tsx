import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mockPush = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }))

import RegisterPage from "./page"

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "u1" }),
    }),
  )
})

describe("RegisterPage", () => {
  it("defaults to the patient tab and posts to /api/patients on submit", async () => {
    render(<RegisterPage />)

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "pat@example.com" } })
    fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: "password123" } })
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Pat" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Ient" } })
    fireEvent.change(screen.getByLabelText(/date of birth/i), { target: { value: "1990-01-01" } })

    fireEvent.click(screen.getByRole("button", { name: /create account/i }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "/api/patients",
        expect.objectContaining({ method: "POST" }),
      )
    })
  })

  it("switches to the doctor tab and posts to /api/doctors with doctor-only fields", async () => {
    render(<RegisterPage />)

    fireEvent.click(screen.getByRole("tab", { name: /doctor/i }))

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "doc@example.com" } })
    fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: "password123" } })
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Doc" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Tor" } })
    fireEvent.change(screen.getByLabelText(/specialization/i), { target: { value: "Cardiology" } })
    fireEvent.change(screen.getByLabelText(/license number/i), { target: { value: "LIC-123" } })

    fireEvent.click(screen.getByRole("button", { name: /create account/i }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "/api/doctors",
        expect.objectContaining({ method: "POST" }),
      )
    })
    const [, options] = (fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    const body = JSON.parse(options.body as string)
    expect(body).toMatchObject({ specialization: "Cardiology", licenseNumber: "LIC-123" })
  })

  it("shows a server error message and does not redirect when registration fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: "Email already in use" }),
      }),
    )

    render(<RegisterPage />)

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "pat@example.com" } })
    fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: "password123" } })
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Pat" } })
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Ient" } })
    fireEvent.change(screen.getByLabelText(/date of birth/i), { target: { value: "1990-01-01" } })
    fireEvent.click(screen.getByRole("button", { name: /create account/i }))

    expect(await screen.findByText(/email already in use/i)).toBeInTheDocument()
    expect(mockPush).not.toHaveBeenCalled()
  })
})

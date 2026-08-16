import { describe, expect, it } from "vitest"
import { getErrorMessage, isValidDateString } from "./utils"

describe("getErrorMessage", () => {
  it("returns the message from an Error instance", () => {
    expect(getErrorMessage(new Error("boom"))).toBe("boom")
  })

  it("returns a fallback string for a non-Error thrown value", () => {
    expect(getErrorMessage("just a string")).toBe("Unexpected error")
    expect(getErrorMessage({ some: "object" })).toBe("Unexpected error")
    expect(getErrorMessage(null)).toBe("Unexpected error")
  })
})

describe("isValidDateString", () => {
  it("accepts a parseable ISO date string", () => {
    expect(isValidDateString("2026-01-15")).toBe(true)
    expect(isValidDateString("2026-01-15T10:30:00.000Z")).toBe(true)
  })

  it("rejects an unparseable date string", () => {
    expect(isValidDateString("not-a-date")).toBe(false)
    expect(isValidDateString("")).toBe(false)
  })
})

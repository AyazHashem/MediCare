import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { logger } from "@/lib/logger"

// GET /api/calendar?month=2024-01
// Returns all active medications grouped by date for the given month
export async function GET(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const month = searchParams.get("month") // format: "2024-01"

    if (!month || Number.isNaN(Date.parse(`${month}-01`))) {
      return NextResponse.json({ error: "Invalid month parameter" }, { status: 400 })
    }

    // Build date range for the requested month
    const startOfMonth = new Date(`${month}-01`)
    const endOfMonth = new Date(
      startOfMonth.getFullYear(),
      startOfMonth.getMonth() + 1,
      0 // last day of month
    )

    // Build query filter based on role
    const where =
      session.user.role === "DOCTOR"
        ? { doctor: { userId: session.user.id } }
        : { patient: { userId: session.user.id } }

    // Fetch all medications that overlap with this month
    const medications = await prisma.medication.findMany({
      where: {
        ...where,
        status: "ACTIVE",
        startDate: { lte: endOfMonth },
        OR: [
          { endDate: null },
          { endDate: { gte: startOfMonth } },
        ],
      },
      include: {
        patient: { select: { id: true, firstName: true, lastName: true } },
        doctor: { select: { firstName: true, lastName: true } },
      },
    })

    // Group medications by each date they are active within the month
    const calendar: Record<string, typeof medications> = {}

    for (const med of medications) {
      const rangeStart = med.startDate > startOfMonth ? med.startDate : startOfMonth
      const rangeEnd = med.endDate && med.endDate < endOfMonth ? med.endDate : endOfMonth

      const current = new Date(rangeStart)
      while (current <= rangeEnd) {
        const dateKey = current.toISOString().split("T")[0] // "2024-01-15"

        if (!calendar[dateKey]) {
          calendar[dateKey] = []
        }
        calendar[dateKey].push(med)

        current.setDate(current.getDate() + 1)
      }
    }

    return NextResponse.json(calendar)
  } catch (error) {
    logger.error("GET /api/calendar", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
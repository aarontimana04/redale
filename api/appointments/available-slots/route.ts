import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const doctorId = searchParams.get("doctorId")
    const date = searchParams.get("date") // YYYY-MM-DD

    if (!doctorId || !date) {
      return NextResponse.json({ error: "doctorId y date son requeridos" }, { status: 400 })
    }

    const selectedDate = new Date(date)
    const dayOfWeek = selectedDate.getDay()

    // Get doctor availability for this day
    const availabilities = Array.from(db.doctorAvailability.values()).filter(
      (a) => a.doctorId === doctorId && a.dayOfWeek === dayOfWeek,
    )

    if (availabilities.length === 0) {
      return NextResponse.json({ slots: [] })
    }

    // Generate available slots
    const slots: string[] = []

    for (const availability of availabilities) {
      const [startHour, startMin] = availability.startTime.split(":").map(Number)
      const [endHour, endMin] = availability.endTime.split(":").map(Number)

      const currentTime = new Date(selectedDate)
      currentTime.setHours(startHour, startMin, 0, 0)

      const endTime = new Date(selectedDate)
      endTime.setHours(endHour, endMin, 0, 0)

      // Check existing appointments
      const appointmentsOnDate = Array.from(db.appointments.values()).filter((a) => {
        const appDate = new Date(a.scheduledTime)
        return (
          a.doctorId === doctorId && appDate.toDateString() === selectedDate.toDateString() && a.status !== "cancelled"
        )
      })

      while (currentTime < endTime) {
        const slotTime = currentTime.toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })

        // Check if slot is available
        const isBooked = appointmentsOnDate.some(
          (a) =>
            new Date(a.scheduledTime).toLocaleTimeString("es-ES", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }) === slotTime,
        )

        if (!isBooked) {
          slots.push(slotTime)
        }

        currentTime.setMinutes(currentTime.getMinutes() + availability.slotDurationMinutes)
      }
    }

    return NextResponse.json({ slots })
  } catch (error) {
    console.error("Get slots error:", error)
    return NextResponse.json({ error: "Error al obtener citas disponibles" }, { status: 500 })
  }
}

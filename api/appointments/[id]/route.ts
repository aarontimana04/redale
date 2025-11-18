import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { db } from "@/lib/db"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const token = authHeader.slice(7)
    const payload = await verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const { id } = await params
    const appointment = db.appointments.get(id)

    if (!appointment) {
      return NextResponse.json({ error: "Cita no encontrada" }, { status: 404 })
    }

    // Check permissions
    if (payload.role === "patient" && appointment.patientId !== payload.userId) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { status, scheduledTime, notes } = await request.json()

    if (status) {
      if (!["scheduled", "completed", "cancelled"].includes(status)) {
        return NextResponse.json({ error: "Estado inválido" }, { status: 400 })
      }
      appointment.status = status
    }

    if (scheduledTime) {
      appointment.scheduledTime = new Date(scheduledTime)
    }

    if (notes !== undefined) {
      appointment.notes = notes
    }

    db.appointments.set(id, appointment)

    // Log audit
    console.log(`[AUDIT] Appointment ${id} updated by ${payload.userId}: status=${status}`)

    return NextResponse.json({
      appointment: {
        ...appointment,
        scheduledTime: appointment.scheduledTime.toISOString(),
      },
      message: "Cita actualizada exitosamente",
    })
  } catch (error) {
    console.error("Update appointment error:", error)
    return NextResponse.json({ error: "Error al actualizar cita" }, { status: 500 })
  }
}

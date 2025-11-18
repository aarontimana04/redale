import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { db } from "@/lib/db"
import crypto from "crypto"

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const filterRole = searchParams.get("role") || payload.role

    let appointments = Array.from(db.appointments.values())

    if (payload.role === "patient") {
      appointments = appointments.filter((a) => a.patientId === payload.userId)
    } else if (payload.role === "doctor") {
      appointments = appointments.filter((a) => a.doctorId === payload.userId)
    }

    // Sort by date
    appointments.sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())

    return NextResponse.json({
      appointments: appointments.map((a) => ({
        ...a,
        scheduledTime: new Date(a.scheduledTime).toISOString(),
      })),
    })
  } catch (error) {
    console.error("Get appointments error:", error)
    return NextResponse.json({ error: "Error al obtener citas" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const token = authHeader.slice(7)
    const payload = await verifyToken(token)
    if (!payload || payload.role !== "patient") {
      return NextResponse.json({ error: "Solo pacientes pueden agendar citas" }, { status: 403 })
    }

    const { doctorId, scheduledTime, notes } = await request.json()

    if (!doctorId || !scheduledTime) {
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
    }

    // Verify doctor exists
    const doctor = db.users.get(doctorId)
    if (!doctor || doctor.role !== "doctor") {
      return NextResponse.json({ error: "Médico no encontrado" }, { status: 404 })
    }

    // Create appointment
    const appointmentId = crypto.randomUUID()
    const appointment = {
      id: appointmentId,
      patientId: payload.userId,
      doctorId,
      scheduledTime: new Date(scheduledTime),
      status: "scheduled" as const,
      notes: notes || "",
      createdAt: new Date(),
    }

    db.appointments.set(appointmentId, appointment)

    // Log audit
    console.log(`[AUDIT] Appointment created: ${appointmentId} by patient ${payload.userId}`)

    return NextResponse.json(
      {
        appointment: {
          ...appointment,
          scheduledTime: appointment.scheduledTime.toISOString(),
        },
        message: "Cita agendada exitosamente",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create appointment error:", error)
    return NextResponse.json({ error: "Error al agendar cita" }, { status: 500 })
  }
}

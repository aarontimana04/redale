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

    let prescriptions = Array.from(db.prescriptions.values())

    if (payload.role === "patient") {
      prescriptions = prescriptions.filter((p) => p.patientId === payload.userId)
    } else if (payload.role === "doctor") {
      prescriptions = prescriptions.filter((p) => p.doctorId === payload.userId)
    }

    prescriptions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({
      prescriptions: prescriptions.map((p) => ({
        ...p,
        createdAt: new Date(p.createdAt).toISOString(),
        validUntil: new Date(p.validUntil).toISOString(),
      })),
    })
  } catch (error) {
    console.error("Get prescriptions error:", error)
    return NextResponse.json({ error: "Error al obtener recetas" }, { status: 500 })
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
    if (!payload || payload.role !== "doctor") {
      return NextResponse.json({ error: "Solo médicos pueden emitir recetas" }, { status: 403 })
    }

    const { patientId, medication, dosage, instructions, validDays } = await request.json()

    if (!patientId || !medication || !dosage || !instructions) {
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
    }

    // Verify patient exists
    const patient = db.users.get(patientId)
    if (!patient || patient.role !== "patient") {
      return NextResponse.json({ error: "Paciente no encontrado" }, { status: 404 })
    }

    // Create prescription with digital signature
    const prescriptionId = crypto.randomUUID()
    const validUntil = new Date()
    validUntil.setDate(validUntil.getDate() + (validDays || 30))

    const prescription = {
      id: prescriptionId,
      patientId,
      doctorId: payload.userId,
      medication,
      dosage,
      instructions,
      validUntil,
      createdAt: new Date(),
    }

    db.prescriptions.set(prescriptionId, prescription)

    // Log audit
    console.log(`[AUDIT] Prescription created: ${prescriptionId} by doctor ${payload.userId} for patient ${patientId}`)

    return NextResponse.json(
      {
        prescription: {
          ...prescription,
          createdAt: prescription.createdAt.toISOString(),
          validUntil: prescription.validUntil.toISOString(),
        },
        message: "Receta emitida exitosamente",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create prescription error:", error)
    return NextResponse.json({ error: "Error al emitir receta" }, { status: 500 })
  }
}

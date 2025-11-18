import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { db } from "@/lib/db"
import { calculateTriageScore } from "@/lib/triage"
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

    // Get user's triage records
    const triageRecords = Array.from(db.triageRecords.values())
      .filter((t) => t.patientId === payload.userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({ triageRecords })
  } catch (error) {
    console.error("Get triage error:", error)
    return NextResponse.json({ error: "Error al obtener registros de triage" }, { status: 500 })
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
      return NextResponse.json({ error: "Solo pacientes pueden completar triage" }, { status: 403 })
    }

    const { symptoms, notes } = await request.json()

    if (!Array.isArray(symptoms) || symptoms.length === 0) {
      return NextResponse.json({ error: "Debe seleccionar al menos un síntoma" }, { status: 400 })
    }

    // Calculate triage score
    const triageResult = calculateTriageScore(symptoms)

    // Create triage record
    const triageId = crypto.randomUUID()
    const triageRecord = {
      id: triageId,
      patientId: payload.userId,
      symptoms,
      urgencyLevel: triageResult.urgencyLevel,
      notes: notes || "",
      createdAt: new Date(),
    }

    db.triageRecords.set(triageId, triageRecord)

    // Log audit
    console.log(
      `[AUDIT] Triage assessment created: ${triageId} by patient ${payload.userId}, urgency: ${triageResult.urgencyLevel}`,
    )

    return NextResponse.json(
      {
        triageRecord,
        assessment: triageResult,
        message: "Evaluación completada exitosamente",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create triage error:", error)
    return NextResponse.json({ error: "Error al completar evaluación" }, { status: 500 })
  }
}

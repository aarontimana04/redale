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

    let documents = Array.from(db.medicalDocuments.values())

    if (payload.role === "patient") {
      documents = documents.filter((d) => d.patientId === payload.userId)
    } else if (payload.role === "doctor") {
      documents = documents.filter((d) => d.doctorId === payload.userId || d.patientId === payload.userId)
    }

    documents.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())

    return NextResponse.json({
      documents: documents.map((d) => ({
        ...d,
        uploadedAt: new Date(d.uploadedAt).toISOString(),
      })),
    })
  } catch (error) {
    console.error("Get documents error:", error)
    return NextResponse.json({ error: "Error al obtener documentos" }, { status: 500 })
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
    if (!payload) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const documentType = formData.get("documentType") as string
    const description = formData.get("description") as string
    const patientId = formData.get("patientId") as string

    if (!file) {
      return NextResponse.json({ error: "No se proporcionó archivo" }, { status: 400 })
    }

    // Validate file
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Tipo de archivo no permitido. Solo PDF, JPG, PNG" }, { status: 400 })
    }

    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: "El archivo es demasiado grande. Máximo 10MB" }, { status: 400 })
    }

    // Determine upload type
    let uploadPatientId = patientId
    if (payload.role === "patient") {
      uploadPatientId = payload.userId
    } else if (!uploadPatientId) {
      return NextResponse.json({ error: "Se requiere patientId" }, { status: 400 })
    }

    // Verify patient exists
    const patient = db.users.get(uploadPatientId)
    if (!patient) {
      return NextResponse.json({ error: "Paciente no encontrado" }, { status: 404 })
    }

    // Create document record
    const documentId = crypto.randomUUID()
    const document = {
      id: documentId,
      patientId: uploadPatientId,
      doctorId: payload.role === "doctor" ? payload.userId : undefined,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      documentType: (documentType as "analysis" | "imaging" | "lab" | "other") || "other",
      description: description || "",
      uploadedAt: new Date(),
    }

    db.medicalDocuments.set(documentId, document)

    // Log audit
    console.log(`[AUDIT] Medical document uploaded: ${documentId} by ${payload.role} ${payload.userId}`)

    return NextResponse.json(
      {
        document,
        message: "Documento cargado exitosamente",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Upload document error:", error)
    return NextResponse.json({ error: "Error al cargar documento" }, { status: 500 })
  }
}

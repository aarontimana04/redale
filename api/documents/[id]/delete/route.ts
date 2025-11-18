import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { db } from "@/lib/db"

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
    const document = db.medicalDocuments.get(id)

    if (!document) {
      return NextResponse.json({ error: "Documento no encontrado" }, { status: 404 })
    }

    // Check permissions
    if (payload.role === "patient" && document.patientId !== payload.userId) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    db.medicalDocuments.delete(id)

    // Log audit
    console.log(`[AUDIT] Document deleted: ${id} by ${payload.role} ${payload.userId}`)

    return NextResponse.json({
      message: "Documento eliminado exitosamente",
    })
  } catch (error) {
    console.error("Delete document error:", error)
    return NextResponse.json({ error: "Error al eliminar documento" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
    const prescription = db.prescriptions.get(id)

    if (!prescription) {
      return NextResponse.json({ error: "Receta no encontrada" }, { status: 404 })
    }

    // Check permissions
    if (payload.role === "patient" && prescription.patientId !== payload.userId) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    // Get doctor and patient info
    const doctor = db.users.get(prescription.doctorId)
    const patient = db.users.get(prescription.patientId)

    // Generate PDF content (simplified)
    const pdfContent = `
RECETA ELECTRÓNICA
==================

Receta ID: ${prescription.id}
Fecha de Emisión: ${new Date(prescription.createdAt).toLocaleDateString("es-ES")}
Válida hasta: ${new Date(prescription.validUntil).toLocaleDateString("es-ES")}

INFORMACIÓN DEL PACIENTE
------------------------
Nombre: ${patient?.name || "N/A"}
Email: ${patient?.email || "N/A"}

INFORMACIÓN DEL MÉDICO
---------------------
Médico: ${doctor?.name || "N/A"}
Licencia: ${doctor?.id || "N/A"}

MEDICAMENTO
-----------
Nombre: ${prescription.medication}
Dosis: ${prescription.dosage}

INSTRUCCIONES
-------------
${prescription.instructions}

FIRMA DIGITAL
-------------
Documento firmado electrónicamente por ${doctor?.name || "Sistema"} el ${new Date(prescription.createdAt).toLocaleString("es-ES")}
Código de verificación: ${prescription.id}

IMPORTANTE: Esta receta es válida solo en establecimientos autorizados.
    `

    // Return as downloadable file
    return new NextResponse(pdfContent, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="receta-${prescription.id}.txt"`,
      },
    })
  } catch (error) {
    console.error("Download prescription error:", error)
    return NextResponse.json({ error: "Error al descargar receta" }, { status: 500 })
  }
}

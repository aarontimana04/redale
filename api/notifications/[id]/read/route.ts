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
    const notification = db.notifications.get(id)

    if (!notification) {
      return NextResponse.json({ error: "Notificación no encontrada" }, { status: 404 })
    }

    if (notification.userId !== payload.userId) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    notification.read = true
    db.notifications.set(id, notification)

    return NextResponse.json({
      notification,
      message: "Notificación marcada como leída",
    })
  } catch (error) {
    console.error("Mark read error:", error)
    return NextResponse.json({ error: "Error al actualizar notificación" }, { status: 500 })
  }
}

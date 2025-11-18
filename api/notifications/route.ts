import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { db } from "@/lib/db"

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
    const unreadOnly = searchParams.get("unreadOnly") === "true"

    let notifications = Array.from(db.notifications.values()).filter((n) => n.userId === payload.userId)

    if (unreadOnly) {
      notifications = notifications.filter((n) => !n.read)
    }

    notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const unreadCount = Array.from(db.notifications.values()).filter(
      (n) => n.userId === payload.userId && !n.read,
    ).length

    return NextResponse.json({
      notifications: notifications.map((n) => ({
        ...n,
        createdAt: new Date(n.createdAt).toISOString(),
      })),
      unreadCount,
    })
  } catch (error) {
    console.error("Get notifications error:", error)
    return NextResponse.json({ error: "Error al obtener notificaciones" }, { status: 500 })
  }
}

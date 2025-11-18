import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { createToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, role } = await request.json()

    // Validate input
    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: "Todos los campos son requeridos" }, { status: 400 })
    }

    // Check if user exists
    const existingUser = Array.from(db.users.values()).find((u) => u.email === email)

    if (existingUser) {
      return NextResponse.json({ error: "El usuario ya existe" }, { status: 409 })
    }

    // Create new user
    const userId = `user-${Date.now()}-${Math.random().toString(36).substring(7)}`
    const newUser = {
      id: userId,
      email,
      password, // In production, hash with bcrypt
      name,
      role: role as "patient" | "doctor" | "admin",
      createdAt: new Date(),
    }

    db.users.set(userId, newUser)

    // Create token
    const token = createToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    })

    // Log audit trail
    console.log(`[AUDIT] New user registered: ${newUser.email} at ${new Date().toISOString()}`)

    return NextResponse.json(
      {
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[ERROR] Registration failed:", error)
    return NextResponse.json({ error: "Error al procesar la solicitud" }, { status: 500 })
  }
}

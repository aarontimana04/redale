import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { createToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Validate input
    if (!email || !password) {
      return NextResponse.json({ error: "Email y contraseña requeridos" }, { status: 400 })
    }

    // Find user by email
    const user = Array.from(db.users.values()).find((u) => u.email === email)

    if (!user) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    // For demo purposes, we're using plain password comparison
    // In production, use bcrypt: await bcrypt.compare(password, user.password)
    if (password !== user.password) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    // Create JWT token
    const token = createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    // Log audit trail
    console.log(`[AUDIT] User login: ${user.email} at ${new Date().toISOString()}`)

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("[ERROR] Login failed:", error)
    return NextResponse.json({ error: "Error al procesar la solicitud" }, { status: 500 })
  }
}

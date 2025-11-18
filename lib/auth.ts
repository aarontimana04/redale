// JWT Authentication utilities
// In production, use a proper JWT library like 'jsonwebtoken' or '@auth/core'

interface TokenPayload {
  userId: string
  email: string
  role: "patient" | "doctor" | "admin"
  iat?: number
  exp?: number
}

// Secret key for JWT - In production, use environment variable
const JWT_SECRET = "medconnect-secret-key-change-in-production"
const JWT_EXPIRATION = 24 * 60 * 60 // 24 hours in seconds

/**
 * Creates a JWT token for authenticated users
 */
export function createToken(payload: Omit<TokenPayload, "iat" | "exp">): string {
  const now = Math.floor(Date.now() / 1000)
  const tokenPayload: TokenPayload = {
    ...payload,
    iat: now,
    exp: now + JWT_EXPIRATION,
  }

  // Simple base64 encoding for demo purposes
  // In production, use proper JWT library with signing
  const encodedPayload = btoa(JSON.stringify(tokenPayload))
  return `Bearer.${encodedPayload}`
}

/**
 * Verifies and decodes a JWT token
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    // Remove "Bearer " prefix if present
    const cleanToken = token.replace("Bearer ", "")

    // Split and get payload
    const parts = cleanToken.split(".")
    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return null
    }

    // Decode payload
    const payload: TokenPayload = JSON.parse(atob(parts[1]))

    // Check expiration
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp && payload.exp < now) {
      console.log("[AUTH] Token expired")
      return null
    }

    return payload
  } catch (error) {
    console.error("[AUTH] Token verification failed:", error)
    return null
  }
}

/**
 * Extracts token from Authorization header
 */
export function getTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null
  return authHeader.replace("Bearer ", "")
}

/**
 * Middleware helper to verify authentication
 */
export function requireAuth(authHeader: string | null): TokenPayload | null {
  if (!authHeader) {
    return null
  }

  const token = getTokenFromHeader(authHeader)
  if (!token) {
    return null
  }

  return verifyToken(token)
}

/**
 * Check if user has required role
 */
export function hasRole(payload: TokenPayload | null, allowedRoles: Array<"patient" | "doctor" | "admin">): boolean {
  if (!payload) return false
  return allowedRoles.includes(payload.role)
}

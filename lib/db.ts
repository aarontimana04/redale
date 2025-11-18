// Mock database - Replace with your actual database
// In production, use Supabase, PostgreSQL, MySQL, etc.

interface User {
  id: string
  email: string
  password: string
  name: string
  role: "patient" | "doctor" | "admin"
  createdAt: Date
}

interface Appointment {
  id: string
  patientId: string
  doctorId: string
  scheduledTime: Date
  status: "scheduled" | "completed" | "cancelled"
  notes?: string
  createdAt: Date
}

interface Prescription {
  id: string
  patientId: string
  doctorId: string
  medication: string
  dosage: string
  instructions: string
  validUntil: Date
  createdAt: Date
}

interface TriageRecord {
  id: string
  patientId: string
  symptoms: string[]
  urgencyLevel: "low" | "medium" | "high" | "critical"
  notes: string
  createdAt: Date
}

interface DoctorAvailability {
  id: string
  doctorId: string
  dayOfWeek: number // 0-6 (Monday-Sunday)
  startTime: string // HH:MM
  endTime: string // HH:MM
  slotDurationMinutes: number
}

interface MedicalDocument {
  id: string
  patientId: string
  doctorId?: string
  fileName: string
  fileType: string
  fileSize: number
  documentType: "analysis" | "imaging" | "lab" | "other"
  description?: string
  uploadedAt: Date
}

interface Notification {
  id: string
  userId: string
  type: "appointment" | "prescription" | "document" | "health_alert" | "payment" | "triage"
  title: string
  message: string
  read: boolean
  createdAt: Date
  relatedId?: string
}

// Simulated database storage
const users: Map<string, User> = new Map()
const appointments: Map<string, Appointment> = new Map()
const prescriptions: Map<string, Prescription> = new Map()
const triageRecords: Map<string, TriageRecord> = new Map()
const doctorAvailability: Map<string, DoctorAvailability> = new Map()
const medicalDocuments: Map<string, MedicalDocument> = new Map()
const notifications: Map<string, Notification> = new Map()

const demoUsers: User[] = [
  {
    id: "demo-patient-1",
    email: "paciente@test.com",
    password: "password123", // Plain password for demo purposes
    name: "María González",
    role: "patient",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "demo-doctor-1",
    email: "doctor@test.com",
    password: "password123", // Plain password for demo purposes
    name: "Dr. Juan Pérez",
    role: "doctor",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "demo-admin-1",
    email: "admin@test.com",
    password: "password123", // Plain password for demo purposes
    name: "Admin Sistema",
    role: "admin",
    createdAt: new Date("2024-01-01"),
  },
]

// Populate demo users
demoUsers.forEach((user) => users.set(user.id, user))

// Add some doctor availability for the demo doctor
const demoAvailability: DoctorAvailability[] = [
  {
    id: "avail-1",
    doctorId: "demo-doctor-1",
    dayOfWeek: 1, // Monday
    startTime: "09:00",
    endTime: "17:00",
    slotDurationMinutes: 30,
  },
  {
    id: "avail-2",
    doctorId: "demo-doctor-1",
    dayOfWeek: 2, // Tuesday
    startTime: "09:00",
    endTime: "17:00",
    slotDurationMinutes: 30,
  },
  {
    id: "avail-3",
    doctorId: "demo-doctor-1",
    dayOfWeek: 3, // Wednesday
    startTime: "09:00",
    endTime: "17:00",
    slotDurationMinutes: 30,
  },
  {
    id: "avail-4",
    doctorId: "demo-doctor-1",
    dayOfWeek: 4, // Thursday
    startTime: "09:00",
    endTime: "17:00",
    slotDurationMinutes: 30,
  },
  {
    id: "avail-5",
    doctorId: "demo-doctor-1",
    dayOfWeek: 5, // Friday
    startTime: "09:00",
    endTime: "17:00",
    slotDurationMinutes: 30,
  },
]

demoAvailability.forEach((avail) => doctorAvailability.set(avail.id, avail))

export const db = {
  users,
  appointments,
  prescriptions,
  triageRecords,
  doctorAvailability,
  medicalDocuments,
  notifications,
}

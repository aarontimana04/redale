import { db } from "./db"
import crypto from "crypto"

export interface NotificationData {
  userId: string
  type: "appointment" | "prescription" | "document" | "health_alert" | "payment" | "triage"
  title: string
  message: string
  relatedId?: string
}

export function createNotification(data: NotificationData) {
  const notificationId = crypto.randomUUID()
  const notification = {
    id: notificationId,
    userId: data.userId,
    type: data.type,
    title: data.title,
    message: data.message,
    read: false,
    createdAt: new Date(),
    relatedId: data.relatedId,
  }

  db.notifications.set(notificationId, notification)
  console.log(`[NOTIFICATION] ${data.type}: ${data.title} sent to ${data.userId}`)

  return notification
}

export function createAppointmentNotification(patientId: string, appointmentTime: Date) {
  return createNotification({
    userId: patientId,
    type: "appointment",
    title: "Recordatorio de Cita",
    message: `Tu cita está programada para ${appointmentTime.toLocaleDateString("es-ES")} a las ${appointmentTime.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`,
    relatedId: patientId,
  })
}

export function createPrescriptionNotification(patientId: string, medication: string) {
  return createNotification({
    userId: patientId,
    type: "prescription",
    title: "Nueva Receta Disponible",
    message: `Tu médico ha emitido una receta para ${medication}. Puedes descargarla desde tu perfil.`,
  })
}

export function createTriageNotification(patientId: string, urgency: string) {
  const messages: Record<string, string> = {
    critical: "Tu evaluación indica urgencia crítica. Por favor, contacta a emergencias inmediatamente.",
    high: "Tu evaluación requiere atención urgente. Se recomienda consultar hoy.",
    medium: "Tu evaluación indica una situación moderada. Puedes agendar una cita para hoy o mañana.",
    low: "Tu evaluación indica síntomas leves. Puedes agendar una cita en los próximos días.",
  }

  return createNotification({
    userId: patientId,
    type: "triage",
    title: "Resultado de Evaluación de Síntomas",
    message: messages[urgency] || "Tu evaluación ha sido completada.",
  })
}

export function createPaymentNotification(userId: string, amount: number) {
  return createNotification({
    userId,
    type: "payment",
    title: "Aviso de Pago",
    message: `Monto a pagar: $${amount.toFixed(2)}. Por favor, realiza el pago para confirmar tu cita.`,
  })
}

export function createHealthAlertNotification(userId: string, message: string) {
  return createNotification({
    userId,
    type: "health_alert",
    title: "Alerta de Salud",
    message,
  })
}

export function createDocumentNotification(patientId: string, documentName: string) {
  return createNotification({
    userId: patientId,
    type: "document",
    title: "Nuevo Documento Disponible",
    message: `Tu médico ha compartido el documento: ${documentName}`,
  })
}

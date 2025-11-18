"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Calendar, Clock, AlertCircle, Loader2 } from "lucide-react"

interface Appointment {
  id: string
  patientId: string
  doctorId: string
  scheduledTime: string
  status: "scheduled" | "completed" | "cancelled"
  notes?: string
}

export function AppointmentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [userRole, setUserRole] = useState<string>("")

  useEffect(() => {
    const role = localStorage.getItem("user_role")
    setUserRole(role || "")
    loadAppointments()
  }, [])

  const loadAppointments = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/appointments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error("Error al cargar citas")
      const data = await response.json()
      setAppointments(data.appointments || [])
    } catch (err) {
      setError("No se pudieron cargar las citas")
    } finally {
      setLoading(false)
    }
  }

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "cancelled" }),
      })

      if (!response.ok) throw new Error("Error al cancelar")
      loadAppointments()
    } catch (err) {
      setError("Error al cancelar la cita")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <Card className="p-6 border-destructive/20 bg-destructive/5">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      </Card>
    )
  }

  if (appointments.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
        <p className="text-muted-foreground">No hay citas agendadas</p>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {appointments.map((appointment) => {
        const appointmentDate = new Date(appointment.scheduledTime)
        const isUpcoming = appointmentDate > new Date()
        const statusColors = {
          scheduled: "bg-blue-50 border-blue-200",
          completed: "bg-green-50 border-green-200",
          cancelled: "bg-red-50 border-red-200",
        }

        return (
          <Card key={appointment.id} className={`p-4 ${statusColors[appointment.status]}`}>
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="font-semibold">{appointmentDate.toLocaleDateString("es-ES")}</span>
                  <Clock className="w-4 h-4 text-muted-foreground ml-2" />
                  <span className="font-semibold">
                    {appointmentDate.toLocaleTimeString("es-ES", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                {appointment.notes && <p className="text-sm text-muted-foreground mt-2">{appointment.notes}</p>}
                <div className="mt-2 text-xs font-medium">
                  Estado:{" "}
                  <span className="capitalize">
                    {appointment.status === "scheduled"
                      ? "Agendada"
                      : appointment.status === "completed"
                        ? "Completada"
                        : "Cancelada"}
                  </span>
                </div>
              </div>
              {isUpcoming && appointment.status === "scheduled" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCancelAppointment(appointment.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  Cancelar
                </Button>
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}

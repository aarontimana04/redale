"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Calendar, AlertCircle, CheckCircle2 } from "lucide-react"

interface AppointmentSchedulerProps {
  doctorId: string
  onSuccess?: () => void
}

export function AppointmentScheduler({ doctorId, onSuccess }: AppointmentSchedulerProps) {
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [slots, setSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [notes, setNotes] = useState("")

  const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedDate = e.target.value
    setDate(selectedDate)
    setTime("")
    setError("")

    if (!selectedDate) return

    setLoading(true)
    try {
      const response = await fetch(`/api/appointments/available-slots?doctorId=${doctorId}&date=${selectedDate}`)
      if (!response.ok) throw new Error("Error al cargar citas")
      const data = await response.json()
      setSlots(data.slots || [])
    } catch (err) {
      setError("No hay disponibilidad para esta fecha")
      setSlots([])
    } finally {
      setLoading(false)
    }
  }

  const handleSchedule = async () => {
    if (!date || !time) {
      setError("Selecciona fecha y hora")
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem("auth_token")
      const scheduledTime = new Date(`${date}T${time}:00`).toISOString()

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          scheduledTime,
          notes,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Error al agendar cita")
        return
      }

      setSuccess(true)
      setTimeout(() => {
        setDate("")
        setTime("")
        setNotes("")
        setSuccess(false)
        onSuccess?.()
      }, 2000)
    } catch (err) {
      setError("Error de conexión")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="p-6 border-primary/20 bg-primary/5">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-primary" />
          <div>
            <h3 className="font-semibold">Cita agendada exitosamente</h3>
            <p className="text-sm text-muted-foreground">Recibirás un recordatorio antes de la cita</p>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Agendar Cita</h3>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-2">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Fecha</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 w-5 h-5 text-muted-foreground pointer-events-none" />
            <Input
              type="date"
              value={date}
              onChange={handleDateChange}
              className="pl-10"
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
        </div>

        {slots.length > 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">Hora Disponible</label>
            <div className="grid grid-cols-4 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot}
                  onClick={() => setTime(slot)}
                  className={`p-3 rounded-lg border-2 transition font-mono text-sm ${
                    time === slot ? "border-primary bg-primary/10" : "border-border hover:border-primary"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Notas (Opcional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe tus síntomas o motivo de la cita..."
            className="w-full p-3 border border-border rounded-lg bg-background resize-none"
            rows={3}
          />
        </div>

        <Button
          onClick={handleSchedule}
          disabled={!date || !time || loading}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {loading ? "Agendando..." : "Agendar Cita"}
        </Button>
      </div>
    </Card>
  )
}

"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"

interface PrescriptionFormProps {
  patientId?: string
  onSuccess?: () => void
}

export function PrescriptionForm({ patientId, onSuccess }: PrescriptionFormProps) {
  const [selectedPatientId, setSelectedPatientId] = useState(patientId || "")
  const [medication, setMedication] = useState("")
  const [dosage, setDosage] = useState("")
  const [instructions, setInstructions] = useState("")
  const [validDays, setValidDays] = useState("30")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!selectedPatientId || !medication || !dosage || !instructions) {
      setError("Completa todos los campos requeridos")
      return
    }

    setLoading(true)

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/prescriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId: selectedPatientId,
          medication,
          dosage,
          instructions,
          validDays: Number.parseInt(validDays),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Error al emitir receta")
        return
      }

      setSuccess(true)
      setTimeout(() => {
        setMedication("")
        setDosage("")
        setInstructions("")
        setValidDays("30")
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
            <h3 className="font-semibold">Receta emitida exitosamente</h3>
            <p className="text-sm text-muted-foreground">El paciente ha sido notificado</p>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Emitir Receta Electrónica</h3>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-2">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!patientId && (
          <div>
            <label className="block text-sm font-medium mb-2">ID del Paciente</label>
            <Input
              type="text"
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              placeholder="Ingresa el ID del paciente"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Medicamento</label>
          <Input
            type="text"
            value={medication}
            onChange={(e) => setMedication(e.target.value)}
            placeholder="Ej: Amoxicilina"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Dosis</label>
          <Input
            type="text"
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            placeholder="Ej: 500mg, 3 veces al día"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Instrucciones</label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Instrucciones de uso, efectos secundarios, contraindicaciones..."
            className="w-full p-3 border border-border rounded-lg bg-background resize-none"
            rows={4}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Válida por (días)</label>
          <Input
            type="number"
            value={validDays}
            onChange={(e) => setValidDays(e.target.value)}
            min="1"
            max="365"
            placeholder="30"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Emitiendo receta...
            </>
          ) : (
            "Emitir Receta"
          )}
        </Button>
      </form>
    </Card>
  )
}

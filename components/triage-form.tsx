"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertCircle, CheckCircle2, AlertTriangle, Clock, Loader2 } from "lucide-react"
import { AVAILABLE_SYMPTOMS, calculateTriageScore } from "@/lib/triage"

interface TriageFormProps {
  onSuccess?: () => void
}

interface TriageResult {
  urgencyLevel: "low" | "medium" | "high" | "critical"
  score: number
  recommendation: string
  estimatedWaitTime: string
}

export function TriageForm({ onSuccess }: TriageFormProps) {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TriageResult | null>(null)
  const [error, setError] = useState("")

  const handleSymptomToggle = (symptomId: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId) ? prev.filter((s) => s !== symptomId) : [...prev, symptomId],
    )
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (selectedSymptoms.length === 0) {
      setError("Selecciona al menos un síntoma")
      return
    }

    setLoading(true)

    try {
      // Show preview first
      const previewResult = calculateTriageScore(selectedSymptoms)
      setResult(previewResult)

      // Send to backend
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/triage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          notes,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Error al completar evaluación")
        setResult(null)
        return
      }

      setTimeout(() => {
        onSuccess?.()
      }, 3000)
    } catch (err) {
      setError("Error de conexión")
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const getUrgencyColor = (level: string) => {
    switch (level) {
      case "critical":
        return "bg-red-50 border-red-200"
      case "high":
        return "bg-orange-50 border-orange-200"
      case "medium":
        return "bg-yellow-50 border-yellow-200"
      case "low":
        return "bg-green-50 border-green-200"
      default:
        return "bg-blue-50 border-blue-200"
    }
  }

  const getUrgencyIcon = (level: string) => {
    switch (level) {
      case "critical":
        return <AlertTriangle className="w-6 h-6 text-red-600" />
      case "high":
        return <AlertCircle className="w-6 h-6 text-orange-600" />
      case "medium":
        return <Clock className="w-6 h-6 text-yellow-600" />
      case "low":
        return <CheckCircle2 className="w-6 h-6 text-green-600" />
      default:
        return null
    }
  }

  const getUrgencyLabel = (level: string) => {
    switch (level) {
      case "critical":
        return "CRÍTICO"
      case "high":
        return "URGENTE"
      case "medium":
        return "MODERADO"
      case "low":
        return "LEVE"
      default:
        return ""
    }
  }

  if (result) {
    return (
      <Card className={`p-8 border-2 ${getUrgencyColor(result.urgencyLevel)}`}>
        <div className="text-center">
          <div className="flex justify-center mb-4">{getUrgencyIcon(result.urgencyLevel)}</div>
          <h2 className="text-2xl font-bold mb-2">{getUrgencyLabel(result.urgencyLevel)}</h2>
          <p className="text-sm text-muted-foreground mb-4">Puntuación de urgencia: {result.score}/100</p>
          <div className="bg-white p-4 rounded-lg mb-4">
            <p className="font-semibold mb-2">Recomendación:</p>
            <p className="text-sm mb-3">{result.recommendation}</p>
            <p className="text-sm text-muted-foreground">Tiempo estimado de espera: {result.estimatedWaitTime}</p>
          </div>

          {result.urgencyLevel === "critical" && (
            <div className="bg-red-100 border border-red-300 rounded-lg p-4 mb-4 text-left">
              <p className="text-sm font-semibold text-red-800">
                ⚠️ Si tienes una emergencia, llama inmediatamente al 911 o dirígete al hospital más cercano.
              </p>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <p className="text-sm">Guardando evaluación...</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Tu evaluación ha sido registrada</p>
              <Button
                onClick={() => {
                  setResult(null)
                  setSelectedSymptoms([])
                  setNotes("")
                  onSuccess?.()
                }}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Volver
              </Button>
            </div>
          )}
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Evaluación de Síntomas</h3>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-2">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-3">Selecciona tus síntomas (puedes elegir varios)</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {AVAILABLE_SYMPTOMS.map((symptom) => (
              <label
                key={symptom.id}
                className="flex items-center p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition"
              >
                <input
                  type="checkbox"
                  checked={selectedSymptoms.includes(symptom.id)}
                  onChange={() => handleSymptomToggle(symptom.id)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="ml-3 text-sm">{symptom.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Notas adicionales (Opcional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe con más detalle tus síntomas, cuándo comenzaron, etc."
            className="w-full p-3 border border-border rounded-lg bg-background resize-none"
            rows={4}
          />
        </div>

        <Button
          type="submit"
          disabled={selectedSymptoms.length === 0 || loading}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {loading ? "Evaluando..." : "Evaluar Síntomas"}
        </Button>
      </form>

      <p className="text-xs text-muted-foreground mt-4 text-center">
        Esta evaluación es orientativa. Consulta con un profesional de salud para obtener un diagnóstico adecuado.
      </p>
    </Card>
  )
}

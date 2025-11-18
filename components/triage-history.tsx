"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { AlertCircle, AlertTriangle, Clock, CheckCircle2, Loader2 } from "lucide-react"

interface TriageRecord {
  id: string
  patientId: string
  symptoms: string[]
  urgencyLevel: "low" | "medium" | "high" | "critical"
  notes: string
  createdAt: string
}

export function TriageHistory() {
  const [records, setRecords] = useState<TriageRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTriageHistory()
  }, [])

  const loadTriageHistory = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/triage", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error("Error al cargar")
      const data = await response.json()
      setRecords(data.triageRecords || [])
    } catch (err) {
      console.error("Error loading triage history:", err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    )
  }

  if (records.length === 0) {
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
        <p className="text-muted-foreground">No hay evaluaciones previas</p>
      </Card>
    )
  }

  const getUrgencyIcon = (level: string) => {
    switch (level) {
      case "critical":
        return <AlertTriangle className="w-5 h-5 text-red-600" />
      case "high":
        return <AlertCircle className="w-5 h-5 text-orange-600" />
      case "medium":
        return <Clock className="w-5 h-5 text-yellow-600" />
      case "low":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />
      default:
        return null
    }
  }

  const getUrgencyLabel = (level: string) => {
    switch (level) {
      case "critical":
        return "Crítico"
      case "high":
        return "Urgente"
      case "medium":
        return "Moderado"
      case "low":
        return "Leve"
      default:
        return ""
    }
  }

  return (
    <div className="space-y-3">
      {records.map((record) => (
        <Card key={record.id} className="p-4">
          <div className="flex items-start gap-4">
            <div className="pt-1">{getUrgencyIcon(record.urgencyLevel)}</div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">{getUrgencyLabel(record.urgencyLevel)}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(record.createdAt).toLocaleDateString("es-ES")}
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                <p className="mb-1">Síntomas evaluados: {record.symptoms.length}</p>
                {record.notes && <p className="text-xs italic">Notas: {record.notes.substring(0, 60)}...</p>}
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

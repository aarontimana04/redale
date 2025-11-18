"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FileText, Download, AlertCircle, Loader2, CalendarX } from "lucide-react"

interface Prescription {
  id: string
  patientId: string
  doctorId: string
  medication: string
  dosage: string
  instructions: string
  validUntil: string
  createdAt: string
}

export function PrescriptionsList() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    loadPrescriptions()
  }, [])

  const loadPrescriptions = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/prescriptions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error("Error al cargar")
      const data = await response.json()
      setPrescriptions(data.prescriptions || [])
    } catch (err) {
      setError("No se pudieron cargar las recetas")
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (prescriptionId: string) => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/prescriptions/${prescriptionId}/download`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error("Error al descargar")

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `receta-${prescriptionId}.txt`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError("Error al descargar receta")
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

  if (prescriptions.length === 0) {
    return (
      <Card className="p-8 text-center">
        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
        <p className="text-muted-foreground">No hay recetas disponibles</p>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {prescriptions.map((prescription) => {
        const validUntilDate = new Date(prescription.validUntil)
        const isExpired = validUntilDate < new Date()

        return (
          <Card key={prescription.id} className={`p-4 ${isExpired ? "opacity-60 border-destructive/20" : ""}`}>
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex items-start gap-2 mb-2">
                  <FileText className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">{prescription.medication}</h4>
                    <p className="text-sm text-muted-foreground">{prescription.dosage}</p>
                  </div>
                </div>
                <p className="text-sm mb-2">{prescription.instructions}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Emitida: {new Date(prescription.createdAt).toLocaleDateString("es-ES")}</span>
                  <div className="flex items-center gap-1">
                    <CalendarX className="w-3 h-3" />
                    <span>
                      {isExpired ? "Expirada" : `Válida hasta: ${validUntilDate.toLocaleDateString("es-ES")}`}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                onClick={() => handleDownload(prescription.id)}
                disabled={isExpired}
                size="sm"
                variant="outline"
                className={isExpired ? "opacity-50" : ""}
              >
                <Download className="w-4 h-4 mr-2" />
                Descargar
              </Button>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

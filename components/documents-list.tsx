"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FileText, Trash2, AlertCircle, Loader2, Download } from "lucide-react"

interface MedicalDocument {
  id: string
  patientId: string
  doctorId?: string
  fileName: string
  fileType: string
  fileSize: number
  documentType: "analysis" | "imaging" | "lab" | "other"
  description?: string
  uploadedAt: string
}

interface DocumentsListProps {
  onRefresh?: () => void
}

export function DocumentsList({ onRefresh }: DocumentsListProps) {
  const [documents, setDocuments] = useState<MedicalDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/documents", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error("Error al cargar")
      const data = await response.json()
      setDocuments(data.documents || [])
    } catch (err) {
      setError("No se pudieron cargar los documentos")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (documentId: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este documento?")) {
      return
    }

    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch(`/api/documents/${documentId}/delete`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error("Error al eliminar")
      loadDocuments()
    } catch (err) {
      setError("Error al eliminar documento")
    }
  }

  const getDocumentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      analysis: "Análisis",
      imaging: "Imagenología",
      lab: "Laboratorio",
      other: "Otro",
    }
    return labels[type] || type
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

  if (documents.length === 0) {
    return (
      <Card className="p-8 text-center">
        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
        <p className="text-muted-foreground">No hay documentos cargados</p>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {documents.map((doc) => (
        <Card key={doc.id} className="p-4">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <div className="flex items-start gap-2 mb-2">
                <FileText className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold">{doc.fileName}</h4>
                  <p className="text-sm text-muted-foreground">{getDocumentTypeLabel(doc.documentType)}</p>
                </div>
              </div>
              {doc.description && <p className="text-sm text-muted-foreground mb-2 ml-7">{doc.description}</p>}
              <div className="flex items-center gap-4 text-xs text-muted-foreground ml-7">
                <span>{(doc.fileSize / 1024 / 1024).toFixed(2)}MB</span>
                <span>{new Date(doc.uploadedAt).toLocaleDateString("es-ES")}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="text-muted-foreground hover:text-primary bg-transparent">
                <Download className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDelete(doc.id)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

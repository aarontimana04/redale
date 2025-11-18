"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertCircle, CheckCircle2, Upload, FileText, X } from "lucide-react"

interface DocumentUploadProps {
  patientId?: string
  onSuccess?: () => void
}

export function DocumentUpload({ patientId, onSuccess }: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [documentType, setDocumentType] = useState<"analysis" | "imaging" | "lab" | "other">("analysis")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const documentTypes = [
    { id: "analysis", label: "Análisis" },
    { id: "imaging", label: "Imagenología" },
    { id: "lab", label: "Laboratorio" },
    { id: "other", label: "Otro" },
  ]

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (!["image/jpeg", "image/png", "application/pdf"].includes(selectedFile.type)) {
        setError("Solo se permiten archivos PDF, JPG o PNG")
        return
      }

      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("El archivo no puede exceder 10MB")
        return
      }

      setFile(selectedFile)
      setError("")
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!file) {
      setError("Selecciona un archivo")
      return
    }

    setLoading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("documentType", documentType)
      formData.append("description", description)
      if (patientId) {
        formData.append("patientId", patientId)
      }

      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/documents", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Error al cargar documento")
        return
      }

      setSuccess(true)
      setTimeout(() => {
        setFile(null)
        setDescription("")
        setDocumentType("analysis")
        setSuccess(false)
        onSuccess?.()
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }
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
            <h3 className="font-semibold">Documento cargado exitosamente</h3>
            <p className="text-sm text-muted-foreground">Puedes verlo en tu historial</p>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Cargar Documento Médico</h3>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-2">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Tipo de Documento</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {documentTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setDocumentType(type.id as "analysis" | "imaging" | "lab" | "other")}
                className={`p-2 text-sm rounded-lg border-2 transition ${
                  documentType === type.id ? "border-primary bg-primary/10" : "border-border hover:border-primary"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary transition"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileSelect}
            className="hidden"
          />
          {file ? (
            <div className="flex items-center justify-center gap-2">
              <FileText className="w-6 h-6 text-primary" />
              <div className="text-left">
                <p className="font-medium text-sm">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)}MB</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setFile(null)
                  if (fileInputRef.current) {
                    fileInputRef.current.value = ""
                  }
                }}
                className="ml-auto p-1 hover:bg-destructive/10 rounded"
              >
                <X className="w-4 h-4 text-destructive" />
              </button>
            </div>
          ) : (
            <div>
              <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm font-medium">Arrastra tu archivo aquí</p>
              <p className="text-xs text-muted-foreground mt-1">
                o haz clic para seleccionar (PDF, JPG, PNG - Max 10MB)
              </p>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Descripción (Opcional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej: Radiografía de pecho, Análisis de sangre..."
            className="w-full p-3 border border-border rounded-lg bg-background resize-none"
            rows={3}
          />
        </div>

        <Button
          type="submit"
          disabled={!file || loading}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {loading ? "Cargando..." : "Cargar Documento"}
        </Button>
      </form>
    </Card>
  )
}

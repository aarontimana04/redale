"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AppointmentsList } from "@/components/appointments-list"
import { PrescriptionsList } from "@/components/prescriptions-list"
import { DocumentsList } from "@/components/documents-list"
import { TriageHistory } from "@/components/triage-history"
import { NotificationsPanel } from "@/components/notifications-panel"
import { Shield, LogOut, Calendar, FileText, Activity, Zap } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function PatientDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    const token = localStorage.getItem("auth_token")
    const role = localStorage.getItem("user_role")

    if (!token || role !== "patient") {
      router.push("/login")
      return
    }

    // Mock user data
    setUser({
      name: "Juan García",
      email: "juan@example.com",
      phone: "+58 412-1234567",
    })
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("auth_token")
    localStorage.removeItem("user_role")
    router.push("/")
  }

  if (!user) return null

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground py-4 px-4 shadow">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8" />
            <h1 className="text-2xl font-bold">MedConnect</h1>
          </div>
          <div className="flex items-center gap-4">
            <NotificationsPanel />
            <div className="w-px h-6 bg-primary-foreground/20"></div>
            <div className="text-right hidden sm:block">
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm opacity-90">{user.email}</p>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="bg-primary-foreground text-primary hover:bg-secondary hover:text-secondary-foreground"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Salir
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 pt-8 pb-16">
        {/* Welcome Card */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
          <h2 className="text-2xl font-bold mb-2">Bienvenido, {user.name.split(" ")[0]}</h2>
          <p className="text-muted-foreground">
            Accede a tus citas, recetas, documentos médicos y resultados de salud en un solo lugar seguro.
          </p>
        </Card>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Próxima Cita</p>
                <p className="font-semibold">No programada</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-secondary" />
              <div>
                <p className="text-xs text-muted-foreground">Recetas Activas</p>
                <p className="font-semibold">0</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-accent" />
              <div>
                <p className="text-xs text-muted-foreground">Documentos</p>
                <p className="font-semibold">0</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-yellow-600" />
              <div>
                <p className="text-xs text-muted-foreground">Alertas</p>
                <p className="font-semibold">0</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="overview">Inicio</TabsTrigger>
            <TabsTrigger value="appointments">Citas</TabsTrigger>
            <TabsTrigger value="prescriptions">Recetas</TabsTrigger>
            <TabsTrigger value="documents">Documentos</TabsTrigger>
            <TabsTrigger value="triage">Evaluaciones</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Próximas Citas</h3>
                <AppointmentsList />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-4">Recetas Activas</h3>
                <PrescriptionsList />
              </div>
            </div>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Gestionar Citas</h3>
                <AppointmentsList />
              </div>
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Información Importante</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Puedes agendar citas con nuestros médicos especializados</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Recibirás notificaciones automáticas 24 horas antes</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>Puedes cancelar con 2 horas de anticipación</span>
                  </li>
                </ul>
              </Card>
            </div>
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions">
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Mis Recetas Electrónicas</h3>
              <PrescriptionsList />
              <Card className="p-6 bg-primary/5 border-primary/20">
                <h3 className="font-semibold mb-2">Recetas Electrónicas</h3>
                <p className="text-sm text-muted-foreground">
                  Tus recetas están firmadas digitalmente y son válidas en todas las farmacias autorizadas. Puedes
                  descargar una copia en cualquier momento.
                </p>
              </Card>
            </div>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents">
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Documentos Médicos</h3>
              <DocumentsList />
              <Card className="p-6 bg-accent/5 border-accent/20">
                <h3 className="font-semibold mb-2">Gestión de Documentos</h3>
                <p className="text-sm text-muted-foreground">
                  Mantén todos tus análisis, resultados de laboratorio e imagenología organizados en un solo lugar.
                  Puedes compartirlos fácilmente con tus médicos.
                </p>
              </Card>
            </div>
          </TabsContent>

          {/* Triage Tab */}
          <TabsContent value="triage">
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Historial de Evaluaciones</h3>
              <TriageHistory />
              <Card className="p-6 bg-yellow-50 border-yellow-200">
                <h3 className="font-semibold mb-2">Evaluaciones de Síntomas</h3>
                <p className="text-sm text-muted-foreground">
                  Completa una evaluación rápida de síntomas para obtener una recomendación del nivel de urgencia. Esta
                  herramienta es orientativa y no reemplaza la consulta con un profesional.
                </p>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}

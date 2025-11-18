"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Shield, LogOut, Users, Calendar, FileText } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PrescriptionForm } from "@/components/prescription-form"
import { AppointmentsList } from "@/components/appointments-list"
import { NotificationsPanel } from "@/components/notifications-panel"

export default function DoctorDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    const token = localStorage.getItem("auth_token")
    const role = localStorage.getItem("user_role")

    if (!token || role !== "doctor") {
      router.push("/login")
      return
    }

    // Mock user data
    setUser({
      name: "Dr. Carlos López",
      email: "doctor@medconnect.com",
      specialty: "Medicina General",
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
            <h1 className="text-2xl font-bold">MedConnect - Médico</h1>
          </div>
          <div className="flex items-center gap-4">
            <NotificationsPanel />
            <div className="w-px h-6 bg-primary-foreground/20"></div>
            <div className="text-right hidden sm:block">
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm opacity-90">{user.specialty}</p>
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
          <h2 className="text-2xl font-bold mb-2">Bienvenido, Dr./Dra. {user.name.split(" ")[1]}</h2>
          <p className="text-muted-foreground">
            Gestiona tus citas, emite recetas electrónicas y accede a los registros de tus pacientes de forma segura.
          </p>
        </Card>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Citas Hoy</p>
                <p className="font-semibold">0</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-secondary" />
              <div>
                <p className="text-xs text-muted-foreground">Mis Pacientes</p>
                <p className="font-semibold">0</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-accent" />
              <div>
                <p className="text-xs text-muted-foreground">Recetas Emitidas</p>
                <p className="font-semibold">0</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="overview">Inicio</TabsTrigger>
            <TabsTrigger value="appointments">Citas</TabsTrigger>
            <TabsTrigger value="prescriptions">Recetas</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 bg-primary/5 border-primary/20">
                <h3 className="font-semibold mb-3">Acciones Rápidas</h3>
                <div className="space-y-2">
                  <Button className="w-full justify-start bg-primary text-primary-foreground hover:bg-primary/90">
                    <FileText className="w-4 h-4 mr-2" />
                    Emitir Receta Electrónica
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Calendar className="w-4 h-4 mr-2" />
                    Ver Mis Citas
                  </Button>
                </div>
              </Card>

              <Card className="p-6 bg-secondary/5 border-secondary/20">
                <h3 className="font-semibold mb-3">Información</h3>
                <p className="text-sm text-muted-foreground">
                  Como médico, puedes emitir recetas digitales a tus pacientes, acceder a su historial y gestionar tus
                  citas disponibles.
                </p>
              </Card>
            </div>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments">
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Mis Citas</h3>
              <AppointmentsList />
            </div>
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions">
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Emitir Receta Electrónica</h3>
              <PrescriptionForm onSuccess={() => {}} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar, FileText, Shield, Bell, Activity, Upload } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Activity className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-primary">MedConnect</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/login">Iniciar Sesión</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Registrarse</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl font-bold mb-6 text-balance">Tu Salud, Siempre Conectada</h2>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-balance">
          Plataforma integral de telesalud que conecta pacientes y médicos para una atención médica eficiente y segura
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/register">Comenzar Ahora</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">Acceder</Link>
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center mb-12">Características Principales</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <Calendar className="w-12 h-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">Citas en Línea</h4>
              <p className="text-muted-foreground">
                Agenda, modifica o cancela citas médicas con disponibilidad en tiempo real
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <Activity className="w-12 h-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">Triage Inteligente</h4>
              <p className="text-muted-foreground">Evalúa tus síntomas y recibe priorización automática de atención</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <FileText className="w-12 h-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">Recetas Electrónicas</h4>
              <p className="text-muted-foreground">Recibe y descarga recetas digitales validadas por tu médico</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <Upload className="w-12 h-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">Documentos Médicos</h4>
              <p className="text-muted-foreground">Sube y gestiona análisis, estudios y documentos clínicos</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <Bell className="w-12 h-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">Notificaciones</h4>
              <p className="text-muted-foreground">
                Recibe recordatorios de citas, alertas y avisos médicos importantes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <Shield className="w-12 h-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">Seguridad Total</h4>
              <p className="text-muted-foreground">Autenticación segura y auditoría completa de todas las acciones</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <Card className="max-w-3xl mx-auto bg-primary text-primary-foreground">
          <CardContent className="pt-12 pb-12">
            <h3 className="text-3xl font-bold mb-4">¿Listo para mejorar tu atención médica?</h3>
            <p className="text-lg mb-8 opacity-90">Únete a MedConnect y experimenta la telesalud del futuro</p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/register">Crear Cuenta Gratuita</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>&copy; 2025 MedConnect. Plataforma de Telesalud Integral.</p>
        </div>
      </footer>
    </div>
  )
}

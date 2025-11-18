"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Bell, Calendar, FileText, AlertTriangle, DollarSign, Activity, Download, Loader2 } from "lucide-react"

interface Notification {
  id: string
  userId: string
  type: "appointment" | "prescription" | "document" | "health_alert" | "payment" | "triage"
  title: string
  message: string
  read: boolean
  createdAt: string
}

export function NotificationsList() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const response = await fetch("/api/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error("Error")
      const data = await response.json()
      setNotifications(data.notifications || [])
    } catch (err) {
      console.error("Error loading notifications:", err)
    } finally {
      setLoading(false)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "appointment":
        return <Calendar className="w-5 h-5 text-primary" />
      case "prescription":
        return <FileText className="w-5 h-5 text-secondary" />
      case "document":
        return <Download className="w-5 h-5 text-accent" />
      case "health_alert":
        return <AlertTriangle className="w-5 h-5 text-destructive" />
      case "payment":
        return <DollarSign className="w-5 h-5 text-yellow-600" />
      case "triage":
        return <Activity className="w-5 h-5 text-orange-600" />
      default:
        return <Bell className="w-5 h-5" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    )
  }

  if (notifications.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
        <p className="text-muted-foreground">No hay notificaciones</p>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {notifications.map((notification) => (
        <Card key={notification.id} className={`p-4 ${!notification.read ? "bg-primary/5 border-primary/20" : ""}`}>
          <div className="flex gap-3">
            <div className="flex-shrink-0">{getNotificationIcon(notification.type)}</div>
            <div className="flex-1">
              <h4 className="font-semibold">{notification.title}</h4>
              <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {new Date(notification.createdAt).toLocaleString("es-ES")}
              </p>
            </div>
            {!notification.read && <div className="w-3 h-3 bg-primary rounded-full flex-shrink-0 mt-2"></div>}
          </div>
        </Card>
      ))}
    </div>
  )
}

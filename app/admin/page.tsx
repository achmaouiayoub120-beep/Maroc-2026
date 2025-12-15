"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Users, CheckCircle, Clock, XCircle, ArrowRight } from "lucide-react"
import { createBrowserClient, type Application } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState({
    total: 0,
    accepted: 0,
    rejected: 0,
    pending: 0,
  })
  const [recentApplications, setRecentApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setIsLoading(true)
      const supabase = createBrowserClient()

      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) throw error

      const applications = data || []

      setStats({
        total: applications.length,
        accepted: applications.filter((a) => a.status === "accepted").length,
        rejected: applications.filter((a) => a.status === "rejected").length,
        pending: applications.filter((a) => a.status === "new").length,
      })

      setRecentApplications(applications.slice(0, 5))
    } catch (error: any) {
      console.error("Error loading stats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground" style={{ fontFamily: "var(--font-bebas)" }}>
            TABLEAU DE BORD
          </h1>
          <p className="text-muted-foreground mt-1">Vue d ensemble de la gestion CAN Morocco 2025</p>
        </div>
        <Image
          src="/images/can2025-logo.png"
          alt="CAN Morocco 2025"
          width={120}
          height={40}
          className="h-10 w-auto object-contain hidden sm:block"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total candidatures</p>
                <p className="text-2xl font-bold mt-1">{stats.total}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Acceptés</p>
                <p className="text-2xl font-bold mt-1">{stats.accepted}</p>
                <p className="text-xs text-green-500 mt-1">
                  {stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}% du total
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">En attente</p>
                <p className="text-2xl font-bold mt-1">{stats.pending}</p>
                <p className="text-xs text-yellow-500 mt-1">À traiter</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-yellow-500/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Refusés</p>
                <p className="text-2xl font-bold mt-1">{stats.rejected}</p>
                <p className="text-xs text-destructive mt-1">
                  {stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0}% du total
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="h-6 w-6 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Applications */}
      <Card>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Candidatures récentes</h2>
            <Button variant="outline" asChild>
              <Link href="/admin/volunteers">
                Voir toutes
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          {isLoading ? (
            <p className="text-muted-foreground">Chargement...</p>
          ) : recentApplications.length === 0 ? (
            <p className="text-muted-foreground">Aucune candidature pour le moment</p>
          ) : (
            <div className="space-y-3">
              {recentApplications.map((app) => (
                <div key={app.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50">
                  <div>
                    <p className="font-medium">
                      {app.prenom} {app.nom}
                    </p>
                    <p className="text-sm text-muted-foreground">{app.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">
                      {new Date(app.created_at).toLocaleDateString("fr-FR")}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        app.status === "accepted"
                          ? "bg-green-500/10 text-green-500"
                          : app.status === "rejected"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-yellow-500/10 text-yellow-500"
                      }`}
                    >
                      {app.status === "accepted" ? "Accepté" : app.status === "rejected" ? "Refusé" : "En attente"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

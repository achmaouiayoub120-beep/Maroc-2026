"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Download, Save, Loader2, Mail, Phone, Calendar, MapPin, Globe, FileText } from "lucide-react"
import { createBrowserClient, type Application } from "@/lib/supabase"
import { toast } from "sonner"

export default function ApplicationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const applicationId = parseInt(params.id as string)
  const [application, setApplication] = useState<Application | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<"new" | "accepted" | "rejected">("new")

  useEffect(() => {
    loadApplication()
  }, [applicationId])

  const loadApplication = async () => {
    try {
      setIsLoading(true)
      const supabase = createBrowserClient()

      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .eq("id", applicationId)
        .single()

      if (error) throw error

      setApplication(data)
      setSelectedStatus(data.status)
    } catch (error: any) {
      console.error("Error loading application:", error)
      toast.error("Erreur lors du chargement de la candidature")
      router.push("/admin/volunteers")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    if (!application) return

    try {
      setIsSaving(true)
      const supabase = createBrowserClient()

      const { error } = await supabase
        .from("applications")
        .update({ status: selectedStatus })
        .eq("id", application.id)

      if (error) throw error

      toast.success("Statut mis à jour avec succès")
      setApplication({ ...application, status: selectedStatus })
    } catch (error: any) {
      console.error("Error updating application:", error)
      toast.error("Erreur lors de la mise à jour")
    } finally {
      setIsSaving(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge className="bg-green-500 text-white">Accepté</Badge>
      case "rejected":
        return <Badge variant="destructive">Refusé</Badge>
      case "new":
        return <Badge className="bg-yellow-500 text-white">En attente</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!application) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Candidature non trouvée</p>
        <Button onClick={() => router.push("/admin/volunteers")} className="mt-4">
          Retour à la liste
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/admin/volunteers")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour
        </Button>
        <div className="flex items-center gap-4">
          <div>{getStatusBadge(application.status)}</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations personnelles</CardTitle>
              <CardDescription>Détails du candidat</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Prénom</p>
                  <p className="font-medium">{application.prenom}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Nom</p>
                  <p className="font-medium">{application.nom}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Email</p>
                  <p className="font-medium">{application.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Téléphone</p>
                  <p className="font-medium">{application.telephone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Date de naissance</p>
                  <p className="font-medium">
                    {new Date(application.date_naissance).toLocaleDateString("fr-FR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Nationalité</p>
                  <p className="font-medium">{application.nationalite}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Ville de préférence</p>
                  <p className="font-medium">{application.ville.charAt(0).toUpperCase() + application.ville.slice(1)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CV */}
          {application.cv_url && (
            <Card>
              <CardHeader>
                <CardTitle>Curriculum Vitae</CardTitle>
                <CardDescription>Fichier CV du candidat</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">CV - {application.prenom} {application.nom}</p>
                      <p className="text-sm text-muted-foreground">Fichier PDF</p>
                    </div>
                  </div>
                  <Button onClick={() => window.open(application.cv_url!, "_blank")} variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Télécharger
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
              <CardDescription>Gérer la candidature</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Statut</label>
                <Select value={selectedStatus} onValueChange={(value: "new" | "accepted" | "rejected") => setSelectedStatus(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">En attente</SelectItem>
                    <SelectItem value="accepted">Accepté</SelectItem>
                    <SelectItem value="rejected">Refusé</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleSave} className="w-full" disabled={isSaving || selectedStatus === application.status}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sauvegarde...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Sauvegarder
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <p className="text-muted-foreground">Date de candidature</p>
                <p className="font-medium">
                  {new Date(application.created_at).toLocaleDateString("fr-FR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              {application.updated_at !== application.created_at && (
                <div>
                  <p className="text-muted-foreground">Dernière mise à jour</p>
                  <p className="font-medium">
                    {new Date(application.updated_at).toLocaleDateString("fr-FR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}


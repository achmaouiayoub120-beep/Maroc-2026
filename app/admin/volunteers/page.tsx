"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, Search, CheckCircle, XCircle, Mail, Phone, MapPin, UserCheck, UserX, Clock, Eye, Download, Trash2, Loader2 } from "lucide-react"
import { createBrowserClient, type Application } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function VolunteersPage() {
  const router = useRouter()
  const [applications, setApplications] = useState<Application[]>([])
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [applicationToDelete, setApplicationToDelete] = useState<Application | null>(null)
  const [stats, setStats] = useState({
    total: 0,
    accepted: 0,
    rejected: 0,
    pending: 0,
  })

  useEffect(() => {
    loadApplications()
  }, [])

  useEffect(() => {
    filterApplications()
  }, [applications, searchQuery, filterStatus])

  const loadApplications = async () => {
    try {
      setIsLoading(true)
      const supabase = createBrowserClient()

      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) throw error

      setApplications(data || [])
      calculateStats(data || [])
    } catch (error: any) {
      console.error("Error loading applications:", error)
      toast.error("Erreur lors du chargement des candidatures")
    } finally {
      setIsLoading(false)
    }
  }

  const calculateStats = (apps: Application[]) => {
    setStats({
      total: apps.length,
      accepted: apps.filter((a) => a.status === "accepted").length,
      rejected: apps.filter((a) => a.status === "rejected").length,
      pending: apps.filter((a) => a.status === "new").length,
    })
  }

  const filterApplications = () => {
    let filtered = applications

    // Recherche par nom ou email
    if (searchQuery) {
      filtered = filtered.filter(
        (app) =>
          `${app.prenom} ${app.nom}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.email.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filtre par statut
    if (filterStatus !== "all") {
      filtered = filtered.filter((app) => app.status === filterStatus)
    }

    setFilteredApplications(filtered)
  }

  const handleStatusChange = async (applicationId: number, newStatus: "accepted" | "rejected" | "new") => {
    try {
      const supabase = createBrowserClient()

      const { error } = await supabase
        .from("applications")
        .update({ status: newStatus })
        .eq("id", applicationId)

      if (error) throw error

      toast.success("Statut mis à jour avec succès")
      loadApplications()
    } catch (error: any) {
      console.error("Error updating status:", error)
      toast.error("Erreur lors de la mise à jour du statut")
    }
  }

  const handleDelete = async () => {
    if (!applicationToDelete) return

    try {
      const supabase = createBrowserClient()

      // Supprimer le CV du storage si présent
      if (applicationToDelete.cv_url) {
        const fileName = applicationToDelete.cv_url.split("/").pop()
        if (fileName) {
          await supabase.storage.from("cvs").remove([`cvs/${fileName}`])
        }
      }

      // Supprimer la candidature
      const { error } = await supabase.from("applications").delete().eq("id", applicationToDelete.id)

      if (error) throw error

      toast.success("Candidature supprimée avec succès")
      setDeleteDialogOpen(false)
      setApplicationToDelete(null)
      loadApplications()
    } catch (error: any) {
      console.error("Error deleting application:", error)
      toast.error("Erreur lors de la suppression")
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

  const getInitials = (prenom: string, nom: string) => {
    return `${prenom[0]}${nom[0]}`.toUpperCase()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground" style={{ fontFamily: "var(--font-bebas)" }}>
          GESTION DES BENEVOLES
        </h1>
        <p className="text-muted-foreground mt-1">Gerez les candidatures et les affectations des benevoles</p>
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
                <p className="text-xs text-secondary mt-1">
                  {stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}% du total
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <UserCheck className="h-6 w-6 text-green-500" />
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
                <p className="text-xs text-accent mt-1">À traiter</p>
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
                <UserX className="h-6 w-6 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par nom ou email..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="new">En attente</SelectItem>
                <SelectItem value="accepted">Accepté</SelectItem>
                <SelectItem value="rejected">Refusé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Applications Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Liste des candidats
          </CardTitle>
          <CardDescription>{filteredApplications.length} candidat(s) trouvé(s)</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune candidature trouvée</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Benevole</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Ville</TableHead>
                  <TableHead>Date candidature</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApplications.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {getInitials(application.prenom, application.nom)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">
                          {application.prenom} {application.nom}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          {application.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {application.telephone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        {application.ville.charAt(0).toUpperCase() + application.ville.slice(1)}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(application.created_at).toLocaleDateString("fr-FR")}
                    </TableCell>
                    <TableCell>{getStatusBadge(application.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => router.push(`/admin/volunteers/${application.id}`)}
                          title="Voir les détails"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {application.cv_url && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => window.open(application.cv_url!, "_blank")}
                            title="Télécharger le CV"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                        {application.status === "new" && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-green-500 hover:text-green-600"
                              onClick={() => handleStatusChange(application.id, "accepted")}
                              title="Accepter"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive"
                              onClick={() => handleStatusChange(application.id, "rejected")}
                              title="Refuser"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => {
                            setApplicationToDelete(application)
                            setDeleteDialogOpen(true)
                          }}
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer la candidature de {applicationToDelete?.prenom}{" "}
              {applicationToDelete?.nom} ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

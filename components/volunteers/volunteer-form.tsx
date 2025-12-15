"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, CheckCircle, Upload, FileText, AlertCircle } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase"
import { toast } from "sonner"

const cities = [
  { value: "casablanca", label: "Casablanca" },
  { value: "rabat", label: "Rabat" },
  { value: "marrakech", label: "Marrakech" },
  { value: "tanger", label: "Tanger" },
  { value: "fes", label: "Fes" },
  { value: "agadir", label: "Agadir" },
]

export function VolunteerForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [formData, setFormData] = useState({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
    date_naissance: "",
    nationalite: "",
    ville: "",
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Le fichier CV ne doit pas dépasser 5MB")
        return
      }
      // Vérifier le type (PDF uniquement)
      if (file.type !== "application/pdf") {
        toast.error("Veuillez télécharger un fichier PDF")
        return
      }
      setCvFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const supabase = createBrowserClient()

      let cvUrl: string | null = null

      // Upload du CV si présent
      if (cvFile) {
        const fileExt = cvFile.name.split(".").pop()
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
        const filePath = `cvs/${fileName}`

        const { error: uploadError, data: uploadData } = await supabase.storage
          .from("cvs")
          .upload(filePath, cvFile, {
            cacheControl: "3600",
            upsert: false,
          })

        if (uploadError) {
          throw new Error(`Erreur lors de l'upload du CV: ${uploadError.message}`)
        }

        // Récupérer l'URL publique du fichier
        const { data: urlData } = supabase.storage.from("cvs").getPublicUrl(filePath)
        cvUrl = urlData.publicUrl
      }

      // Enregistrer les données dans la table applications
      const { error: insertError } = await supabase.from("applications").insert({
        prenom: formData.prenom,
        nom: formData.nom,
        email: formData.email,
        telephone: formData.telephone,
        date_naissance: formData.date_naissance,
        nationalite: formData.nationalite,
        ville: formData.ville,
        cv_url: cvUrl,
        status: "new",
      })

      if (insertError) {
        throw new Error(`Erreur lors de l'enregistrement: ${insertError.message}`)
      }

      toast.success("Candidature envoyée avec succès !")
      setIsSubmitted(true)
    } catch (error: any) {
      console.error("Form submission error:", error)
      toast.error(error.message || "Une erreur est survenue. Veuillez réessayer.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <section id="apply" className="py-16 bg-background">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <Card className="text-center py-12">
            <CardContent>
              <div className="mx-auto w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center mb-6">
                <CheckCircle className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-bebas)" }}>
                CANDIDATURE ENVOYEE !
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Merci pour votre candidature. Notre equipe examinera votre dossier et vous contactera dans les prochains
                jours.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    )
  }

  return (
    <section id="apply" className="py-16 bg-background">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-bebas)" }}>
            POSTULER MAINTENANT
          </h2>
          <p className="text-muted-foreground">Remplissez le formulaire ci-dessous pour rejoindre notre equipe</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Formulaire de candidature</CardTitle>
            <CardDescription>Tous les champs marques d'un * sont obligatoires</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prenom">Prenom *</Label>
                  <Input
                    id="prenom"
                    placeholder="Jean"
                    required
                    disabled={isSubmitting}
                    value={formData.prenom}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom *</Label>
                  <Input
                    id="nom"
                    placeholder="Dupont"
                    required
                    disabled={isSubmitting}
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  required
                  disabled={isSubmitting}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="telephone">Telephone *</Label>
                <Input
                  id="telephone"
                  type="tel"
                  placeholder="+212 6XX XX XX XX"
                  required
                  disabled={isSubmitting}
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date_naissance">Date de naissance *</Label>
                  <Input
                    id="date_naissance"
                    type="date"
                    required
                    disabled={isSubmitting}
                    value={formData.date_naissance}
                    onChange={(e) => setFormData({ ...formData, date_naissance: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nationalite">Nationalite *</Label>
                  <Input
                    id="nationalite"
                    placeholder="Marocaine"
                    required
                    disabled={isSubmitting}
                    value={formData.nationalite}
                    onChange={(e) => setFormData({ ...formData, nationalite: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ville">Ville de preference *</Label>
                <Select
                  required
                  disabled={isSubmitting}
                  value={formData.ville}
                  onValueChange={(value) => setFormData({ ...formData, ville: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selectionnez une ville" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city.value} value={city.value}>
                        {city.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* CV Upload */}
              <div className="space-y-2">
                <Label htmlFor="cv">Curriculum Vitae (PDF) *</Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="cv"
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                    className="cursor-pointer"
                  />
                  {cvFile && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      <span>{cvFile.name}</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Format PDF uniquement, maximum 5MB</p>
              </div>

              {/* Terms */}
              <div className="flex items-start gap-2">
                <Checkbox id="terms" required disabled={isSubmitting} className="mt-0.5" />
                <Label htmlFor="terms" className="text-sm font-normal leading-relaxed cursor-pointer">
                  J'accepte les conditions de participation et autorise le traitement de mes donnees personnelles *
                </Label>
              </div>

              <Button type="submit" className="w-full bg-secondary hover:bg-secondary/90" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Envoyer ma candidature
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

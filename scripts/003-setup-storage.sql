-- Script pour configurer le Storage Supabase pour les CV
-- À exécuter dans le SQL Editor de Supabase

-- Note: La création de buckets se fait normalement via l'interface Supabase Storage
-- Ce script contient les commandes SQL pour configurer les politiques RLS

-- Après avoir créé le bucket "cvs" via l'interface:
-- 1. Allez dans Storage > New bucket
-- 2. Nom: "cvs"
-- 3. Public bucket: Activé (pour permettre le téléchargement des CV)

-- Politiques RLS pour le bucket cvs

-- Permettre l'insertion publique (pour le formulaire de candidature)
CREATE POLICY "Public can upload CVs"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (
  bucket_id = 'cvs' AND
  (storage.foldername(name))[1] = 'cvs'
);

-- Permettre la lecture publique (pour télécharger les CV)
CREATE POLICY "Public can read CVs"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'cvs');

-- Permettre aux admins de supprimer les CV
CREATE POLICY "Admins can delete CVs"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'cvs' AND
  EXISTS (
    SELECT 1 FROM admins 
    WHERE admins.id = auth.uid()
  )
);


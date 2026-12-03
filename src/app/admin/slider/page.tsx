
"use client";

import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  Save,
  RefreshCw,
} from "lucide-react";

type Slide = {
  _id: string;
  image: string;
  category: string;
  title: string;
  description: string;
  button: string;
  link: string;
  active: boolean;
  order: number;
};

const emptyForm = {
  image: "",
  category: "Actualité",
  title: "",
  description: "",
  button: "Découvrir",
  link: "/infos/articles",
  active: true,
  order: 0,
};

export default function AdminSliderPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadSlides() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/slides");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Impossible de charger les diapositives.");
      }

      setSlides(data.slides || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSlides();
  }, []);

  function updateField(
    field: keyof typeof emptyForm,
    value: string | boolean | number
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setSuccess("");
  }

  function editSlide(slide: Slide) {
    setForm({
      image: slide.image,
      category: slide.category || "",
      title: slide.title,
      description: slide.description || "",
      button: slide.button || "",
      link: slide.link || "",
      active: slide.active,
      order: slide.order ?? 0,
    });

    setEditingId(slide._id);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("L'image ne doit pas dépasser 5 Mo.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/slides/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Échec de l'envoi de l'image.");
      }

      updateField("image", data.image);
      setSuccess("Image téléversée avec succès.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur pendant l'upload."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function saveSlide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.image.trim()) {
      setError("Veuillez téléverser une image.");
      return;
    }

    if (!form.title.trim()) {
      setError("Veuillez saisir un titre.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const url = editingId
        ? `/api/admin/slides/${editingId}`
        : "/api/admin/slides";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Impossible d'enregistrer la diapositive.");
      }

      setSuccess(
        editingId
          ? "Diapositive modifiée avec succès."
          : "Diapositive ajoutée avec succès."
      );

      resetForm();
      await loadSlides();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleSlide(slide: Slide) {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(`/api/admin/slides/${slide._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !slide.active }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Impossible de modifier le statut.");
      }

      setSuccess("Statut de la diapositive mis à jour.");
      await loadSlides();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    }
  }

  async function deleteSlide(slide: Slide) {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la diapositive « ${slide.title} » ?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`/api/admin/slides/${slide._id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Impossible de supprimer la diapositive.");
      }

      setSuccess("Diapositive supprimée.");
      if (editingId === slide._id) resetForm();
      await loadSlides();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600";

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Gestion du slider
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez les images et les contenus affichés sur la page d&apos;accueil.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSlides}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-gray-900">
            {editingId ? "Modifier une diapositive" : "Ajouter une diapositive"}
          </h2>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600"
            >
              <X size={16} />
              Annuler
            </button>
          )}
        </div>

        <form onSubmit={saveSlide} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Image du slider *
              </label>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-5 text-sm font-medium text-gray-600 hover:border-red-500 hover:text-red-600">
                <Upload size={20} />
                {uploading ? "Téléversement..." : "Choisir une image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={uploadImage}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              {form.image && (
                <div className="mt-3 overflow-hidden rounded-lg border">
                  <img
                    src={form.image}
                    alt="Aperçu de la diapositive"
                    className="h-40 w-full object-cover"
                  />
                </div>
              )}

              <p className="mt-2 text-xs text-gray-500">
                JPEG, PNG, WebP ou GIF — 5 Mo maximum.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Catégorie
                </label>
                <input
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  placeholder="Ex. Actualité"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Titre *
                </label>
                <input
                  className={inputClass}
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="Titre de la diapositive"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  className={inputClass}
                  rows={3}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Courte description..."
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Texte du bouton
              </label>
              <input
                className={inputClass}
                value={form.button}
                onChange={(e) => updateField("button", e.target.value)}
                placeholder="Découvrir"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Lien du bouton
              </label>
              <input
                className={inputClass}
                value={form.link}
                onChange={(e) => updateField("link", e.target.value)}
                placeholder="/infos/articles"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Ordre d&apos;affichage
              </label>
              <input
                type="number"
                className={inputClass}
                value={form.order}
                onChange={(e) =>
                  updateField("order", Number(e.target.value))
                }
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => updateField("active", e.target.checked)}
              className="h-4 w-4 accent-red-600"
            />
            Afficher cette diapositive sur la page d&apos;accueil
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {saving
                ? "Enregistrement..."
                : editingId
                  ? "Enregistrer les modifications"
                  : "Ajouter au slider"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            Diapositives enregistrées
          </h2>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
            {slides.length} élément(s)
          </span>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">
            Chargement des diapositives...
          </p>
        ) : slides.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
            Aucune diapositive enregistrée pour le moment.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {slides.map((slide) => (
              <article
                key={slide._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="relative">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="h-44 w-full object-cover"
                  />
                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      slide.active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {slide.active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-3 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
                      {slide.category}
                    </p>
                    <h3 className="mt-1 font-bold text-gray-900">
                      {slide.title}
                    </h3>
                    {slide.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                        {slide.description}
                      </p>
                    )}
                  </div>

                  <p className="text-xs text-gray-400">
                    Ordre d&apos;affichage : {slide.order}
                  </p>

                  <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => editSlide(slide)}
                      className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50"
                    >
                      <Pencil size={14} />
                      Modifier
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSlide(slide)}
                      className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50"
                    >
                      {slide.active ? <EyeOff size={14} /> : <Eye size={14} />}
                      {slide.active ? "Désactiver" : "Activer"}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteSlide(slide)}
                      className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Supprimer
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

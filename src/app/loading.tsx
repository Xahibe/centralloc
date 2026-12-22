/** Une ligne fine en haut : pas de voile sur la page ni d'image à dessiner. */
export default function Loading() {
  return (
    <div className="min-h-[70vh]" role="status">
      <div className="loading-line" />
      <span className="sr-only">Chargement…</span>
    </div>
  );
}

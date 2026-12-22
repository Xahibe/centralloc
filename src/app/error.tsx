"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="px-4 text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Une erreur est survenue</h2>
        <p className="text-gray-600">La page n’a pas pu s’afficher. Réessayez dans quelques instants.</p>
        <button
          onClick={reset}
          className="px-6 py-3 bg-[#C2410C] text-white rounded-full font-semibold hover:bg-[#9A3412] transition"
        >
          Réessayer
        </button>
      </div>
    </div>
  );
}
"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Une erreur est survenue</h2>
        <p className="text-gray-600">{error.message}</p>
        <button
          onClick={reset}
          className="px-6 py-3 bg-[#FF385C] text-white rounded-full font-semibold hover:bg-[#D90B5E] transition"
        >
          Réessayer
        </button>
      </div>
    </div>
  );
}
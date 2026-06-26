import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-bold text-gray-900">404</h1>
        <p className="text-xl text-gray-600">Page introuvable</p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-[#FF385C] text-white rounded-full font-semibold hover:bg-[#D90B5E] transition"
        >
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
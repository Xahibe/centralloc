"use client";
import { MessageCircle, Facebook, Twitter } from "lucide-react";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-full text-sm font-medium hover:bg-green-800 transition"
      >
        <MessageCircle className="w-4 h-4" />
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 bg-white text-ink rounded-full text-sm font-medium hover:bg-gray-50 transition"
      >
        <Facebook className="w-4 h-4" />
        Facebook
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 bg-white text-ink rounded-full text-sm font-medium hover:bg-gray-50 transition"
      >
        <Twitter className="w-4 h-4" />
        Twitter
      </a>
    </div>
  );
}
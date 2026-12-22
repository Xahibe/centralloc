"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SearchBar() {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionsRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (location.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/locations?q=${encodeURIComponent(location)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
          setShowSuggestions(data.length > 0);
        }
      } catch (error) {
        // ignore
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [location]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    const params = new URLSearchParams();
    if (location) params.set("q", location);
    if (type) params.set("type", type);
    router.push(`/search?${params.toString()}`);
  };

  const selectSuggestion = (suggestion: string) => {
    setLocation(suggestion);
    setShowSuggestions(false);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="relative flex h-14 items-center bg-white rounded-full border border-gray-200 shadow-md hover:shadow-lg transition-shadow"
    >
      <div className="flex min-w-0 items-center flex-1 px-5 py-3 relative">
        <MapPin className="w-5 h-5 text-gray-400 mr-2" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Localité, mot-clé..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0) setShowSuggestions(true);
          }}
          className="min-w-0 flex-1 bg-transparent outline-none text-base sm:text-sm text-gray-700 placeholder:text-gray-400"
          autoComplete="off"
        />
        {showSuggestions && suggestions.length > 0 && (
          <ul
            ref={suggestionsRef}
            className="absolute top-full left-0 mt-2 min-w-[16rem] w-full bg-white rounded-2xl shadow-lg border border-gray-200 z-50 py-2 overflow-hidden"
          >
            {suggestions.map((s) => (
              <li
                key={s}
                onClick={() => selectSuggestion(s)}
                className="px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <MapPin className="inline w-4 h-4 text-gray-400 mr-2" />
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="h-6 w-px bg-gray-200 hidden sm:block" />

      <div className="flex items-center px-5 py-3 hidden sm:flex">
        <Home className="w-5 h-5 text-gray-400 mr-2" />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-transparent outline-none text-sm text-gray-700 cursor-pointer"
        >
          <option value="">Type de bien</option>
          <option value="APARTMENT">Appartement</option>
          <option value="HOUSE">Maison</option>
          <option value="HOTEL_ROOM">Chambre d'hôtel</option>
          <option value="VILLA">Villa</option>
        </select>
      </div>

      <div className="pr-1.5">
        <Button
          type="submit"
          size="icon"
          aria-label="Rechercher"
          className="h-11 w-11 rounded-full bg-brand hover:bg-brand-dark"
        >
          <Search className="w-4 h-4" />
        </Button>
      </div>
    </form>
  );
}
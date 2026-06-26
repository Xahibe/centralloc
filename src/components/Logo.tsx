import Link from "next/link";
import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className ?? ""}`}>
      <Image src="/logo.svg" width={32} height={32} alt="CentralLoc" />
      <span className="text-xl font-bold text-gray-900">CentralLoc</span>
    </Link>
  );
}
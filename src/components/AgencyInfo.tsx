import Image from "next/image";
import { Building2, Phone, Mail, CheckCircle2 } from "lucide-react";
import type { Agency } from "@prisma/client";

interface AgencyInfoProps {
  agency: Pick<Agency, "name" | "logoUrl" | "phone" | "contactEmail" | "verified">;
}

export function AgencyInfo({ agency }: AgencyInfoProps) {
  return (
    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
      <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white border border-gray-200">
        {agency.logoUrl ? (
          <Image src={agency.logoUrl} alt={agency.name} fill className="object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Building2 className="w-6 h-6 text-gray-400" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold text-gray-900 break-words">{agency.name}</h4>
          {agency.verified && (
            <span className="text-green-600 flex items-center gap-1 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Vérifiée
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600 mt-1">
          {agency.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3" /> {agency.phone}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Mail className="w-3 h-3" /> {agency.contactEmail}
          </span>
        </div>
      </div>
    </div>
  );
}
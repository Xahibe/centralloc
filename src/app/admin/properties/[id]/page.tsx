import { PropertyForm } from "./PropertyForm";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PropertyEditPage(props: Props) {
  const params = await props.params;
  try {
    const { prisma } = await import("@/lib/prisma");
    let property = null;
    if (params.id !== "new") {
      property = await prisma.property.findUnique({
        where: { id: params.id },
        include: {
          photos: { orderBy: { order: "asc" } },
          availability: { where: { status: "UNAVAILABLE", date: { gte: new Date(new Date().toISOString().slice(0, 10)) } } },
        },
      });
      if (!property) return <p className="text-red-500">Bien introuvable.</p>;
    }
    const agencies = await prisma.agency.findMany({
      where: { active: true },
      select: { id: true, name: true },
    });
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {params.id === "new" ? "Nouveau bien" : "Modifier le bien"}
        </h1>
        <PropertyForm initialData={property} agencies={agencies} />
      </div>
    );
  } catch (error) {
    console.error(error);
    return <p className="text-red-500">Erreur de chargement.</p>;
  }
}
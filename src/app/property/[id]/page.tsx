export default function PropertyDetail({ params }: { params: { id: string } }) {
  return <div className="p-8 text-center">Chargement du bien {params.id}...</div>;
}
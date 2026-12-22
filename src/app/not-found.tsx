import { LostSearch } from "@/components/LostSearch";

export default function NotFound() {
  return (
    <LostSearch
      code="404"
      title="Perdu dans le quartier ?"
      text="Cette page n’existe pas ou le bien n’est plus proposé. Repartez d’un lieu que vous connaissez."
    />
  );
}

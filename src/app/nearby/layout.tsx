import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Trouver un logement près de son école ou de son travail",
  description: "Indiquez jusqu’à trois lieux de votre quotidien : CentralLoc classe les logements à louer selon leur distance à vol d’oiseau.",
  path: "/nearby",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

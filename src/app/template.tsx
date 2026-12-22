/** Fondu court à chaque changement de page (remonté par Next à chaque navigation). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}

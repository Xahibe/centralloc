// Regroupe des dates par mois sur les 6 derniers mois, mois vides compris.
export function lastSixMonths(dates: Date[]) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return {
      label: month.toLocaleDateString("fr-FR", { month: "short" }),
      value: dates.filter((d) => d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth()).length,
    };
  });
}

export function sixMonthsAgo() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - 5, 1);
}

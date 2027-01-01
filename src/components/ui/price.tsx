import { getTranslations } from "next-intl/server";
import { PricePlate, type Amount, type Size } from "./price-plate";

export async function Price({ from, ...plate }: Amount & { className?: string; size?: Size; from?: boolean }) {
  if (!from) return <PricePlate {...plate} />;
  const t = await getTranslations("route");
  return (
    <span className="whitespace-nowrap">
      {t.rich("fromPrice", {
        price: () => <PricePlate {...plate} />,
        small: (chunks) => <span className="text-small text-ink-muted">{chunks}</span>,
      })}
    </span>
  );
}

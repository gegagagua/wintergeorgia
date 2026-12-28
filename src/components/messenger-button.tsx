import { MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";

/** Plain m.me link, no Facebook script. Hidden until the page name or id is configured. */
export async function MessengerButton({ page = process.env.NEXT_PUBLIC_MESSENGER_PAGE }: { page?: string }) {
  if (!page || !/^[\w.-]+$/.test(page)) return null;
  const t = await getTranslations("nav");
  return (
    <a
      href={`https://m.me/${page}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("messenger")}
      className="fixed bottom-4 right-4 z-30 inline-flex h-[56px] w-[56px] items-center justify-center rounded-full bg-ice text-snow shadow-[var(--shadow-interactive)] transition-colors duration-150 hover:bg-glacier print:hidden"
    >
      <MessageCircle aria-hidden="true" strokeWidth={1.75} className="h-[26px] w-[26px]" />
    </a>
  );
}

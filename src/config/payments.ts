/**
 * Payment and refund facts rendered in the trust row on every booking surface
 * (route pages, quick-book, checkout). Edit here, never inline in JSX.
 */

import type { Locale } from "@/i18n/routing";
import { dodoEnabled } from "@/lib/dodo";

type I18n = Record<Locale, string>;

export type PaymentConfig = {
  /** True once the Dodo keys are set. Until then the site must not mention card payment. */
  cardsLive: boolean;
  /** The processor that actually clears the card. */
  provider: {
    name: string;
    /** Visible to the user as "processed by …" */
    publicLabel: string;
    /** Where to point the user if they want to verify. */
    url?: string;
  };
  acceptedBrands: Array<"visa" | "mastercard" | "amex" | "unionpay" | "applepay" | "googlepay">;
  securityNote: I18n;
  cancellationShort: I18n;
  roadClosureRefund: I18n;
  currency: "USD";
};

export const payments: PaymentConfig = {
  cardsLive: dodoEnabled(),
  provider: {
    name: "dodo",
    publicLabel: "Dodo Payments",
    url: "https://dodopayments.com",
  },
  acceptedBrands: ["visa", "mastercard"],
  securityNote: {
    en: "You pay in US dollars on the secure page of Dodo Payments. We never see your card number.",
    ru: "Вы платите в долларах США на защищённой странице Dodo Payments. Номер карты мы не видим.",
    ka: "იხდით დოლარში, Dodo Payments-ის დაცულ გვერდზე. ბარათის ნომერს ჩვენ ვერ ვხედავთ.",
  },
  cancellationShort: {
    en: "Free cancellation 24 hours before departure. 50% within 24 hours. Flight delays never penalised.",
    ru: "Бесплатная отмена за 24 часа. 50% — в последние 24 часа. Задержка рейса никогда не штрафуется.",
    ka: "უფასო გაუქმება 24 საათით ადრე. 50% — ბოლო 24 საათში. ფრენის დაგვიანებას ჯარიმა არ ეკისრება.",
  },
  roadClosureRefund: {
    en: "If the road closes on your travel day, your booking is rescheduled or refunded in full, no fee.",
    ru: "Если в день поездки дорога закрыта — бронь переносится или возвращается полностью, без комиссии.",
    ka: "თუ გასამგზავრებელ დღეს გზა დახურულია, ჯავშანი გადაინაცვლებს ან სრულად ბრუნდება, საკომისიოს გარეშე.",
  },
  currency: "USD",
};

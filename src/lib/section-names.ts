import type { AnswerTopic, EventItem, Place } from "@/content/types";
import type { Locale } from "@/i18n/routing";

type Names = Record<Locale, string>;

const sections: Record<string, Names> = {
  "/": { en: "Home", ru: "Главная", ka: "მთავარი" },
  "/transfers": { en: "Transfers", ru: "Трансферы", ka: "ტრანსფერები" },
  "/resorts": { en: "Resorts", ru: "Курорты", ka: "კურორტები" },
  "/snow-report": { en: "Snow report", ru: "Снежная сводка", ka: "თოვლის მდგომარეობა" },
  "/road-status": { en: "Road status", ru: "Состояние дорог", ka: "გზების მდგომარეობა" },
  "/prices": { en: "Prices", ru: "Цены", ka: "ფასები" },
  "/things-to-do": { en: "Things to do", ru: "Чем заняться", ka: "რის კეთება ღირს" },
  "/events": { en: "Events", ru: "События", ka: "ღონისძიებები" },
  "/journal": { en: "News", ru: "Новости", ka: "სიახლეები" },
  "/answers": { en: "Answers", ru: "Ответы", ka: "პასუხები" },
  "/compare": { en: "Compare", ru: "Сравнение", ka: "შედარება" },
  "/partners": { en: "Partners", ru: "Партнёрам", ka: "პარტნიორებს" },
  "/about": { en: "About", ru: "О нас", ka: "ჩვენ შესახებ" },
  "/terms": { en: "Terms", ru: "Условия", ka: "პირობები" },
  "/privacy": { en: "Privacy", ru: "Конфиденциальность", ka: "კონფიდენციალობა" },
  "/cancellation": { en: "Cancellation", ru: "Отмена", ka: "გაუქმება" },
  "/webcams": { en: "Webcams", ru: "Веб-камеры", ka: "ვებკამერები" },
  "/drivers": { en: "Drivers", ru: "Водители", ka: "მძღოლები" },
};

/** Localized name for a breadcrumb item; anything unknown keeps the name it came with. */
export function sectionName(item: { name: string; path?: string }, locale: Locale): string {
  const known = item.path
    ? sections[item.path]
    : Object.values(sections).find((names) => names.en.toLowerCase() === item.name.toLowerCase());
  return known?.[locale] ?? item.name;
}

export const EVENT_CATEGORIES = ["season-opening", "party", "competition", "festival", "family"] as const satisfies readonly EventItem["category"][];
export const PLACE_CATEGORIES = [
  "paragliding", "quad", "snowmobile", "tubing", "horse-riding", "heliski",
  "bar", "restaurant", "apres", "spa", "ski-school", "rental",
] as const satisfies readonly Place["category"][];

const categories: Record<string, Names> = {
  news: { en: "News", ru: "Новости", ka: "სიახლე" },
  price: { en: "Prices", ru: "Цены", ka: "ფასები" },
  alert: { en: "Alert", ru: "Предупреждение", ka: "გაფრთხილება" },
  infrastructure: { en: "Infrastructure", ru: "Инфраструктура", ka: "ინფრასტრუქტურა" },
  event: { en: "Event", ru: "Событие", ka: "ღონისძიება" },
  guide: { en: "Guide", ru: "Гид", ka: "გზამკვლევი" },
  party: { en: "Party", ru: "Вечеринка", ka: "წვეულება" },
  competition: { en: "Competition", ru: "Соревнования", ka: "შეჯიბრი" },
  festival: { en: "Festival", ru: "Фестиваль", ka: "ფესტივალი" },
  "season-opening": { en: "Season opening", ru: "Открытие сезона", ka: "სეზონის გახსნა" },
  chair: { en: "Chairlift", ru: "Кресельный подъёмник", ka: "სავარძლიანი საბაგირო" },
  gondola: { en: "Gondola", ru: "Гондола", ka: "გონდოლა" },
  conveyor: { en: "Conveyor", ru: "Конвейер", ka: "კონვეიერი" },
  surface: { en: "Surface lift", ru: "Бугель", ka: "ბუგელი" },
  cable_car: { en: "Cable car", ru: "Канатная дорога", ka: "საბაგირო გზა" },
  paragliding: { en: "Paragliding", ru: "Параплан", ka: "პარაპლანი" },
  quad: { en: "Quad bikes", ru: "Квадроциклы", ka: "კვადროციკლი" },
  snowmobile: { en: "Snowmobile", ru: "Снегоход", ka: "თოვლმავალი" },
  tubing: { en: "Tubing", ru: "Тюбинг", ka: "ტიუბინგი" },
  "horse-riding": { en: "Horse riding", ru: "Верховая езда", ka: "ცხენით სეირნობა" },
  heliski: { en: "Heliski", ru: "Хелиски", ka: "ჰელისკი" },
  bar: { en: "Bar", ru: "Бар", ka: "ბარი" },
  restaurant: { en: "Restaurant", ru: "Ресторан", ka: "რესტორანი" },
  apres: { en: "Après-ski", ru: "Апре-ски", ka: "აპრე-სკი" },
  spa: { en: "Spa", ru: "Спа", ka: "სპა" },
  "ski-school": { en: "Ski school", ru: "Горнолыжная школа", ka: "სათხილამურო სკოლა" },
  rental: { en: "Rental", ru: "Прокат", ka: "გაქირავება" },
  family: { en: "Family", ru: "Для семьи", ka: "საოჯახო" },
};

const regions: Record<string, Names> = {
  "Mtskheta-Mtianeti": { en: "Mtskheta-Mtianeti", ru: "Мцхета-Мтианети", ka: "მცხეთა-მთიანეთი" },
  "Samtskhe-Javakheti": { en: "Samtskhe-Javakheti", ru: "Самцхе-Джавахети", ka: "სამცხე-ჯავახეთი" },
  "Samegrelo-Zemo Svaneti": { en: "Samegrelo-Zemo Svaneti", ru: "Самегрело-Земо Сванетия", ka: "სამეგრელო-ზემო სვანეთი" },
  Adjara: { en: "Adjara", ru: "Аджария", ka: "აჭარა" },
};

export function regionName(region: string, locale: Locale): string {
  return regions[region]?.[locale] ?? region;
}

export function categoryName(category: string, locale: Locale): string {
  return categories[category]?.[locale] ?? category;
}

export const TOPIC_LABELS: Record<AnswerTopic, Record<Locale, string>> = {
  "getting-there": {
    en: "Getting there",
    ru: "Как добраться",
    ka: "როგორ ჩავიდეთ",
  },
  conditions: {
    en: "Conditions and road",
    ru: "Условия и дорога",
    ka: "პირობები და გზა",
  },
  prices: {
    en: "Prices",
    ru: "Цены",
    ka: "ფასები",
  },
  gear: {
    en: "Gear and preparation",
    ru: "Снаряжение и подготовка",
    ka: "აღჭურვილობა და მომზადება",
  },
};

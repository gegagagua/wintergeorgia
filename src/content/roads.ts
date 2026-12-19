import type { Road } from "./types";

/** Roads we track. Their status is never stored here: see lib/conditions.ts. */
export const roads: Road[] = [
  {
    slug: "jvari-pass",
    name: { en: "Jvari Pass", ru: "Крестовый перевал", ka: "ჯვრის უღელტეხილი" },
    serves: ["gudauri", "kazbegi"],
  },
  {
    slug: "goderdzi-pass",
    name: { en: "Goderdzi Pass", ru: "Годердзский перевал", ka: "გოდერძის უღელტეხილი" },
    serves: ["goderdzi"],
  },
  {
    slug: "mestia-road",
    name: { en: "Zugdidi → Mestia road", ru: "Дорога Зугдиди → Местия", ka: "ზუგდიდი → მესტიის გზა" },
    serves: ["tetnuldi", "hatsvali"],
  },
  {
    slug: "bakuriani-road",
    name: { en: "Borjomi → Bakuriani road", ru: "Дорога Боржоми → Бакуриани", ka: "ბორჯომი → ბაკურიანის გზა" },
    serves: ["bakuriani"],
  },
];

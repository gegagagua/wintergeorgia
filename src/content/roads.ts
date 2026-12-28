import type { Road } from "./types";

/** Roads we track. Their status is never stored here: see lib/conditions.ts. */
export const roads: Road[] = [
  {
    slug: "jvari-pass",
    name: { en: "Jvari Pass", ru: "Крестовый перевал", ka: "ჯვრის უღელტეხილი" },
    serves: ["gudauri", "kazbegi"],
    top: { lat: 42.5056, lng: 44.4531, altM: 2379 },
  },
  {
    slug: "goderdzi-pass",
    name: { en: "Goderdzi Pass", ru: "Годердзский перевал", ka: "გოდერძის უღელტეხილი" },
    serves: ["goderdzi"],
    top: { lat: 41.6339, lng: 42.5067, altM: 2025 },
  },
  {
    slug: "mestia-road",
    name: { en: "Zugdidi → Mestia road", ru: "Дорога Зугдиди → Местия", ka: "ზუგდიდი → მესტიის გზა" },
    serves: ["tetnuldi", "hatsvali"],
    top: { lat: 43.0442, lng: 42.7269, altM: 1500 },
  },
  {
    slug: "bakuriani-road",
    name: { en: "Borjomi → Bakuriani road", ru: "Дорога Боржоми → Бакуриани", ka: "ბორჯომი → ბაკურიანის გზა" },
    serves: ["bakuriani"],
    top: { lat: 41.7469, lng: 43.5311, altM: 1700 },
  },
];

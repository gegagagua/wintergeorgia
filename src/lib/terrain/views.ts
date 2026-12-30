import type { ResortSlug } from "@/content/types";
import type { PatchName } from "./patches";
import type { Camera } from "./scene";

/** Which area a resort sits in, and the angle that shows it best. */
export const resortViews: Record<ResortSlug, { patch: PatchName; road: number; camera: Camera }> = {
  gudauri: { patch: "gudauri", road: 0.406, camera: { lat: 42.51, lng: 44.49, heading: 8, pitch: 20, distance: 24, shiftX: 0.3, shiftY: -0.04 } },
  kazbegi: { patch: "gudauri", road: 1, camera: { lat: 42.665, lng: 44.6, heading: 283, pitch: 15, distance: 17, shiftX: 0.3, shiftY: -0.08 } },
  bakuriani: { patch: "bakuriani", road: 1, camera: { lat: 41.755, lng: 43.52, heading: 200, pitch: 24, distance: 18, shiftX: 0.3, shiftY: 0.05 } },
  hatsvali: { patch: "svaneti", road: 1, camera: { lat: 43.06, lng: 42.72, heading: 345, pitch: 17, distance: 21, shiftX: 0.3, shiftY: 0.02 } },
  tetnuldi: { patch: "svaneti", road: 1, camera: { lat: 43.035, lng: 42.93, heading: 80, pitch: 17, distance: 18, shiftX: 0.3, shiftY: 0.02 } },
  goderdzi: { patch: "goderdzi", road: 1, camera: { lat: 41.64, lng: 42.48, heading: 70, pitch: 24, distance: 18, shiftX: 0.3, shiftY: 0.05 } },
};

export type MapLabel = { lat: number; lng: number; name: { en: string; ru: string; ka: string } };

/** Names shown on the relief for each view. */
export const viewLabels: Record<ResortSlug, MapLabel[]> = {
  gudauri: [
    { lat: 42.4794, lng: 44.4816, name: { en: "Gudauri", ru: "Гудаури", ka: "გუდაური" } },
    { lat: 42.6993, lng: 44.5185, name: { en: "Mount Kazbek", ru: "Казбек", ka: "მყინვარწვერი" } },
  ],
  kazbegi: [
    { lat: 42.6993, lng: 44.5185, name: { en: "Mount Kazbek", ru: "Казбек", ka: "მყინვარწვერი" } },
    { lat: 42.6568, lng: 44.6417, name: { en: "Stepantsminda", ru: "Степанцминда", ka: "სტეფანწმინდა" } },
  ],
  bakuriani: [{ lat: 41.7469, lng: 43.5311, name: { en: "Bakuriani", ru: "Бакуриани", ka: "ბაკურიანი" } }],
  hatsvali: [
    { lat: 43.1255, lng: 42.6605, name: { en: "Ushba", ru: "Ушба", ka: "უშბა" } },
    { lat: 43.0442, lng: 42.7269, name: { en: "Mestia", ru: "Местия", ka: "მესტია" } },
  ],
  tetnuldi: [{ lat: 43.0306, lng: 42.9953, name: { en: "Tetnuldi", ru: "Тетнульди", ka: "თეთნულდი" } }],
  goderdzi: [{ lat: 41.6353, lng: 42.51, name: { en: "Goderdzi Pass", ru: "Годердзский перевал", ka: "გოდერძის უღელტეხილი" } }],
};

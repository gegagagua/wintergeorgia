import type { Place } from "./types";

/** Checked against the business's own page or a current guide on 29 December 2026. */
export const places: Place[] = [
  {
    slug: "gudauri-snow-time-bar",
    resort: "gudauri",
    category: "bar",
    name: {
      en: "Snow Time Bar",
      ru: "Snow Time Bar",
      ka: "Snow Time Bar",
    },
    description: {
      en: "Bar at Ereto Hotel in central Gudauri with Georgian food, wine, cocktails and hookah. Alcohol and hookah are 30% off from 15:00 to 17:00.",
      ru: "Бар в отеле Ereto в центре Гудаури: грузинская кухня, вино, коктейли и кальян. С 15:00 до 17:00 скидка 30% на алкоголь и кальян.",
      ka: "ბარი გუდაურის ცენტრში, სასტუმრო Ereto-ში: ქართული სამზარეულო, ღვინო, კოქტეილები და ჩილიმი. 15:00-დან 17:00-მდე ალკოჰოლსა და ჩილიმზე 30%-იანი ფასდაკლებაა.",
    },
    hours: {
      en: "15:00–23:30",
      ru: "15:00–23:30",
      ka: "15:00–23:30",
    },
    phone: "+995 511 256 142",
    tags: [],
  },
  {
    slug: "gudauri-khizhyna",
    resort: "gudauri",
    category: "apres",
    name: {
      en: "Khizhyna",
      ru: "Хижина",
      ka: "ხიჟინა",
    },
    description: {
      en: "Simple café-bar with a fireplace on the slope, at 2,700 m by the top of the second chairlift.",
      ru: "Простое кафе-бар с камином прямо на склоне, на высоте 2700 м у верхней станции второго кресельного подъёмника.",
      ka: "უბრალო კაფე-ბარი ბუხრით პირდაპირ ფერდობზე, 2700 მეტრზე, მეორე სავარძლიანი საბაგიროს ზედა სადგურთან.",
    },
    phone: "+995 591 70 90 90",
    tags: [],
  },
  {
    slug: "gudauri-ski-gudauri-rental",
    resort: "gudauri",
    category: "rental",
    name: {
      en: "Ski Gudauri",
      ru: "Ski Gudauri",
      ka: "Ski Gudauri",
    },
    description: {
      en: "Ski and snowboard rental in New Gudauri, Block 1. A basic ski set is 50 GEL a day, a children's set 40 GEL, a snowboard set 70 GEL. From the third day the price drops by 10%.",
      ru: "Прокат лыж и сноубордов в Новом Гудаури, блок 1. Базовый комплект лыж 50 GEL в день, детский 40 GEL, сноуборд 70 GEL. С третьего дня скидка 10%.",
      ka: "თხილამურებისა და სნოუბორდის გაქირავება ახალ გუდაურში, ბლოკი 1. საბაზო კომპლექტი დღეში 50 ლარია, საბავშვო 40, სნოუბორდის 70. მესამე დღიდან ფასი 10%-ით იკლებს.",
    },
    priceFromGel: 40,
    phone: "+995 570 103 104",
    bookingUrl: "https://skigudauri.bloowatch.com/booking/?categoryId=8218",
    tags: [],
  },
  {
    slug: "gudauri-vagabond-ski-school",
    resort: "gudauri",
    category: "ski-school",
    name: {
      en: "Vagabond Ski School",
      ru: "Vagabond Ski School",
      ka: "Vagabond Ski School",
    },
    description: {
      en: "Private lessons for groups of two to four people, 2.5 hours each. Prices are listed in US dollars, from $53 per person.",
      ru: "Частные уроки для групп от двух до четырёх человек, 2,5 часа. Цены указаны в долларах, от 53 $ с человека.",
      ka: "კერძო გაკვეთილები ორიდან ოთხ ადამიანამდე ჯგუფისთვის, 2,5 საათი. ფასი დოლარშია, ერთ ადამიანზე 53 $-დან.",
    },
    bookingUrl: "https://vagabondskischool.ge/",
    tags: [],
  },
  {
    slug: "bakuriani-ski-park",
    resort: "bakuriani",
    category: "tubing",
    name: {
      en: "Ski Park Bakuriani",
      ru: "Ski Park Bakuriani",
      ka: "Ski Park Bakuriani",
    },
    description: {
      en: "Small separate park on Trialeti Street, by Didveli Residence, with its own lift, sledges, ice rink and rental. The day ticket is 50 GEL (35 for children under 12), the evening ticket 30 GEL. A sledge is 10 GEL an hour, the rink 25 GEL. The resort ski pass does not work here.",
      ru: "Небольшой отдельный парк на улице Триалети, у Didveli Residence: свой подъёмник, санки, каток и прокат. Дневной билет 50 GEL (35 для детей до 12 лет), вечерний 30 GEL. Санки 10 GEL в час, каток 25 GEL. Курортный ски-пасс здесь не действует.",
      ka: "პატარა ცალკე პარკი თრიალეთის ქუჩაზე, Didveli Residence-თან: საკუთარი საბაგირო, ციგები, ყინულის მოედანი და გაქირავება. დღის ბილეთი 50 ლარია (12 წლამდე 35), საღამოსი 30. ციგა საათში 10 ლარია, ყინულის მოედანი 25. კურორტის აბონემენტი აქ არ მოქმედებს.",
    },
    priceFromGel: 10,
    hours: {
      en: "10:00–21:00",
      ru: "10:00–21:00",
      ka: "10:00–21:00",
    },
    tags: [],
  },
  {
    slug: "bakuriani-area-26",
    resort: "bakuriani",
    category: "restaurant",
    name: {
      en: "Area 26",
      ru: "Area 26",
      ka: "Area 26",
    },
    description: {
      en: "Restaurant and lounge bar at 88 Borjomi–Bakuriani–Akhalkalaki road, with concerts and DJ nights in season.",
      ru: "Ресторан и лаундж-бар на дороге Боржоми – Бакуриани – Ахалкалаки, 88, с концертами и диджеями в сезон.",
      ka: "რესტორანი და ლაუნჯ-ბარი ბორჯომი–ბაკურიანი–ახალქალაქის გზაზე, №88, სეზონზე კონცერტებითა და დიჯეებით.",
    },
    tags: [],
  },
  {
    slug: "mestia-cafe-laila",
    resort: "hatsvali",
    category: "restaurant",
    name: {
      en: "Café Laila",
      ru: "Кафе «Лаила»",
      ka: "კაფე ლაილა",
    },
    description: {
      en: "Restaurant on Mestia's central square, 7 Seti Square. It fills up in the evening, so come early or call ahead.",
      ru: "Ресторан на центральной площади Местии, площадь Сети, 7. Вечером много гостей: приходите раньше или звоните заранее.",
      ka: "რესტორანი მესტიის ცენტრალურ მოედანზე, სეტის მოედანი 7. საღამოს ხალხმრავლობაა, ამიტომ ადრე მიდით ან წინასწარ დარეკეთ.",
    },
    phone: "+995 577 57 76 77",
    tags: [],
  },
];

import type { Article } from "./types";

/**
 * First 10 pages from CONTENT-PLAN.md section A, scaffolded as drafts.
 *
 * Each entry has:
 *  - a strong one-sentence answer (shown as the lede)
 *  - a target query line
 *  - an FAQ block (3–5 Qs)
 *  - a matched CTA (route or resort)
 *
 * The long-form `body` is intentionally thin — the writer fills it in
 * before flipping `draft: false`.
 */

const E = (en: string) => ({ en, ru: en, ka: en });

const pages: Article[] = [
  // 1. is-jvari-pass-open
  {
    slug: "is-jvari-pass-open",
    locale: "all",
    template: "qa",
    title: {
      en: "Is the Jvari Pass open today?",
      ru: "Крестовый перевал сегодня открыт?",
      ka: "ჯვრის უღელტეხილი დღეს ღიაა?",
    },
    excerpt: {
      en: "Where to see the current state of the Jvari Pass, and what happens to your transfer when it closes.",
      ru: "Где посмотреть состояние Крестового перевала и что будет с трансфером, если его закроют.",
      ka: "სად ნახოთ ჯვრის უღელტეხილის მდგომარეობა და რა მოხდება ტრანსფერზე, თუ გზა დაიკეტა.",
    },
    targetQuery: "is jvari pass open today",
    oneSentenceAnswer: {
      en: "It can change within hours, so check our road status page before you leave: it shows the latest confirmed report and the weather on the pass.",
      ru: "Всё может измениться за несколько часов, поэтому перед выездом откройте нашу страницу о дорогах: там последнее подтверждённое сообщение и погода на перевале.",
      ka: "ვითარება რამდენიმე საათში იცვლება, ამიტომ გასვლამდე ნახეთ ჩვენი გზების გვერდი: იქ არის ბოლო დადასტურებული ინფორმაცია და ამინდი უღელტეხილზე.",
    },
    body: E(""),
    faqs: [
      {
        q: {
          en: "What is the Jvari Pass?",
          ru: "Что такое Крестовый перевал?",
          ka: "რა არის ჯვრის უღელტეხილი?",
        },
        a: {
          en: "A 2,379 m pass on the Georgian Military Road, between Gudauri and Kobi.",
          ru: "Перевал высотой 2379 м на Военно-Грузинской дороге, между Гудаури и Коби.",
          ka: "2379 მ სიმაღლის უღელტეხილი საქართველოს სამხედრო გზაზე, გუდაურსა და კობს შორის.",
        },
      },
      {
        q: {
          en: "Do I cross the Jvari Pass on the way to Gudauri?",
          ru: "Проезжают ли Крестовый перевал по дороге в Гудаури?",
          ka: "გუდაურისკენ მიმავალი ჯვრის უღელტეხილს გავივლი?",
        },
        a: {
          en: "No. Gudauri is on the Tbilisi side of the pass. You cross it only if you continue to Kobi or Kazbegi.",
          ru: "Нет. Гудаури находится со стороны Тбилиси, до перевала. Его проезжают, только если едут дальше, в Коби или Казбеги.",
          ka: "არა. გუდაური უღელტეხილამდეა, თბილისის მხარეს. უღელტეხილს მხოლოდ მაშინ გაივლით, თუ კობისკენ ან ყაზბეგისკენ აგრძელებთ.",
        },
      },
      {
        q: {
          en: "What happens to my transfer if the pass is closed?",
          ru: "Что будет с трансфером, если перевал закрыт?",
          ka: "რა მოუვა ჩემს ტრანსფერს, თუ უღელტეხილი დაიკეტა?",
        },
        a: {
          en: "We move the booking or refund it in full.",
          ru: "Мы перенесём бронь или вернём всю сумму.",
          ka: "ჯავშანს გადავიტანთ ან თანხას სრულად დაგიბრუნებთ.",
        },
      },
    ],
    ctaRoute: "tbilisi-kazbegi",
    resort: "kazbegi",
    category: "guide",
    topic: "conditions",
    author: "georgiawinter editorial",
    publishedAt: "2026-10-02T09:00:00Z",
    updatedAt: "2026-12-29T09:00:00Z",
  },

  // 2. do-i-need-snow-chains-georgia
  {
    slug: "do-i-need-snow-chains-georgia",
    locale: "all",
    template: "qa",
    title: {
      en: "Do I need snow chains in Georgia?",
      ru: "Нужны ли цепи в Грузии зимой?",
      ka: "საჭიროა თოვლის ჯაჭვები საქართველოში?",
    },
    excerpt: E(
      "When chains are mandatory, when 4×4 is enough, and when neither is a good idea.",
    ),
    targetQuery: "do i need snow chains in georgia",
    oneSentenceAnswer: {
      en: "You need snow chains in winter on the Jvari Pass above Kobi, on the Goderdzi Pass from Batumi, and on the Tetnuldi access road — any booking with us carries them in the vehicle regardless of what the forecast says.",
      ru: "Зимой цепи обязательны на Крестовом перевале выше Коби, на перевале Годердзи из Батуми и на подъезде к Тетнулди — в наших машинах они есть всегда, независимо от прогноза.",
      ka: "ზამთარში ჯაჭვები აუცილებელია ჯვრის უღელტეხილზე კობის ზემოთ, გოდერძის უღელტეხილზე ბათუმიდან და თეთნულდის მისასვლელ გზაზე — ჩვენი ყველა მანქანა მათ ქონისას დამოუკიდებლად ატარებს პროგნოზისგან.",
    },
    body: E(""),
    faqs: [
      {
        q: E("Will a 4×4 without chains be fine?"),
        a: E(
          "On the Jvari Pass only when the Roads Department has not posted a chains sign. On the Goderdzi Pass: no — chains are mandatory from December to April.",
        ),
      },
      {
        q: E("Do I need to bring my own?"),
        a: E(
          "No. Every georgiawinter vehicle has winter tyres and chains checked each November. Your driver fits them if the pass requires it.",
        ),
      },
    ],
    ctaRoute: "tbilisi-airport-gudauri",
    category: "guide",
    topic: "gear",
    author: "georgiawinter editorial",
    publishedAt: "2026-07-15T09:00:00Z",
    updatedAt: "2026-09-30T09:00:00Z",
    draft: true,
  },

  // 3. tbilisi-to-gudauri-how-to-get-there
  {
    slug: "tbilisi-to-gudauri-how-to-get-there",
    locale: "all",
    template: "qa",
    title: {
      en: "How to get from Tbilisi to Gudauri",
      ru: "Как добраться из Тбилиси в Гудаури",
      ka: "როგორ ჩავიდეთ თბილისიდან გუდაურში",
    },
    excerpt: {
      en: "Private transfer, shared seat, minibus or your own car: how each one works and what it costs.",
      ru: "Частный трансфер, место в общей машине, маршрутка или своя машина: как это устроено и сколько стоит.",
      ka: "ინდივიდუალური ტრანსფერი, ერთი ადგილი, მარშრუტკა თუ საკუთარი მანქანა: როგორ მუშაობს და რა ღირს.",
    },
    targetQuery: "how to get from tbilisi to gudauri",
    oneSentenceAnswer: {
      en: "Book a private transfer from {tbilisi-gudauri.car} GEL per car, take a shared seat for {tbilisi-gudauri.seat} GEL, ride a minibus from Didube station or drive yourself. It is {tbilisi-gudauri.km} km and takes about {tbilisi-gudauri.time}.",
      ru: "Можно заказать трансфер от {tbilisi-gudauri.car} GEL за машину, взять место в общей машине за {tbilisi-gudauri.seat} GEL, поехать на маршрутке от станции Дидубе или на своей машине. Ехать {tbilisi-gudauri.km} км, около {tbilisi-gudauri.time}.",
      ka: "შეგიძლიათ დაჯავშნოთ ტრანსფერი {tbilisi-gudauri.car} ლარიდან (მთელი მანქანა), აიღოთ ერთი ადგილი {tbilisi-gudauri.seat} ლარად, წახვიდეთ მარშრუტკით დიდუბიდან ან საკუთარი მანქანით. მანძილი {tbilisi-gudauri.km} კმ-ია, გზას დაახლოებით {tbilisi-gudauri.time} სჭირდება.",
    },
    body: E(""),
    faqs: [
      {
        q: {
          en: "Where does the minibus leave from?",
          ru: "Откуда отправляется маршрутка?",
          ka: "საიდან გადის მარშრუტკა?",
        },
        a: {
          en: "From Didube bus station in Tbilisi. We don't run it, so check the times and the fare at the station.",
          ru: "С автостанции Дидубе в Тбилиси. Это не наш транспорт, поэтому время и цену уточняйте на станции.",
          ka: "თბილისში, დიდუბის ავტოსადგურიდან. მარშრუტკა ჩვენი არ არის, ამიტომ დრო და ფასი სადგურზე დააზუსტეთ.",
        },
      },
      {
        q: {
          en: "How long is it from Tbilisi Airport?",
          ru: "Сколько ехать из аэропорта Тбилиси?",
          ka: "რამდენი ხანი სჭირდება თბილისის აეროპორტიდან?",
        },
        a: {
          en: "About {tbilisi-airport-gudauri.time} for {tbilisi-airport-gudauri.km} km.",
          ru: "Около {tbilisi-airport-gudauri.time}, это {tbilisi-airport-gudauri.km} км.",
          ka: "დაახლოებით {tbilisi-airport-gudauri.time}, მანძილი {tbilisi-airport-gudauri.km} კმ-ია.",
        },
      },
      {
        q: {
          en: "Do I cross the Jvari Pass on the way to Gudauri?",
          ru: "Проезжают ли Крестовый перевал по дороге в Гудаури?",
          ka: "გუდაურისკენ მიმავალი ჯვრის უღელტეხილს გავივლი?",
        },
        a: {
          en: "No. Gudauri is on the Tbilisi side of the pass. You cross it only if you continue to Kobi or Kazbegi.",
          ru: "Нет. Гудаури находится со стороны Тбилиси, до перевала. Его проезжают, только если едут дальше, в Коби или Казбеги.",
          ka: "არა. გუდაური უღელტეხილამდეა, თბილისის მხარეს. უღელტეხილს მხოლოდ მაშინ გაივლით, თუ კობისკენ ან ყაზბეგისკენ აგრძელებთ.",
        },
      },
    ],
    ctaRoute: "tbilisi-gudauri",
    resort: "gudauri",
    category: "guide",
    topic: "getting-there",
    author: "georgiawinter editorial",
    publishedAt: "2026-09-05T09:00:00Z",
    updatedAt: "2026-12-29T09:00:00Z",
  },

  // 4. how-much-is-taxi-tbilisi-gudauri
  {
    slug: "how-much-is-taxi-tbilisi-gudauri",
    locale: "all",
    template: "qa",
    title: {
      en: "How much is a taxi from Tbilisi to Gudauri?",
      ru: "Сколько стоит такси из Тбилиси в Гудаури?",
      ka: "რამდენი ღირს ტაქსი თბილისიდან გუდაურამდე?",
    },
    excerpt: {
      en: "What a car from Tbilisi to Gudauri costs when you book ahead.",
      ru: "Сколько стоит машина из Тбилиси в Гудаури, если заказать заранее.",
      ka: "რა ღირს მანქანა თბილისიდან გუდაურამდე, თუ წინასწარ დაჯავშნით.",
    },
    targetQuery: "taxi tbilisi to gudauri price",
    oneSentenceAnswer: {
      en: "A car booked with us costs from {tbilisi-gudauri.car} GEL, and the price is fixed when you book. If you take a taxi on the street instead, agree on the price before you set off.",
      ru: "Машина у нас стоит от {tbilisi-gudauri.car} GEL, цена фиксируется при бронировании. Если берёте такси на улице, договоритесь о цене до выезда.",
      ka: "ჩვენთან მანქანა {tbilisi-gudauri.car} ლარიდან ღირს და ფასი დაჯავშნისას ფიქსირდება. თუ ტაქსის ქუჩაში აიყვანთ, ფასზე გასვლამდე შეთანხმდით.",
    },
    body: E(""),
    faqs: [
      {
        q: {
          en: "Is there a cheaper option?",
          ru: "Есть ли вариант дешевле?",
          ka: "არის უფრო იაფი ვარიანტი?",
        },
        a: {
          en: "Yes. A seat in a shared vehicle costs {tbilisi-gudauri.seat} GEL.",
          ru: "Да. Место в общей машине стоит {tbilisi-gudauri.seat} GEL.",
          ka: "დიახ. საერთო მანქანაში ერთი ადგილი {tbilisi-gudauri.seat} ლარი ღირს.",
        },
      },
      {
        q: {
          en: "How much is it from Tbilisi Airport?",
          ru: "Сколько стоит из аэропорта Тбилиси?",
          ka: "რა ღირს თბილისის აეროპორტიდან?",
        },
        a: {
          en: "From {tbilisi-airport-gudauri.car} GEL per car.",
          ru: "От {tbilisi-airport-gudauri.car} GEL за машину.",
          ka: "{tbilisi-airport-gudauri.car} ლარიდან, მთელი მანქანა.",
        },
      },
      {
        q: {
          en: "Can the price change after I book?",
          ru: "Может ли цена измениться после брони?",
          ka: "შეიცვლება ფასი დაჯავშნის შემდეგ?",
        },
        a: {
          en: "No. The price shown at booking is the final price.",
          ru: "Нет. Цена при бронировании окончательная.",
          ka: "არა. დაჯავშნისას ნაჩვენები ფასი საბოლოოა.",
        },
      },
    ],
    ctaRoute: "tbilisi-gudauri",
    resort: "gudauri",
    category: "price",
    topic: "prices",
    author: "georgiawinter editorial",
    publishedAt: "2026-09-20T09:00:00Z",
    updatedAt: "2026-12-29T09:00:00Z",
  },

  // 5. is-gudauri-open-today
  {
    slug: "is-gudauri-open-today",
    locale: "all",
    template: "qa",
    title: {
      en: "Is Gudauri open today? Are the lifts running?",
      ru: "Гудаури сегодня работает? Подъёмники открыты?",
      ka: "გუდაური დღეს მუშაობს? საბაგიროები ჩართულია?",
    },
    excerpt: E(
      "Live lift and base status; what to do when wind closes the top but the base is spinning.",
    ),
    targetQuery: "is gudauri open today lifts working",
    oneSentenceAnswer: {
      en: "Gudauri's base lifts open from mid-December through mid-April; wind on the Sadzele ridge closes the top lift intermittently, in which case the beginner and intermediate zones usually keep running.",
      ru: "Гудаури работает с середины декабря до середины апреля; верхний Садзеле периодически закрывается из-за ветра, нижние и средние трассы, как правило, работают.",
      ka: "გუდაური მოქმედებს დეკემბრის შუა რიცხვებიდან აპრილის შუა რიცხვებამდე; ზედა საბაგირო სადძელე ქარით პერიოდულად იკეტება, დამწყებთა და საშუალო ზონები — ჩვეულებრივ გრძელდება.",
    },
    body: E(""),
    faqs: [],
    ctaResort: "gudauri",
    resort: "gudauri",
    category: "guide",
    topic: "conditions",
    author: "georgiawinter editorial",
    publishedAt: "2026-09-28T09:00:00Z",
    updatedAt: "2026-10-01T09:00:00Z",
    draft: true,
  },

  // 6. gudauri-lift-pass-price
  {
    slug: "gudauri-lift-pass-price",
    locale: "all",
    template: "qa",
    title: {
      en: "Gudauri lift pass prices for 2026/27",
      ru: "Ски-пасс Гудаури на сезон 2026/27",
      ka: "გუდაურის აბონემენტის ფასი 2026/27",
    },
    excerpt: {
      en: "Day pass prices for visitors and for Georgian residents.",
      ru: "Цены дневного ски-пасса для гостей и для жителей Грузии.",
      ka: "დღიური აბონემენტის ფასი ვიზიტორებისა და საქართველოს რეზიდენტებისთვის.",
    },
    targetQuery: "gudauri ski pass price",
    oneSentenceAnswer: {
      en: "In the {pass.season} season an adult day pass at Gudauri is {pass.visitor} GEL for visitors and {pass.day} GEL for Georgian residents. Children under 6 ride free.",
      ru: "В сезоне {pass.season} взрослый дневной ски-пасс в Гудаури стоит {pass.visitor} GEL для гостей и {pass.day} GEL для жителей Грузии. Дети до 6 лет катаются бесплатно.",
      ka: "{pass.season} სეზონში გუდაურის ზრდასრულის დღიური აბონემენტი ვიზიტორისთვის {pass.visitor} GEL ღირს, საქართველოს რეზიდენტისთვის {pass.day} GEL. 6 წლამდე ბავშვებისთვის უფასოა.",
    },
    body: E(""),
    faqs: [],
    ctaResort: "gudauri",
    resort: "gudauri",
    category: "price",
    topic: "prices",
    author: "georgiawinter editorial",
    publishedAt: "2026-10-05T09:00:00Z",
    updatedAt: "2026-10-05T09:00:00Z",
    draft: true,
  },

  // 7. how-long-tbilisi-to-gudauri
  {
    slug: "how-long-tbilisi-to-gudauri",
    locale: "all",
    template: "qa",
    title: {
      en: "How long does Tbilisi → Gudauri take in winter?",
      ru: "Сколько ехать из Тбилиси в Гудаури зимой?",
      ka: "რამდენი ხანი სჭირდება თბილისი–გუდაურის გზას ზამთარში?",
    },
    excerpt: {
      en: "Distance and driving time from Tbilisi and from the airport.",
      ru: "Расстояние и время в пути из Тбилиси и из аэропорта.",
      ka: "მანძილი და გზის დრო თბილისიდან და აეროპორტიდან.",
    },
    targetQuery: "how long does it take to gudauri",
    oneSentenceAnswer: {
      en: "About {tbilisi-gudauri.time} by car for {tbilisi-gudauri.km} km in good weather. Allow more time when it snows.",
      ru: "Около {tbilisi-gudauri.time} на машине в хорошую погоду, это {tbilisi-gudauri.km} км. В снегопад закладывайте больше времени.",
      ka: "კარგ ამინდში მანქანით დაახლოებით {tbilisi-gudauri.time}, მანძილი {tbilisi-gudauri.km} კმ-ია. თოვლის დროს მეტი დრო გაითვალისწინეთ.",
    },
    body: E(""),
    faqs: [
      {
        q: {
          en: "How long is it from Tbilisi Airport?",
          ru: "Сколько ехать из аэропорта Тбилиси?",
          ka: "რამდენი ხანი სჭირდება თბილისის აეროპორტიდან?",
        },
        a: {
          en: "About {tbilisi-airport-gudauri.time} for {tbilisi-airport-gudauri.km} km.",
          ru: "Около {tbilisi-airport-gudauri.time}, это {tbilisi-airport-gudauri.km} км.",
          ka: "დაახლოებით {tbilisi-airport-gudauri.time}, მანძილი {tbilisi-airport-gudauri.km} კმ-ია.",
        },
      },
      {
        q: {
          en: "Do I cross the Jvari Pass on the way to Gudauri?",
          ru: "Проезжают ли Крестовый перевал по дороге в Гудаури?",
          ka: "გუდაურისკენ მიმავალი ჯვრის უღელტეხილს გავივლი?",
        },
        a: {
          en: "No. Gudauri is on the Tbilisi side of the pass. You cross it only if you continue to Kobi or Kazbegi.",
          ru: "Нет. Гудаури находится со стороны Тбилиси, до перевала. Его проезжают, только если едут дальше, в Коби или Казбеги.",
          ka: "არა. გუდაური უღელტეხილამდეა, თბილისის მხარეს. უღელტეხილს მხოლოდ მაშინ გაივლით, თუ კობისკენ ან ყაზბეგისკენ აგრძელებთ.",
        },
      },
    ],
    ctaRoute: "tbilisi-gudauri",
    resort: "gudauri",
    category: "guide",
    topic: "getting-there",
    author: "georgiawinter editorial",
    publishedAt: "2026-08-14T09:00:00Z",
    updatedAt: "2026-12-29T09:00:00Z",
  },

  // 8. tbilisi-airport-night-arrival
  {
    slug: "tbilisi-airport-night-arrival",
    locale: "all",
    template: "qa",
    title: {
      en: "Arriving at Tbilisi Airport at night — how do I get to Gudauri?",
      ru: "Ночной прилёт в Тбилиси — как попасть в Гудаури?",
      ka: "ღამე ჩამოვფრინდი თბილისში — როგორ ავიდე გუდაურში?",
    },
    excerpt: E(
      "A pre-booked transfer meets late and delayed flights with a name sign. Marshrutkas and buses don't run after midnight.",
    ),
    targetQuery: "arriving at tbilisi airport at night how to get to gudauri",
    oneSentenceAnswer: {
      en: "A pre-booked transfer from Tbilisi Airport (TBS) to Gudauri is the only reliable late-night option — public marshrutkas stop around 22:00 and taxi drivers at the airport often refuse the Jvari Pass without winter tyres.",
      ru: "Единственный надёжный ночной вариант из аэропорта Тбилиси (TBS) в Гудаури — заранее заказанный трансфер: маршрутки останавливаются около 22:00, а таксисты у терминала часто отказываются ехать на перевал без зимней резины.",
      ka: "ერთადერთი საიმედო ვარიანტი ღამით თბილისის აეროპორტიდან (TBS) გუდაურამდე — წინასწარ დაჯავშნილი ტრანსფერი: მარშრუტკები ჩერდება დაახ. 22:00-ზე, ტერმინალთან ტაქსისტები ხშირად უარს ამბობენ ზამთრის საბურავების გარეშე.",
    },
    body: E(""),
    faqs: [],
    ctaRoute: "tbilisi-airport-gudauri",
    resort: "gudauri",
    category: "guide",
    topic: "getting-there",
    author: "georgiawinter editorial",
    publishedAt: "2026-09-14T09:00:00Z",
    updatedAt: "2026-09-30T09:00:00Z",
    draft: true,
  },

  // 9. can-you-drive-to-gudauri-yourself
  {
    slug: "can-you-drive-to-gudauri-yourself",
    locale: "all",
    template: "qa",
    title: {
      en: "Can I drive to Gudauri myself in winter?",
      ru: "Можно ли самому ехать в Гудаури зимой?",
      ka: "შეიძლება თვითონ ვიარო გუდაურში ზამთარში?",
    },
    excerpt: {
      en: "What you need to drive to Gudauri in winter, and what to do if you would rather not.",
      ru: "Что нужно, чтобы доехать до Гудаури зимой самому, и что делать, если не хочется за руль.",
      ka: "რა გჭირდებათ, რომ ზამთარში გუდაურში თვითონ წახვიდეთ, და რა ქნათ, თუ საჭესთან დაჯდომა არ გინდათ.",
    },
    targetQuery: "driving to gudauri in winter, is it safe",
    oneSentenceAnswer: {
      en: "Yes, if the car has winter tyres and you are used to mountain roads in snow. Carry chains, and check the road status before you leave.",
      ru: "Да, если на машине зимние шины и вы привыкли к горным дорогам в снегу. Возьмите цепи и перед выездом проверьте состояние дороги.",
      ka: "დიახ, თუ მანქანას ზამთრის საბურავები აქვს და თოვლიან მთის გზას მიჩვეული ხართ. თან იქონიეთ ჯაჭვები და გასვლამდე გზის მდგომარეობა შეამოწმეთ.",
    },
    body: E(""),
    faqs: [
      {
        q: {
          en: "What if I don't want to drive?",
          ru: "А если не хочется за руль?",
          ka: "და თუ საჭესთან დაჯდომა არ მინდა?",
        },
        a: {
          en: "A transfer from Tbilisi costs from {tbilisi-gudauri.car} GEL per car.",
          ru: "Трансфер из Тбилиси стоит от {tbilisi-gudauri.car} GEL за машину.",
          ka: "ტრანსფერი თბილისიდან {tbilisi-gudauri.car} ლარიდან ღირს, მთელი მანქანა.",
        },
      },
      {
        q: {
          en: "Do I cross the Jvari Pass on the way to Gudauri?",
          ru: "Проезжают ли Крестовый перевал по дороге в Гудаури?",
          ka: "გუდაურისკენ მიმავალი ჯვრის უღელტეხილს გავივლი?",
        },
        a: {
          en: "No. Gudauri is on the Tbilisi side of the pass. You cross it only if you continue to Kobi or Kazbegi.",
          ru: "Нет. Гудаури находится со стороны Тбилиси, до перевала. Его проезжают, только если едут дальше, в Коби или Казбеги.",
          ka: "არა. გუდაური უღელტეხილამდეა, თბილისის მხარეს. უღელტეხილს მხოლოდ მაშინ გაივლით, თუ კობისკენ ან ყაზბეგისკენ აგრძელებთ.",
        },
      },
    ],
    ctaRoute: "tbilisi-gudauri",
    resort: "gudauri",
    category: "guide",
    topic: "getting-there",
    author: "georgiawinter editorial",
    publishedAt: "2026-08-28T09:00:00Z",
    updatedAt: "2026-12-29T09:00:00Z",
  },

  // 10. how-to-get-to-mestia-in-winter
  {
    slug: "how-to-get-to-mestia-in-winter",
    locale: "all",
    template: "qa",
    title: {
      en: "How to get to Mestia / Tetnuldi in winter",
      ru: "Как попасть в Местию и на Тетнулди зимой",
      ka: "როგორ ჩავიდეთ მესტია / თეთნულდში ზამთარში",
    },
    excerpt: E(
      "Overnight train to Zugdidi + 3 h shuttle, Kutaisi flight + 5 h transfer, or Natakhtari airstrip — compared.",
    ),
    targetQuery: "how to get to mestia / tetnuldi in winter",
    oneSentenceAnswer: {
      en: "The cheapest Mestia route in winter is the overnight train to Zugdidi (35 GEL) plus a 3-hour shuttle (250 GEL private, 30 GEL shared); the fastest is the Natakhtari airstrip flight when weather permits.",
      ru: "Самый дешёвый вариант зимой — ночной поезд в Зугдиди (35 GEL) + 3-часовой шаттл (250 GEL частный, 30 GEL место); самый быстрый — рейс с аэродрома Натахтари при хорошей погоде.",
      ka: "ყველაზე იაფი ზამთარში — ღამის მატარებელი ზუგდიდში (35 GEL) + 3-საათიანი შატლი (250 GEL პირადი, 30 GEL ადგილი); ყველაზე სწრაფი — ფრენა ნატახტარიდან კარგი ამინდის დროს.",
    },
    body: E(""),
    faqs: [],
    ctaRoute: "zugdidi-mestia",
    resort: "tetnuldi",
    category: "guide",
    topic: "getting-there",
    author: "georgiawinter editorial",
    publishedAt: "2026-08-02T09:00:00Z",
    updatedAt: "2026-09-28T09:00:00Z",
    draft: true,
  },
];

/** Teasers exist only in English, so other languages show the translated answer. */
export const contentPages: Article[] = pages.map((p) =>
  p.oneSentenceAnswer
    ? { ...p, excerpt: { ...p.excerpt, ru: p.oneSentenceAnswer.ru, ka: p.oneSentenceAnswer.ka } }
    : p,
);

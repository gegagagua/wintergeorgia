import type { Article } from "./types";
import { contentPages } from "./content-pages";

/** Starting copy for the news table (see db/seed.ts). After that news is edited in /admin/news. */
export const seedArticles: Article[] = [
  {
    slug: "new-year-2027-georgian-ski-resorts",
    locale: "all",
    template: "news",
    title: {
      en: "New Year 2027 at Georgia's ski resorts: the night and the first days",
      ru: "Новый год 2027 на курортах Грузии: праздничная ночь и первые дни",
      ka: "ახალი წელი 2027 ქართულ კურორტებზე: სადღესასწაულო ღამე და პირველი დღეები",
    },
    excerpt: {
      en: "Where to see in the New Year in Gudauri and Bakuriani, when the lifts run, and what to sort out before the banks close.",
      ru: "Где встретить Новый год в Гудаури и Бакуриани, когда работают подъёмники и что успеть до закрытия банков.",
      ka: "სად შევხვდეთ ახალ წელს გუდაურსა და ბაკურიანში, როდის მუშაობს საბაგირო და რა მოვასწროთ ბანკების დაკეტვამდე.",
    },
    body: {
      en: "In Gudauri, Snow Time Bar at Ereto Hotel has a DJ, live music and fireworks from 23:00 on 31 December. In Bakuriani, Dialog Kokhta holds a gala dinner with singer Giorgi Lapachishvili; music starts at 22:30. The next party in Bakuriani is on 2 January at Area 26.\n\nThe usual lift hours in Gudauri and Bakuriani are 10:00 to 17:00. Gudauri's night skiing normally runs on Fridays and Saturdays from 20:00 to 22:00, and this year 1 and 2 January are a Friday and a Saturday. We have not found a separate holiday timetable, so check with the resort in the morning.\n\n1 and 2 January are public holidays and banks are closed. Take cash out in advance. Taxis are hard to find on 31 December and 1 January, so book your ride early too.\n\nWinter tyres are required on designated mountain roads from 1 December to 1 March. Carry chains, drive in daylight and leave more time than usual: this is one of the busiest weeks of the winter at the resorts.\n\nHappy New Year from georgiawinter. We wish you snow and open roads.",
      ru: "В Гудаури, в баре Snow Time отеля Ereto, 31 декабря с 23:00 играют диджей и живая музыка, будет фейерверк. В Бакуриани Dialog Kokhta устраивает гала-ужин с певцом Гиорги Лапачишвили, музыка начинается в 22:30. Следующая вечеринка в Бакуриани пройдёт 2 января в Area 26.\n\nОбычные часы работы подъёмников в Гудаури и Бакуриани: с 10:00 до 17:00. Вечернее катание в Гудаури обычно проходит по пятницам и субботам с 20:00 до 22:00, а 1 и 2 января в этом году как раз пятница и суббота. Отдельного праздничного расписания мы не нашли, поэтому утром уточните на курорте.\n\n1 и 2 января выходные дни, банки закрыты. Снимите наличные заранее. 31 декабря и 1 января трудно найти такси, поэтому и машину лучше заказать заранее.\n\nС 1 декабря по 1 марта на установленных горных дорогах обязательны зимние шины. Возьмите цепи, выезжайте засветло и закладывайте больше времени: это одна из самых загруженных недель зимы на курортах.\n\nС Новым годом! Команда georgiawinter желает вам снега и открытых дорог.",
      ka: "გუდაურში, სასტუმრო Ereto-ს Snow Time Bar-ში, 31 დეკემბერს 23:00-დან დიჯეი, ცოცხალი მუსიკა და ფეიერვერკია. ბაკურიანში Dialog Kokhta გალა ვახშამს მართავს მომღერალ გიორგი ლაფაჩიშვილთან ერთად, მუსიკა 22:30-ზე იწყება. ბაკურიანში შემდეგი წვეულება 2 იანვარს არის, Area 26-ში.\n\nგუდაურსა და ბაკურიანში საბაგიროები ჩვეულებრივ 10:00-დან 17:00-მდე მუშაობს. გუდაურში საღამოს სრიალი, როგორც წესი, პარასკევსა და შაბათსაა, 20:00-დან 22:00-მდე. წელს 1 და 2 იანვარი სწორედ პარასკევი და შაბათია. ცალკე სადღესასწაულო განრიგი ვერ ვიპოვეთ, ამიტომ დილით კურორტზე გადაამოწმეთ.\n\n1 და 2 იანვარი უქმე დღეებია და ბანკები დაკეტილია. ნაღდი ფული წინასწარ გამოიტანეთ. 31 დეკემბერსა და 1 იანვარს ტაქსის პოვნა რთულია, ამიტომ მანქანაც ადრე დაჯავშნეთ.\n\n1 დეკემბრიდან 1 მარტამდე მთის დადგენილ გზებზე ზამთრის საბურავები სავალდებულოა. თან იქონიეთ ჯაჭვები, იარეთ დღის სინათლეზე და გზას ჩვეულებრივზე მეტი დრო დაუთმეთ: კურორტებზე ეს ზამთრის ერთ-ერთი ყველაზე დატვირთული კვირაა.\n\ngeorgiawinter გილოცავთ ახალ წელს! გისურვებთ თოვლსა და ღია გზებს.",
    },
    category: "news",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-31T18:20:00Z",
    resort: "gudauri",
    ctaRoute: "tbilisi-gudauri",
    sourceName: "Maspindzeli",
    sourceUrl: "https://maspindzeli.ge/guides/new-year-in-gudauri/",
  },
  {
    slug: "ski-season-opens-december-20-2026",
    locale: "all",
    template: "news",
    title: {
      en: "The 2026/27 ski season opened on 20 December",
      ru: "Сезон 2026/27 открылся 20 декабря",
      ka: "2026/27 წლის სათხილამურო სეზონი 20 დეკემბერს გაიხსნა",
    },
    excerpt: {
      en: "Gudauri, Bakuriani, Mestia and Goderdzi started the winter on the same day.",
      ru: "Гудаури, Бакуриани, Местия и Годердзи открыли зимний сезон в один день, 20 декабря 2026 года.",
      ka: "გუდაურმა, ბაკურიანმა, მესტიამ და გოდერძიმ ზამთრის სეზონი ერთ დღეს დაიწყეს.",
    },
    body: {
      en: "The Mountain Trails Agency, which runs the lifts, set 20 December as the opening day for all four resorts. The season usually lasts until the end of March, and in Gudauri until mid-April.\n\nWhich lifts run on a given day depends on snow and wind. Check with the resort in the morning before you set off.",
      ru: "Агентство горных троп, которое управляет подъёмниками, назначило открытие всех четырёх курортов на 20 декабря. Обычно сезон длится до конца марта, а в Гудаури до середины апреля.\n\nКакие подъёмники работают в конкретный день, зависит от снега и ветра. Утром перед выездом уточняйте на курорте.",
      ka: "მთის ბილიკების სააგენტომ, რომელიც საბაგიროებს მართავს, ოთხივე კურორტის გახსნა 20 დეკემბერს დანიშნა. სეზონი ჩვეულებრივ მარტის ბოლომდე გრძელდება, გუდაურში კი აპრილის შუამდე.\n\nრომელი საბაგირო მუშაობს კონკრეტულ დღეს, თოვლსა და ქარზეა დამოკიდებული. გამგზავრებამდე დილით კურორტზე გადაამოწმეთ.",
    },
    category: "news",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-28T20:08:00Z",
    resort: "gudauri",
    sourceName: "Sputnik Georgia",
    sourceUrl: "https://sputnik-georgia.com/20261218/zamtris-kurortebze-sezoni-20-dekembers-gaixsneba-302282873.html",
  },
  {
    slug: "gudauri-new-lifts-runs-snowmaking-2026-27",
    locale: "all",
    template: "news",
    title: {
      en: "What is new in Gudauri this winter",
      ru: "Что нового в Гудаури этой зимой",
      ka: "რა არის ახალი გუდაურში ამ ზამთარს",
    },
    excerpt: {
      en: "Two drag lifts, a covered moving carpet, two runs and more snowmaking.",
      ru: "В Гудаури появляются два бугеля, крытая лента, две трассы и больше искусственного снега.",
      ka: "ორი ბუგელი, დახურული მოძრავი ბილიკი, ორი ტრასა და მეტი ხელოვნური თოვლი.",
    },
    body: {
      en: "Two drag lifts replace the old Khada and Snow Park chairs, and beginners get a covered 200 m moving carpet. Two new runs add about 6 km, and the New Gudauri run gets lights for night skiing.\n\nThe plan also includes 75 snow guns on about 7.5 km of runs. The works were due to finish in December, so ask at the resort what is already open.",
      ru: "Два бугеля заменяют старые кресельные подъёмники Хада и Сноупарк, для начинающих строят крытую ленту длиной 200 м. Две новые трассы добавляют около 6 км, а трасса Новый Гудаури получает освещение для вечернего катания.\n\nПлан включает и 75 снежных пушек примерно на 7,5 км трасс. Работы должны были завершиться в декабре, поэтому уточните на курорте, что уже открыто.",
      ka: "ორი ბუგელი ხადისა და სნოუპარკის ძველ სავარძლიან საბაგიროებს ცვლის, დამწყებებისთვის კი 200-მეტრიანი დახურული მოძრავი ბილიკი ეწყობა. ორი ახალი ტრასა დაახლოებით 6 კმ-ს ამატებს, „ახალი გუდაურის“ ტრასა კი საღამოს სრიალისთვის ნათდება.\n\nგეგმაში 75 თოვლის ქვემეხიც არის, დაახლოებით 7,5 კმ ტრასაზე. სამუშაოები დეკემბერში უნდა დასრულებულიყო, ამიტომ კურორტზე დააზუსტეთ, რა არის უკვე გახსნილი.",
    },
    category: "infrastructure",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-28T20:09:00Z",
    resort: "gudauri",
    sourceName: "Gudauri Mountain Resort",
    sourceUrl: "https://www.gudauriski.ge/post/gudauri-season-2026-27-opening",
  },
  {
    slug: "ski-pass-prices-2026-27-visitors-residents",
    locale: "all",
    template: "news",
    title: {
      en: "Ski passes cost more this winter, with a separate visitor rate",
      ru: "Ски-пассы подорожали, для гостей теперь отдельный тариф",
      ka: "აბონემენტი გაძვირდა და ვიზიტორს ცალკე ტარიფი აქვს",
    },
    excerpt: {
      en: "A day in Gudauri is 120 GEL for visitors and 90 GEL for Georgian residents. Last winter everyone paid 70.",
      ru: "День в Гудаури стоит 120 GEL для гостей и 90 GEL для жителей Грузии. Прошлой зимой все платили 70.",
      ka: "გუდაურში ერთი დღე ვიზიტორისთვის 120 ლარია, საქართველოს რეზიდენტისთვის 90. შარშან ყველა 70 ლარს იხდიდა.",
    },
    body: {
      en: "This winter foreign visitors and Georgian residents pay different prices. Residents are Georgian citizens and holders of a residence permit, so bring the document.\n\nA season pass for Gudauri, Bakuriani, Mestia and Goderdzi together costs 1,000 GEL. Children under 6 ride free. Our price page lists the day pass for each resort.",
      ru: "Этой зимой иностранные гости и жители Грузии платят по-разному. Жителями считаются граждане Грузии и владельцы вида на жительство, поэтому возьмите документ.\n\nСезонный ски-пасс сразу на Гудаури, Бакуриани, Местию и Годердзи стоит 1000 GEL. Дети до 6 лет катаются бесплатно. Цены дневных ски-пассов по курортам есть на странице цен.",
      ka: "ამ ზამთარს უცხოელი ვიზიტორი და საქართველოს რეზიდენტი სხვადასხვა ფასს იხდის. რეზიდენტად ითვლება საქართველოს მოქალაქე და ბინადრობის ნებართვის მფლობელი, ამიტომ საბუთი თან იქონიეთ.\n\nგუდაურის, ბაკურიანის, მესტიისა და გოდერძის საერთო სეზონური აბონემენტი 1000 ლარი ღირს. 6 წლამდე ბავშვებისთვის უფასოა. თითოეული კურორტის დღიური ფასი ფასების გვერდზეა.",
    },
    category: "price",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-28T20:07:00Z",
    resort: "gudauri",
    sourceName: "Gudauri Mountain Resort",
    sourceUrl: "https://www.gudauriski.ge/post/gudauri-season-2026-27-opening",
  },
  {
    slug: "jvari-pass-closures-december-2026",
    locale: "all",
    template: "news",
    title: {
      en: "Jvari Pass keeps closing: leave spare time for Kazbegi",
      ru: "Крестовый перевал часто закрывают: закладывайте запас времени",
      ka: "ჯვრის უღელტეხილი ხშირად იკეტება: ყაზბეგისკენ დრო მარაგით დაგეგმეთ",
    },
    excerpt: {
      en: "The road between Gudauri and Kobi was shut to all vehicles on 17 December and reopened the next day.",
      ru: "Дорогу между Гудаури и Коби закрыли для всех машин 17 декабря и открыли на следующий день.",
      ka: "გუდაურსა და კობს შორის გზა 17 დეკემბერს ყველა მანქანისთვის დაიკეტა და მეორე დღეს გაიხსნა.",
    },
    body: {
      en: "On 17 December the Roads Department stopped all traffic between Gudauri and Kobi because of a blizzard and poor visibility. Cars were let through again on 18 December. Earlier in the month the same stretch had already been closed several times for snow and avalanche risk.\n\nThe road up to Gudauri from Tbilisi is below this stretch. If you are going on to Stepantsminda, do not plan a flight for the same day.",
      ru: "17 декабря Департамент дорог остановил всё движение между Гудаури и Коби из-за метели и плохой видимости. Легковые машины снова пропустили 18 декабря. Раньше в этом месяце тот же участок уже несколько раз закрывали из-за снега и лавинной опасности.\n\nДорога из Тбилиси до Гудаури проходит ниже этого участка. Если едете дальше, в Степанцминду, не планируйте вылет на тот же день.",
      ka: "17 დეკემბერს საავტომობილო გზების დეპარტამენტმა გუდაურსა და კობს შორის მოძრაობა ქარბუქისა და ცუდი ხილვადობის გამო მთლიანად შეაჩერა. მსუბუქი მანქანები 18 დეკემბერს ისევ გაუშვეს. მანამდეც, იმავე თვეში, ეს მონაკვეთი თოვლისა და ზვავის საფრთხის გამო რამდენჯერმე დაიკეტა.\n\nთბილისიდან გუდაურამდე გზა ამ მონაკვეთის ქვემოთაა. თუ სტეფანწმინდამდე მიდიხართ, იმავე დღეს ფრენა ნუ გექნებათ დაგეგმილი.",
    },
    category: "news",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-28T20:06:00Z",
    resort: "kazbegi",
    sourceName: "1TV",
    sourceUrl: "https://1tv.ge/lang/en/news/vehicle-traffic-banned-on-gudauri-post-office-kobi-stretch-due-to-severe-weather/",
  },
  {
    slug: "goderdzi-road-winter-2026-27",
    locale: "all",
    template: "news",
    title: {
      en: "Goderdzi in winter: come from Batumi, in a 4x4",
      ru: "Годердзи зимой: только со стороны Батуми и на 4x4",
      ka: "გოდერძი ზამთარში: მხოლოდ ბათუმის მხრიდან და 4x4-ით",
    },
    excerpt: {
      en: "The road beyond the resort towards Akhaltsikhe has been closed since 8 December.",
      ru: "Дорога за курортом в сторону Ахалцихе закрыта с 8 декабря. До курорта едут через Хуло.",
      ka: "კურორტის შემდეგ, ახალციხის მიმართულებით, გზა 8 დეკემბრიდან დაკეტილია. კურორტამდე ხულოს გავლით მიდიან.",
    },
    body: {
      en: "The Roads Department closed the stretch from the resort to Utkisubani on 8 December, and it was still closed on 25 December. You can reach the ski resort only through Khulo, from the Batumi side.\n\nBetween Khulo and the resort only high-clearance vehicles with at least two driven axles are allowed. An ordinary rental car will not do.",
      ru: "Департамент дорог закрыл участок от курорта до Уткисубани 8 декабря, и 25 декабря он всё ещё был закрыт. До курорта можно добраться только через Хуло, со стороны Батуми.\n\nМежду Хуло и курортом пропускают только машины с высоким клиренсом и минимум двумя ведущими осями. Обычная прокатная машина не подойдёт.",
      ka: "გზების დეპარტამენტმა კურორტიდან უტყისუბნამდე მონაკვეთი 8 დეკემბერს დაკეტა და 25 დეკემბერსაც დაკეტილი იყო. კურორტამდე მხოლოდ ხულოს გავლით, ბათუმის მხრიდან მიხვალთ.\n\nხულოსა და კურორტს შორის მხოლოდ მაღალი გამავლობის მანქანას უშვებენ, რომელსაც მინიმუმ ორი წამყვანი ღერძი აქვს. ჩვეულებრივი ნაქირავები მანქანა არ გამოდგება.",
    },
    category: "news",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-28T20:05:00Z",
    resort: "goderdzi",
    sourceName: "The Georgian Guide",
    sourceUrl: "https://thegeorgianguide.com/plan/road-status/",
  },
  {
    slug: "freeride-world-tour-mestia-february-2027",
    locale: "all",
    template: "news",
    title: {
      en: "The Freeride World Tour comes back to Mestia in February",
      ru: "Freeride World Tour возвращается в Местию в феврале",
      ka: "Freeride World Tour თებერვალში მესტიაში ბრუნდება",
    },
    excerpt: {
      en: "The Georgia Pro is planned for 20–21 February 2027, with spare days until the 26th.",
      ru: "Georgia Pro запланирован на 20–21 февраля 2027 года, запасные дни до 26-го.",
      ka: "Georgia Pro 2027 წლის 20–21 თებერვალსაა დაგეგმილი, სათადარიგო დღეებით 26-მდე.",
    },
    body: {
      en: "Georgia is the third stop of the 2027 tour. The riders compete on the Kakhiani face near Mestia, as in earlier years. This is the fourth time the event is planned here.\n\nThe final day is chosen by snow and weather. If you want to watch, book a transfer and a room with flexible dates.",
      ru: "Грузия станет третьим этапом тура 2027 года. Райдеры соревнуются на склоне Кахиани возле Местии, как и в прошлые годы. Этап планируют здесь в четвёртый раз.\n\nТочный день выбирают по снегу и погоде. Если хотите посмотреть, бронируйте трансфер и жильё с гибкими датами.",
      ka: "საქართველო 2027 წლის ტურის მესამე ეტაპია. მონაწილეები, როგორც წინა წლებში, მესტიასთან, კახიანის ფერდობზე იასპარეზებენ. აქ ეტაპი მეოთხედ იგეგმება.\n\nზუსტ დღეს თოვლისა და ამინდის მიხედვით ირჩევენ. თუ ყურება გინდათ, ტრანსფერი და ოთახი მოქნილი თარიღით დაჯავშნეთ.",
    },
    category: "event",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-28T20:04:00Z",
    resort: "tetnuldi",
    sourceName: "FIS",
    sourceUrl: "https://www.fis-ski.com/freeride/news/2026-27/freeride-world-tour-disclose-2027-calendar-for-landmark-20th-season",
  },
  {
    slug: "gudauri-freeride-week-march-2027",
    locale: "all",
    template: "news",
    title: {
      en: "Gudauri Freeride Week is set for March",
      ru: "Неделя фрирайда в Гудаури пройдёт в марте",
      ka: "გუდაურის ფრირაიდის კვირეული მარტში გაიმართება",
    },
    excerpt: {
      en: "Juniors ride on 17–20 March and the qualifier runs on 19–21 March 2027.",
      ru: "Юниоры выступают 17–20 марта, квалификация пройдёт 19–21 марта 2027 года.",
      ka: "იუნიორები 17–20 მარტს იასპარეზებენ, საკვალიფიკაციო ეტაპი 2027 წლის 19–21 მარტსაა.",
    },
    body: {
      en: "Both competitions take place on Kudebi. The junior event opens the week, and the two-star qualifier closes it with points for the international ranking.\n\nSkiers and snowboarders register on the Freeride World Tour website.",
      ru: "Оба соревнования проходят на Кудеби. Неделю открывают юниоры, а завершает её квалификация уровня 2*, где разыгрывают очки международного рейтинга.\n\nЛыжники и сноубордисты регистрируются на сайте Freeride World Tour.",
      ka: "ორივე შეჯიბრი კუდებზე ტარდება. კვირეულს იუნიორები ხსნიან, ბოლოს კი ორვარსკვლავიანი საკვალიფიკაციო ეტაპია, სადაც საერთაშორისო რეიტინგის ქულები თამაშდება.\n\nმოთხილამურეები და სნოუბორდისტები Freeride World Tour-ის საიტზე რეგისტრირდებიან.",
    },
    category: "event",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-28T20:03:00Z",
    resort: "gudauri",
    sourceName: "Freeride World Tour",
    sourceUrl: "https://www.freerideworldtour.com/qualifier/events/2027-gudauri-freeride-week-qualifier/",
  },
  {
    slug: "new-year-christmas-concerts-bakuriani-mestia-2027",
    locale: "all",
    template: "news",
    title: {
      en: "Where to go over the holidays in Bakuriani, Gudauri and Mestia",
      ru: "Куда пойти на праздниках в Бакуриани, Гудаури и Местии",
      ka: "სად წავიდეთ დღესასწაულებზე ბაკურიანში, გუდაურსა და მესტიაში",
    },
    excerpt: {
      en: "New Year parties, Christmas concerts and Old New Year, with tickets from 35 GEL.",
      ru: "Новогодние вечеринки, рождественские концерты и Старый Новый год, билеты от 35 GEL.",
      ka: "საახალწლო წვეულებები, საშობაო კონცერტები და ძველით ახალი წელი, ბილეთები 35 ლარიდან.",
    },
    body: {
      en: "Bakuriani: New Year's Eve gala dinner at Dialog Kokhta on 31 December, Haverdi and Vakomey at Area 26 on 2 January, Nova Camp and Suspectt on 5 January, a Christmas concert on 6 January and Old New Year on 13 January.\n\nGudauri: New Year's Eve at Snow Time Bar. Mestia: Christmas Eve with Giorgi Sukhitashvili at Hotel Gistola on 6 January.\n\nTimes, prices and ticket links are on our events page.",
      ru: "Бакуриани: новогодний гала-ужин в Dialog Kokhta 31 декабря, Haverdi и Vakomey в Area 26 2 января, Nova Camp и Suspectt 5 января, рождественский концерт 6 января и Старый Новый год 13 января.\n\nГудаури: новогодняя ночь в Snow Time Bar. Местия: рождественский вечер с Гиорги Сухиташвили в отеле Gistola 6 января.\n\nВремя, цены и ссылки на билеты есть на странице событий.",
      ka: "ბაკურიანი: საახალწლო გალა ვახშამი Dialog Kokhta-ში 31 დეკემბერს, Haverdi და Vakomey Area 26-ში 2 იანვარს, Nova Camp და Suspectt 5 იანვარს, საშობაო კონცერტი 6 იანვარს და ძველით ახალი წელი 13 იანვარს.\n\nგუდაური: ახალი წლის ღამე Snow Time Bar-ში. მესტია: შობის ღამე გიორგი სუხიტაშვილთან ერთად სასტუმრო „გისტოლაში“, 6 იანვარს.\n\nდრო, ფასები და ბილეთების ბმულები ღონისძიებების გვერდზეა.",
    },
    category: "event",
    author: "georgiawinter editorial",
    publishedAt: "2026-12-28T20:10:00Z",
    resort: "bakuriani",
    sourceName: "TKT.GE",
    sourceUrl: "https://tkt.ge/event/510572/christmas-eve-at-dialog-kokhta-bakuriani",
  },
  {
    slug: "first-time-on-skis-where-to-start",
    locale: "all",
    title: {
      en: "First time on skis: where in Georgia to start",
      ru: "Первый раз на лыжах: где в Грузии начать",
      ka: "პირველად თხილამურებზე: სად დავიწყოთ საქართველოში",
    },
    excerpt: {
      en: "Bakuriani for the village, Gudauri for the terrain. A practical guide to the first three days.",
      ru: "Бакуриани — за посёлок, Гудаури — за рельеф. Практический гид на первые три дня.",
      ka: "ბაკურიანი — სოფლისთვის, გუდაური — რელიეფისთვის. პრაქტიკული გზამკვლევი პირველი სამი დღისთვის.",
    },
    body: {
      en: "If you have never skied before, the two Georgian resorts to consider are Bakuriani and Gudauri. Bakuriani has gentler beginner slopes and a real village at the base with ski schools. Gudauri has more terrain to progress into once you are past the plough turn.\n\nDay 1: half-day group lesson, rest of the day off. Day 2: full-day rental, one lesson in the morning, the beginner lift in the afternoon. Day 3: the second-level lift, no lesson.",
      ru: "Если вы никогда не катались, рассмотрите Бакуриани и Гудаури. У Бакуриани мягче учебный рельеф, у подножия — настоящий посёлок со школами катания. У Гудаури — больше рельефа, куда расти после плуга.\n\nДень 1: групповой урок на полдня, дальше отдых. День 2: аренда на день, утренний урок, вечер — на учебном подъёмнике. День 3: следующий подъёмник, без урока.",
      ka: "თუ არასდროს გისრიალიათ, ორი ქართული კურორტი განიხილეთ — ბაკურიანი და გუდაური. ბაკურიანში ნაზი დამწყებთა რელიეფია, ძირში ნამდვილი სოფელი და სათხილამურო სკოლები. გუდაურში კი მეტი რელიეფია გასაზრდელი, როცა პირველ მოხვევებს ისწავლით.\n\nდღე 1: ნახევარდღიანი ჯგუფური გაკვეთილი, დანარჩენი დღე დასვენება. დღე 2: სრული დღის ქირავნობა, დილის გაკვეთილი, საღამოს დამწყებთა საბაგირო. დღე 3: შემდეგი დონის საბაგირო, გაკვეთილის გარეშე.",
    },
    category: "guide",
    author: "georgiawinter editorial",
    publishedAt: "2026-07-12T09:00:00Z",
  },
];

/**
 * Hard rule: a published article cannot carry a future publishedAt. The CMS
 * will enforce this at save time; this check guards the TS-authored seed
 * data at build time.
 */
function assertNoFuturePublishDates(list: Article[], now = new Date()): void {
  const future = list.filter(
    (a) => !a.draft && new Date(a.publishedAt).getTime() > now.getTime(),
  );
  if (future.length > 0) {
    const slugs = future.map((a) => a.slug).join(", ");
    throw new Error(
      `Article(s) have a future publishedAt and are not marked draft: ${slugs}. ` +
        `Backdate or set draft: true. See docs/03-seo.md.`,
    );
  }
}

const allArticles = [...seedArticles, ...contentPages];
assertNoFuturePublishDates(allArticles);

export const articles: Article[] = allArticles.sort((a, b) =>
  a.publishedAt < b.publishedAt ? 1 : -1,
);

import type { I18n } from "./types";

/** Sections that mention {email} are shown only once company.contacts.email is set. */
type LegalPage = { title: I18n; intro: I18n; sections: { title: I18n; body: I18n }[] };

export const legal: Record<"terms" | "privacy" | "cancellation", LegalPage> = {
  cancellation: {
    title: { en: "Cancellation policy", ru: "Правила отмены", ka: "გაუქმების პირობები" },
    intro: {
      en: "Cancel free of charge up to 24 hours before departure. If the road closes, you always get a full refund.",
      ru: "Отмена бесплатна не позднее чем за 24 часа до выезда. Если дорогу закрыли, мы всегда возвращаем всю сумму.",
      ka: "გაუქმება უფასოა გასვლამდე 24 საათით ადრე. თუ გზა დაიკეტა, თანხა ყოველთვის სრულად ბრუნდება.",
    },
    sections: [
      {
        title: { en: "24 hours or more before departure", ru: "За 24 часа и раньше", ka: "გასვლამდე 24 საათით ადრე ან მეტით" },
        body: {
          en: "You get a full refund within 5 business days, by the same method you paid with.",
          ru: "Вернём всю сумму в течение 5 рабочих дней тем же способом, которым вы платили.",
          ka: "თანხას სრულად დაგიბრუნებთ 5 სამუშაო დღეში, იმავე გზით, რომლითაც გადაიხადეთ.",
        },
      },
      {
        title: { en: "Less than 24 hours before departure", ru: "Менее чем за 24 часа", ka: "გასვლამდე 24 საათზე ნაკლები" },
        body: {
          en: "We keep 50% of the price, because the driver has already reserved the time for you.",
          ru: "Мы удерживаем 50% цены: водитель уже выделил для вас время.",
          ka: "ვიტოვებთ ფასის 50%-ს, რადგან მძღოლს ეს დრო უკვე თქვენთვის აქვს დათმობილი.",
        },
      },
      {
        title: { en: "Road closures", ru: "Закрытие дороги", ka: "გზის დაკეტვა" },
        body: {
          en: "If the road on your route closes, choose between a new date at no extra cost and a full refund.",
          ru: "Если дорога на вашем маршруте закрыта, выберите: новая дата без доплаты или полный возврат.",
          ka: "თუ თქვენს მარშრუტზე გზა დაიკეტა, აირჩიეთ: ახალი თარიღი დამატებითი საფასურის გარეშე ან თანხის სრული დაბრუნება.",
        },
      },
      {
        title: { en: "Flight delays and cancellations", ru: "Задержка или отмена рейса", ka: "ფრენის დაგვიანება ან გაუქმება" },
        body: {
          en: "We move the pickup free of charge. You never pay a penalty for a problem with your flight.",
          ru: "Мы бесплатно перенесём встречу. За проблемы с рейсом штрафа нет.",
          ka: "შეხვედრის დროს უფასოდ გადავიტანთ. ფრენის პრობლემის გამო ჯარიმას არ იხდით.",
        },
      },
    ],
  },
  terms: {
    title: { en: "Terms of service", ru: "Условия использования", ka: "მომსახურების პირობები" },
    intro: {
      en: "These terms apply when you use georgiawinter to book a transfer or read our road and weather information.",
      ru: "Эти условия действуют, когда вы бронируете трансфер на georgiawinter или пользуетесь информацией о дорогах и погоде.",
      ka: "ეს პირობები მოქმედებს, როცა georgiawinter-ზე ტრანსფერს ჯავშნით ან გზისა და ამინდის ინფორმაციას იყენებთ.",
    },
    sections: [
      {
        title: { en: "Bookings", ru: "Бронирование", ka: "ჯავშნები" },
        body: {
          en: "The price shown at booking is final. The transfer itself is carried out by independent drivers.",
          ru: "Цена при бронировании окончательная. Поездку выполняют независимые водители.",
          ka: "დაჯავშნისას ნაჩვენები ფასი საბოლოოა. მგზავრობას დამოუკიდებელი მძღოლები ასრულებენ.",
        },
      },
      {
        title: { en: "Cancellations and refunds", ru: "Отмена и возврат", ka: "გაუქმება და თანხის დაბრუნება" },
        body: {
          en: "Our cancellation policy applies to every booking.",
          ru: "На каждое бронирование распространяются наши правила отмены.",
          ka: "ყველა ჯავშანზე ვრცელდება ჩვენი გაუქმების პირობები.",
        },
      },
      {
        title: { en: "Road, snow and event information", ru: "Дороги, снег и события", ka: "გზა, თოვლი და ღონისძიებები" },
        body: {
          en: "We do our best to keep this information right, but mountain conditions change quickly. Check with the resort or the road service before you set off.",
          ru: "Мы стараемся, чтобы эта информация была верной, но условия в горах быстро меняются. Перед выездом уточните их на курорте или в дорожной службе.",
          ka: "ვცდილობთ, ინფორმაცია ზუსტი იყოს, მაგრამ მთაში პირობები სწრაფად იცვლება. გამგზავრებამდე გადაამოწმეთ კურორტთან ან საგზაო სამსახურთან.",
        },
      },
      {
        title: { en: "Contact", ru: "Связь с нами", ka: "კონტაქტი" },
        body: { en: "Write to {email}.", ru: "Пишите на {email}.", ka: "მოგვწერეთ: {email}." },
      },
    ],
  },
  privacy: {
    title: { en: "Privacy policy", ru: "Конфиденциальность", ka: "კონფიდენციალობის პოლიტიკა" },
    intro: {
      en: "What we collect when you use georgiawinter, and what we do with it.",
      ru: "Какие данные собирает georgiawinter и как мы их используем.",
      ka: "რა მონაცემებს აგროვებს georgiawinter და როგორ ვიყენებთ.",
    },
    sections: [
      {
        title: { en: "What we store", ru: "Что мы храним", ka: "რას ვინახავთ" },
        body: {
          en: "For a booking: your name, phone number, email, pickup address and, for airport routes, the flight number.",
          ru: "Для бронирования: имя, телефон, email, адрес подачи и номер рейса, если вы едете из аэропорта.",
          ka: "ჯავშნისთვის: სახელი, ტელეფონი, ელფოსტა, აყვანის მისამართი და აეროპორტის მარშრუტზე რეისის ნომერი.",
        },
      },
      {
        title: { en: "Who sees it", ru: "Кто это видит", ka: "ვინ ხედავს" },
        body: {
          en: "Our staff and the driver assigned to your trip. We use outside providers to host the site and send email.",
          ru: "Наши сотрудники и водитель, назначенный на поездку. Для хостинга сайта и отправки писем мы пользуемся сторонними сервисами.",
          ka: "ჩვენი თანამშრომლები და თქვენს მგზავრობაზე დანიშნული მძღოლი. საიტის განსათავსებლად და წერილების გასაგზავნად გარე სერვისებს ვიყენებთ.",
        },
      },
      {
        title: { en: "Statistics", ru: "Статистика", ka: "სტატისტიკა" },
        body: {
          en: "We count page views without storing who made them. We also use Google Analytics, which sets its own cookies and sends Google data about your visit, what you press, the transfer you choose and your device. We do not send it your name, contacts or booking number. If you arrive through a partner's link, we remember that partner's code for 30 days.",
          ru: "Мы считаем просмотры страниц, не сохраняя, кто их открыл. Мы также используем Google Analytics: он ставит свои cookie и передаёт Google данные о посещении, нажатиях, выбранном трансфере и устройстве. Ваше имя, контакты и номер бронирования мы туда не передаём. Если вы пришли по ссылке партнёра, его код запоминается на 30 дней.",
          ka: "გვერდების ნახვებს ვითვლით, მაგრამ არ ვინახავთ, ვინ ნახა. ვიყენებთ Google Analytics-საც: ის საკუთარ cookie-ებს აყენებს და Google-ს უგზავნის მონაცემებს ვიზიტზე, დაჭერილ ღილაკებზე, არჩეულ ტრანსფერსა და მოწყობილობაზე. თქვენს სახელს, საკონტაქტო მონაცემებსა და ჯავშნის ნომერს იქ არ ვგზავნით. თუ პარტნიორის ბმულით შემოხვედით, მის კოდს 30 დღე ვიმახსოვრებთ.",
        },
      },
      {
        title: { en: "Your rights", ru: "Ваши права", ka: "თქვენი უფლებები" },
        body: {
          en: "To see, correct or delete your data, write to {email}.",
          ru: "Чтобы получить, исправить или удалить свои данные, напишите на {email}.",
          ka: "მონაცემების სანახავად, გასასწორებლად ან წასაშლელად მოგვწერეთ: {email}.",
        },
      },
    ],
  },
};

export const additions = {
  winter: {
    snowfight: "Снежки",
    snowman: "Живой снеговик",
    sled: "Санки",
    crack: "Тонкий лёд",
    penguins: "Пингвины",
    plow: "Снегоуборщик",
    curl: "Кёрлинг",
    fir: "Новогодняя ёлка",
  },
  spring: {
    ducks: "Утята",
    mower: "Газонокосилка",
    butterfly: "Бабочки",
    sapling: "Посадка дерева",
    bees: "Пчелиный улей",
    splash: "Прыжки по лужам",
    picnic: "Пикник",
    sakura: "Сакура",
  },
  summer: {
    jetski: "Гидроцикл",
    shark: "Акула",
    banana: "Банан",
    crabs: "Крабы",
    dive: "За сокровищами",
    lifeguard: "Спасатель",
    squirt: "Водные пистолеты",
    beachparty: "Пляжная вечеринка",
  },
  autumn: {
    mushroom: "Грибники",
    gale: "Ураган",
    apples: "Сбор яблок",
    hedgehogs: "Ежи",
    sweep: "Дворник",
    halloween: "Хэллоуин",
    birds: "Перелётные птицы",
    snowfall: "Первый снег",
  },
  hunt: {
    necromancer: "Некромант",
    spider: "Паук",
    horseman: "Всадник",
    witch: "Ведьма",
    swamp: "Щупальца",
    golem: "Голем",
    pack: "Стая",
    king: "Король вампиров",
  },
  office: {
    merge: "Конфликт в Git",
    friday: "Пятничный деплой",
    regression: "Баг вернулся",
    chairs: "Гонки на креслах",
    offline: "Нет интернета",
    pixel: "Один пиксель",
    vacuum: "Робот-пылесос",
    birthday: "День рождения",
  },
  plaza: {
    portrait: "Портрет",
    thief: "Погоня",
    kiosk: "Кофейный киоск",
    wedding: "Свадьба",
    skate: "Скейтбордисты",
    statue: "Живая статуя",
    road: "Ремонт дороги",
    festival: "Праздник",
  },
};
const links = {
  vacuum: "outage",
  regression: "bug",
  friday: "deploy",
  snowman: "sled",
  crack: "plow",
  sapling: "sakura",
  bees: "picnic",
  jetski: "banana",
  shark: "lifeguard",
  gale: "sweep",
  birds: "snowfall",
  wedding: "festival",
  road: "rain",
  necromancer: "pack",
};
export function linkBag(bag, last) {
  // A bag is consumed from the end. Move a sequel next to its prelude without duplicating it.
  for (const [a, b] of Object.entries(links)) {
    if (!bag.includes(a) || !bag.includes(b) || Math.random() > 0.7) continue;
    bag.splice(bag.indexOf(b), 1);
    bag.splice(bag.indexOf(a), 0, b);
  }
  if (bag.at(-1) === last) bag.unshift(bag.pop());
}

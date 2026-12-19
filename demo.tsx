import { additions } from "./seasons/encounters.js";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  SeasonOverlay,
  type Preference,
  choices,
} from "./seasons/SeasonOverlay";
import { calendar, stories } from "./seasons/engine.js";
const names = [
  "Авто",
  "Зима",
  "Весна",
  "Лето",
  "Осень",
  "Ночная охота",
  "Офис",
  "Площадь",
  "Станция",
  "Вселенная",
  "Выкл.",
];
const sceneNames = {
  universe: [
    "Кольца",
    "Звёздный кит",
    "Чёрная дыра",
    "Кометы",
    "Океан",
    "Двойная звезда",
    "Караван",
    "Затмение",
    "Астероиды",
    "Галактика",
    "Сверхновая",
    "Портал",
    "Пираты",
    "Спасение",
    "Дозаправка",
    "Контакт",
    "Поломка",
    "Гонка",
    "Кристаллы",
    "Обломки",
    "Медуза",
    "Посадка",
  ],
  station: [
    "Волейбол",
    "Спасение",
    "Погоня за ключом",
    "Разгрузка",
    "Побег кота",
    "Завтрак",
    "Авария",
    "Сальто",
    "Селфи",
    "НЛО",
    "Выход в космос",
    "Тихий час",
    "Стыковка",
    "Ключ",
    "Кот",
    "Метеоры",
    "Зонд",
    "Капли",
    "Ремонт",
    "Баскетбол",
  ],
  plaza: [
    "На память",
    "Велосипедист",
    "Голуби",
    "Музыкант",
    "Ливень",
    "Вечерние огни",
    "Шарики",
    "Жонглёр",
  ],
  office: [
    "Дремота",
    "За кофе",
    "Синий экран",
    "Кот",
    "Деплой",
    "Ночная смена",
    "Баг в интерфейсе",
    "Сбой сервиса",
    "Отладка",
    "Планёрка",
  ],
  hunt: ["Вампир", "Оборотень", "Призрак", "Горгулья"],
  winter: ["Хоккей", "Коньки", "Воздушные змеи", "Рыбалка"],
  spring: ["Клумба", "Корги и мяч", "Воздушный змей", "После дождя"],
  summer: ["Сёрфинг", "Волейбол", "Каяк и дельфин", "Замок из песка"],
  autumn: ["Куча листьев", "Кораблики", "Белка", "Тыквы"],
};
for (const [theme, extra] of Object.entries(additions))
  sceneNames[theme as keyof typeof sceneNames].push(...Object.values(extra));
const paths = {
  pause: "M8 5v14M16 5v14",
  play: "M7 4v16l13-8z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
  moon: "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z",
  replay: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  stop: "M7 7h10v10H7z",
  edit: "M5 19l4-1L20 7l-3-3L6 15zM14 7l3 3",
  clear: "M6 6l12 12M6 18L18 6",
};
function icon(id: keyof typeof paths) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[id]} fill={id === "stop" ? "currentColor" : "none"} />
    </svg>
  );
}
const designs = [
  [
    ".....b.....",
    ".b...b...b.",
    "..b.bbb.b..",
    "...b.b.b...",
    "..b.bbb.b..",
    "bbbbbwbbbbb",
    "..b.bbb.b..",
    "...b.b.b...",
    "..b.bbb.b..",
    ".b...b...b.",
    ".....b.....",
  ],
  [
    "....ppp....",
    "...ppwwp...",
    "..pppwppp..",
    "..ppyyypp..",
    "...ppppp...",
    ".....g.....",
    ".gg..g..gg.",
    "..gg.g.gg..",
    "...ggggg...",
    ".....g.....",
    ".....g.....",
  ],
  [
    ".....o.....",
    ".o...o...o.",
    "..o.....o..",
    "....ooo....",
    "...oyyyo...",
    "oo.oyyyo.oo",
    "...oyyyo...",
    "....ooo....",
    "..o.....o..",
    ".o...o...o.",
    ".....o.....",
  ],
  [
    ".....r.....",
    "....rrr....",
    "..r.roy.r..",
    "..rrroyrr..",
    "r.rrroyrr.r",
    ".rroooyorr.",
    "..rrooyrr..",
    "...rrrro...",
    "..ooohooo..",
    ".....h.....",
    "....h......",
  ],
  [
    "...........",
    "...........",
    "vv.......vv",
    ".vv.v.v.vv.",
    "..vvvvvvv..",
    "..vvrvrvv..",
    ".v.vvvvv.v.",
    "....vvv....",
    ".....v.....",
    "...........",
    "...........",
  ],
  [
    "...........",
    "bbbbbbbbbbb",
    "bvvvvvvvvvb",
    "bvgww....vb",
    "bv..ooo..vb",
    "bvww.....vb",
    "bvvvvvvvvvb",
    "bbbbbbbbbbb",
    "....bbb....",
    "..bbbbbbb..",
    "...........",
  ],
  [
    ".....b.....",
    "...b.b.b...",
    "..b.bbb.b..",
    "....bbb....",
    "..ooooooo..",
    "...b.o.b...",
    "..b..o..b..",
    ".bbbbbbbbb.",
    "ooooooooooo",
    ".hhhhhhhhh.",
    "...........",
  ],
  [
    "...........",
    "....www....",
    "..bbbbbbb..",
    ".bbggbbbbb.",
    "bbggggbbbbb",
    "bbbbbgggbbb",
    "vbbbgggbbbv",
    ".vbbggbbb..",
    "..vvgbbvv..",
    "....vvv....",
    "...........",
  ],
  [
    ".........yy",
    "....vvv.yy.",
    "...vvvvyv..",
    "..vvppyvv..",
    ".vvppywppv.",
    ".vppywppvv.",
    ".vpywppvvv.",
    "..yppvvvv..",
    ".yyvvvvv...",
    "yy..vvv....",
    "...........",
  ],
].map((grid) => {
  const c = document.createElement("canvas");
  c.width = c.height = 11;
  const g = c.getContext("2d")!;
  const palette: Record<string, string> = {
    v: "#a677de",
    b: "#6cb9ea",
    w: "#e5fff9",
    p: "#ff8bac",
    y: "#ffdc57",
    o: "#f59b27",
    g: "#72b854",
    r: "#db592a",
    h: "#854827",
  };
  grid.forEach((s, y) =>
    [...s].forEach((a, x) => {
      if (palette[a]) {
        g.fillStyle = palette[a];
        g.fillRect(x, y, 1, 1);
      }
    }),
  );
  return c.toDataURL();
});
const cosmicNotes: Record<string, string> = {
  pirates: "Корабль уклоняется от залпов и отвечает преследователям.",
  sos: "Буксирный луч подтягивает космонавта к открытому шлюзу.",
  refuel:
    "Стыковка с заправочной станцией. Индикатор показывает запас топлива.",
  contact: "Корабль отвечает на световые сигналы незнакомцев.",
  failure: "Двигатели глохнут. Ремонтный дрон летит к повреждённому соплу.",
  race: "Три корабля проходят ворота наперегонки.",
  mine: "Буровой лазер раскалывает породу. Кристаллы летят в трюм.",
  wreck: "Прожектор обследует заброшенный звездолёт.",
  jelly: "Светящиеся щупальца тянутся к кораблю.",
  landing: "Космонавт спускается по трапу и устанавливает флаг.",
  rings: "Корабль огибает гиганта и ныряет за кольца.",
  whale: "Кит и китёнок плывут сквозь звёздную пыль.",
  hole: "Корабль затягивает по спирали. Хватит ли тяги для побега?",
  comets: "Ледяное ядро раскалывается и оставляет за собой три хвоста.",
  ocean: "Корабль сканирует океан и выпускает зонд.",
  binary: "Корабль описывает восьмёрку между двумя звёздами.",
  fleet: "Корабли перестраиваются клином и уходят в прыжок.",
  eclipse: "Корабль замирает в тени луны и включает огни.",
  rocks: "Корабль маневрирует в поясе астероидов.",
  spiral: "В спиральных рукавах вспыхивают молодые звёзды.",
  nova: "Звезда сжимается, вспыхивает и сбрасывает огненную оболочку.",
  gate: "Корабль ныряет в светящийся тоннель и возвращается из гиперпрыжка.",
};
const spaceNotes: Record<string, string> = {
  volley: "Три паса, и мяч отскакивает от шлема четвёртого игрока.",
  rescue: "Напарник успевает схватить за ботинок улетающего космонавта.",
  miss: "Ключ пролетает мимо перчатки. Придётся догонять!",
  freight: "Экипаж передаёт контейнеры по цепочке. Один закрутился.",
  escape: "Трое ловят кота и врезаются друг в друга.",
  breakfast: "Кофе разлетается по отсеку. Экипаж ловит капли у визоров.",
  blackout:
    "Один чинит щиток, второй держит его за ноги, третий подаёт инструмент.",
  tricks: "Кто сделает больше оборотов? Последнего приходится останавливать.",
  selfie: "Все собираются для снимка. Один уже уплывает из кадра.",
  saucer: "За окном летающая тарелка. Экипаж машет гостям.",
  eva: "Двое на страховочных тросах ремонтируют антенну снаружи.",
  nap: "Коллеги бережно направляют спящего через отсек.",
  dock: "Грузовой корабль причаливает к шлюзу.",
  tool: "Двое перебрасывают друг другу ключ.",
  catfloat: "Кот в жилете охотится за лазерной точкой.",
  meteor: "Экипаж наблюдает за метеорным потоком.",
  probe: "У спутника раскрываются солнечные батареи.",
  drops: "Робот помогает ловить капли воды.",
  repair: "Передача ключа для ремонта блока питания.",
  ball: "Эстафета с мячом и бросок в кольцо.",
};
const squareNotes: Record<string, string> = {
  photo: "Друзья фотографируются у фонтана.",
  bike: "Велосипедист объезжает прохожего.",
  dog: "Пёс вспугнул голубей на площади.",
  busker: "Уличный музыкант собирает зрителей.",
  rain: "Внезапный ливень. Прохожие раскрывают зонты.",
  lamps: "Загораются фонари и окна домов.",
  balloons: "Один из шариков улетает над крышами.",
  juggle: "Жонглёр показывает трюк перед кафе.",
};
const officeNotes: Record<string, string> = {
  bug: "Тестировщик показывает фронтендеру ошибку в интерфейсе.",
  outage:
    "Сервис упал. DevOps перезапускает сервер, бэкенд проверяет восстановление.",
  pair: "Три бэкендера вместе отлаживают код.",
  meeting: "Руководитель собрал команду на планёрку.",
  deploy: "Сборка прошла. Можно праздновать!",
  coffee: "Перерыв на кофе.",
  crash: "Коллеги спешат на помощь.",
  sleep: "Кажется, кто-то заснул за клавиатурой.",
  pizza: "В офисе остались один разработчик и пицца.",
  cat: "У клавиатуры новый хозяин.",
};
const media = matchMedia("(prefers-reduced-motion: reduce)");
function App() {
  const [choice, select] = useState<Preference>(
      document.body.dataset.start === "universe" ||
        location.hash === "#universe"
        ? "universe"
        : document.body.dataset.start === "station" ||
            location.hash === "#station"
          ? "station"
          : document.body.dataset.start === "plaza" ||
              location.hash === "#plaza"
            ? "plaza"
            : document.body.dataset.start === "office" ||
                location.hash === "#office"
              ? "office"
              : document.body.dataset.start === "hunt" ||
                  location.hash === "#hunt"
                ? "hunt"
                : "auto",
    ),
    [craft, pickCraft] = useState(() => Math.floor(Math.random() * 5)),
    [scene, setScene] = useState("all"),
    [now, report] = useState("");
  const [dark, night] = useState(choice === "hunt" || choice === "universe"),
    [paused, pause] = useState(false),
    [replay, setReplay] = useState(0),
    [running, run] = useState(true),
    [text, type] = useState("");
  const [reduced, reduce] = useState(media.matches);
  const season = choice === "off" || choice === "auto" ? calendar() : choice;
  const off = choice === "off" || reduced;
  useEffect(() => {
    const update = () => reduce(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    document.body.dataset.dark = String(dark);
    document.body.dataset.season = season;
  }, [dark, season]);
  function start(name = "all") {
    report("");
    setScene(name);
    pause(false);
    run(true);
    setReplay((n) => n + 1);
  }
  const control = (
    name: string,
    id: keyof typeof paths,
    click: () => void,
    disabled = false,
  ) => (
    <button
      type="button"
      aria-label={name}
      title={name}
      onClick={click}
      disabled={disabled}
    >
      {icon(id)}
    </button>
  );
  return (
    <main>
      <header>
        <div>
          <small>ORBIT &nbsp; / &nbsp; PIXEL 2×</small>
          <h1>
            {season === "universe"
              ? "Пиксельная вселенная"
              : season === "station"
                ? "Космическая станция"
                : season === "plaza"
                  ? "Городская площадь"
                  : season === "office"
                    ? "Офис разработчиков"
                    : season === "hunt"
                      ? "Ночная охота"
                      : "Времена года"}
          </h1>
        </div>
        <div className="tools">
          {control(dark ? "День" : "Ночь", dark ? "sun" : "moon", () => {
            pause(false);
            report("");
            night(!dark);
          })}
          {control("Повторить", "replay", () => start(scene), off || !!text)}
          {control(
            paused ? "Продолжить" : "Пауза",
            paused ? "play" : "pause",
            () => pause(!paused),
            off || !!text || !running || !now,
          )}
        </div>
      </header>
      <nav aria-label="Анимация">
        {choices.map((v, i) => (
          <button
            key={v}
            aria-pressed={choice === v}
            onClick={() => {
              select(v);
              start();
            }}
          >
            {i > 0 && i <= designs.length && (
              <img src={designs[i - 1]} alt="" />
            )}
            {names[i]}
          </button>
        ))}
      </nav>
      <div className="card">
        <div className="field">
          <textarea
            id="input"
            placeholder="Напишите сообщение..."
            aria-label="Сообщение"
            value={text}
            onChange={(e) => {
              pause(false);
              report("");
              type(e.target.value);
            }}
          />
          <SeasonOverlay
            active={running && !text}
            theme={dark ? "dark" : "light"}
            preview={{
              season: choice,
              ...(season === "universe" ? { craft } : {}),
              scene,
              replay,
              paused,
              onScene: report,
            }}
          />
        </div>
        <footer>
          {text
            ? control("Очистить", "clear", () => {
                document.getElementById("input")?.focus();
                type("");
                start(scene);
              })
            : control("Написать сообщение", "edit", () =>
                document.getElementById("input")?.focus(),
              )}
          <span>
            {text
              ? "Локальный черновик"
              : !running
                ? "Ответ остановлен"
                : "Ожидание ответа"}
          </span>
          <button
            className="stop"
            title={running ? "Остановить ответ" : "Начать ожидание"}
            aria-label={running ? "Остановить ответ" : "Начать ожидание"}
            onClick={(e) => {
              e.currentTarget.blur();
              if (running) run(false);
              else start(scene);
            }}
          >
            {icon(running ? "stop" : "play")}
          </button>
        </footer>
      </div>
      {season === "universe" && (
        <div className="hangar" role="group" aria-label="Корабль">
          {[
            "Истребитель",
            "Исследователь",
            "Грузовик",
            "Лаборатория",
            "Инопланетный",
          ].map((label, i) => (
            <button
              key={i}
              aria-pressed={i === craft}
              onClick={() => {
                pickCraft(i);
                start(scene);
              }}
            >
              <i
                style={{
                  background: [
                    "#ff7258",
                    "#45dae7",
                    "#ffb046",
                    "#b699ff",
                    "#68f9a2",
                  ][i],
                }}
              />
              {label}
            </button>
          ))}
          <button
            onClick={() => {
              pickCraft((craft + 1 + Math.floor(Math.random() * 4)) % 5);
              start(scene);
            }}
          >
            Наугад
          </button>
        </div>
      )}
      {(season === "office" || season === "station") && (
        <div
          className="team"
          aria-label={season === "office" ? "Команда слева направо" : "Экипаж"}
        >
          {(season === "station"
            ? [
                "Пилот",
                "Инженер",
                "Биолог",
                "Штурман",
                "Механик",
                "Врач",
                "Командир",
              ]
            : [
                "Фронтенд",
                "DevOps",
                "Бэкенд 1",
                "Бэкенд 2",
                "Бэкенд 3",
                "Тестировщик",
                "Руководитель",
              ]
          ).map((name, i) => (
            <span key={name}>
              <i
                style={{
                  background: [
                    "#e25849",
                    "#299f9a",
                    "#9363bc",
                    "#edaa39",
                    "#4789d8",
                    "#d65895",
                    "#35465c",
                  ][i],
                }}
              />
              {name}
            </span>
          ))}
        </div>
      )}
      {!off && (
        <section aria-label="Сцены">
          <button aria-pressed={scene === "all"} onClick={() => start()}>
            {"Случайно"}
          </button>
          {stories[season].map((id, i) => (
            <button
              key={id}
              data-now={now === id && running && !text}
              aria-pressed={id === scene}
              onClick={() => start(id)}
            >
              {sceneNames[season][i]}
            </button>
          ))}
        </section>
      )}
      <div className="hint">
        <span>
          {reduced
            ? "В системе включено ограничение движения."
            : choice === "off"
              ? "Анимации отключены."
              : text
                ? "Очистите поле, чтобы вернуть сцену."
                : paused
                  ? "Анимация на паузе."
                  : !running
                    ? "Нажмите кнопку запуска в поле."
                    : season === "universe" && cosmicNotes[now]
                      ? cosmicNotes[now]
                      : season === "station" && spaceNotes[now]
                        ? spaceNotes[now]
                        : season === "plaza" && squareNotes[now]
                          ? squareNotes[now]
                          : season === "office" && officeNotes[now]
                            ? officeNotes[now]
                            : "Проведите курсором по сцене или нажмите на неё, чтобы писать."}
        </span>
        <span>
          {choice === "auto"
            ? "По календарю · " + names[choices.indexOf(season)]
            : "Локальное демо"}
        </span>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

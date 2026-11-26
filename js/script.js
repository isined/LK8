(function () {
  "use strict";

  const $  = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, v) { try { localStorage.setItem(key, v); } catch (e) {} },
    remove(key) { try { localStorage.removeItem(key); } catch (e) {} }
  };

  const escapeHtml = (str) => String(str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy");
        document.body.removeChild(ta); resolve();
      } catch (err) { reject(err); }
    });
  }

  /* ============ Particles ============ */
  const particles = $("#particles");
  if (particles) {
    for (let i = 0; i < 26; i++) {
      const p = document.createElement("span");
      p.className = "particle"; p.style.left = Math.random() * 100 + "%";
      p.style.animationDuration = (14 + Math.random() * 22) + "s";
      p.style.animationDelay = (-Math.random() * 30) + "s";
      p.style.background = ["var(--cyan)", "var(--magenta)", "var(--lime)", "var(--blue)"][i % 4];
      p.style.opacity = (.25 + Math.random() * .4).toFixed(2);
      particles.appendChild(p);
    }
  }

  /* ============ Toast ============ */
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  /* ============ Nav ============ */
  const menuBtn = $("#menuBtn"), navLinks = $("#navLinks"),
        progressLine = $("#progressLine"), toTop = $("#toTop");

  function closeMenu() {
    if (!navLinks || !menuBtn) return;
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Открыть меню");
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
  }
  $$(".nav-links a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  const sections = $$("main section[id]");
  const navMap = new Map($$(".nav-links a").map((a) => {
    const href = a.getAttribute("href") || "";
    return [href.startsWith("#") ? href.slice(1) : null, a];
  }).filter(([id]) => id));

  function onScroll() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (progressLine) progressLine.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    if (toTop) toTop.classList.toggle("show", y > 600);
    if (sections.length && navMap.size) {
      let current = "";
      for (const sec of sections) { if (y >= sec.offsetTop - 140) current = sec.id; }
      navMap.forEach((a, id) => a.classList.toggle("active", id === current));
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ============ Reveal ============ */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else { revealEls.forEach((el) => el.classList.add("in")); }

  /* ============================================================
     PROGRESS SYSTEM
     ============================================================ */
  const PROGRESS_KEY = "frontend_course_progress";
  function getProgress() {
    try { return JSON.parse(storage.get(PROGRESS_KEY)) || {}; } catch (e) { return {}; }
  }
  function setRead(lectureNum) {
    const p = getProgress();
    p[lectureNum] = true;
    storage.set(PROGRESS_KEY, JSON.stringify(p));
  }

  const markReadBtn = $(".mark-read-btn");
  if (markReadBtn) {
    const lectureNum = markReadBtn.dataset.lecture;
    const isRead = getProgress()[lectureNum];
    
    if (isRead) {
      markReadBtn.classList.add("done");
      markReadBtn.innerHTML = `<span class="ico">✓</span> Лекция прочитана`;
    }

    markReadBtn.addEventListener("click", () => {
      if (markReadBtn.classList.contains("done")) return;
      setRead(lectureNum);
      markReadBtn.classList.add("done");
      markReadBtn.innerHTML = `<span class="ico">✓</span> Лекция прочитана`;
      showToast("Отлично! Прогресс сохранён.");
    });
  }

  /* ============================================================
     COURSE LIST (course.html)
     ============================================================ */
  // ВОССТАНОВЛЕННЫЙ МАССИВ (все 8 лекций доступны)
  const lectures = [
    { num: "01", title: "Введение в веб-разработку", desc: "Как устроен интернет, клиент и сервер, DNS, HTTP, что делает браузер.", topics: ["Клиент/сервер", "DNS", "HTTP"], duration: "40 мин", status: "available", link: "lecture-01.html" },
    { num: "02", title: "HTML: структура и семантика", desc: "Теги, структура документа, семантические элементы, атрибуты и доступность.", topics: ["HTML5", "Семантика", "A11y"], duration: "50 мин", status: "available", link: "lecture-02.html" },
    { num: "03", title: "CSS: стили, селекторы, каскад", desc: "Как работает CSS, селекторы, каскад и специфичность, наследование.", topics: ["CSS3", "Каскад", "Специфичность"], duration: "55 мин", status: "available", link: "lecture-03.html" },
    { num: "04", title: "Flexbox и Grid", desc: "Современные системы раскладки и адаптивность: от простых рядов до сложных сеток.", topics: ["Flexbox", "Grid", "Адаптивность"], duration: "60 мин", status: "available", link: "lecture-04.html" },
    { num: "05", title: "JavaScript: основы языка", desc: "Переменные, типы, функции, массивы, объекты, условия и циклы.", topics: ["Типы", "Функции", "Массивы"], duration: "70 мин", status: "available", link: "lecture-05.html" },
    { num: "06", title: "JavaScript: DOM и события", desc: "Как скрипт работает со страницей: поиск элементов, изменения, события, делегирование.", topics: ["DOM", "События", "Делегирование"], duration: "55 мин", status: "available", link: "lecture-06.html" },
    { num: "07", title: "Fetch, API и асинхронность", desc: "HTTP-запросы, JSON, промисы, async/await и обработка ошибок.", topics: ["fetch", "JSON", "async/await"], duration: "65 мин", status: "available", link: "lecture-07.html" },
    { num: "08", title: "Профессия фронтенд-разработчика", desc: "Роли, фреймворки, карьерная лестница, портфолио и план на 90 дней.", topics: ["Карьера", "Роли", "Портфолио"], duration: "50 мин", status: "available", link: "lecture-08.html" }
  ];

  const lectureList = $("#lectureList");
  if (lectureList) {
    const progress = getProgress();
    lectureList.innerHTML = lectures.map((l) => {
      const ok = l.status === "available" && l.link;
      const isRead = progress[l.num];
      const tag = ok ? "a" : "div";
      const cls = `lecture-card${ok ? "" : " soon"}${isRead ? " read" : ""}`;
      const href = ok ? `href="${l.link}"` : "";
      return `
        <${tag} class="${cls}" ${href}>
          <div class="lecture-num">${l.num}</div>
          <div class="lecture-body">
            <h3>${l.title}</h3>
            <p>${l.desc}</p>
            <div class="lecture-tags">${l.topics.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
          </div>
          <div class="lecture-meta">
            <span class="duration">${l.duration}</span>
            ${isRead 
              ? `<span class="read-badge">✓ Прочитано</span>`
              : ok 
                ? `<span class="badge cyan">Доступна</span><span class="arrow">→</span>`
                : `<span class="badge dim">Скоро</span>`}
          </div>
        </${tag}>`;
    }).join("");
    
    const avail = lectures.filter((l) => l.status === "available").length;
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set("#courseTotal", lectures.length);
    set("#courseAvailable", avail);
    set("#courseSoon", lectures.length - avail);
  }

  /* ============================================================
     SHARED: renderSteps (для лекций 01 и 07)
     ============================================================ */
  function renderSteps(containerId, detailId, steps) {
    const container = $(containerId), detail = $(detailId);
    if (!container || !detail) return;
    container.innerHTML = steps.map((s, i) =>
      `<button class="flow-step${i === 0 ? " active" : ""}" role="tab" aria-selected="${i === 0}" data-i="${i}"><div class="flow-num">${i + 1}</div><b>${s.title}</b><small>${s.sub}</small></button>`
    ).join("");
    function show(i) {
      const s = steps[i];
      const codeBlock = s.code ? `<div class="flow-code">${escapeHtml(s.code)}</div>` : "";
      detail.innerHTML = `<div class="card"><h3>${s.title}</h3><p>${s.desc}</p>${codeBlock}</div>`;
      container.querySelectorAll(".flow-step").forEach((b, idx) => {
        b.classList.toggle("active", idx === i);
        b.setAttribute("aria-selected", String(idx === i));
      });
    }
    container.querySelectorAll(".flow-step").forEach((b) =>
      b.addEventListener("click", () => show(+b.dataset.i))
    );
    show(0);
  }

  /* ============================================================
     LECTURE 01 · Введение в веб-разработку (Network Simulator)
     ============================================================ */
  const netGo = $("#netGo");
  const netUrl = $("#netUrl");
  const netPacket = $("#netPacket");
  const netLog = $("#netLog");
  const netServerStatus = $("#netServerStatus");

  if (netGo && netUrl && netPacket && netLog) {
    const runSimulation = async () => {
      const url = netUrl.value.trim() || "my-site.netlify.app";
      netLog.innerHTML = "";
      netServerStatus.textContent = "Ожидание...";
      netServerStatus.style.color = "var(--dim)";
      
      const addLog = (html) => {
        const div = document.createElement("div");
        div.innerHTML = html;
        netLog.appendChild(div);
        netLog.scrollTop = netLog.scrollHeight;
      };
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));

      addLog(`<span class="arrow">></span> <span class="step-name">DNS</span>: Ищу IP для <b>${url}</b>...`);
      await sleep(600);
      addLog(`<span class="arrow">></span> <span class="step-name">DNS</span>: Найдено 104.198.14.52`);
      
      addLog(`<span class="arrow">></span> <span class="step-name">Соединение</span>: Устанавливаю TCP...`);
      await sleep(400);
      
      netPacket.classList.add("animate");
      addLog(`<span class="arrow">></span> <span class="step-name">Запрос</span>: GET / HTTP/1.1`);
      
      await sleep(1500);
      netPacket.classList.remove("animate");

      netServerStatus.textContent = "200 OK\nContent-Type: text/html";
      netServerStatus.style.color = "var(--lime)";
      addLog(`<span class="arrow"><</span> <span class="step-name">Ответ</span>: 200 OK. Получен HTML.`);
      
      await sleep(600);
      
      addLog(`<span class="arrow">></span> <span class="step-name">Рендеринг</span>: Парсим DOM, ищем CSS/JS...`);
      await sleep(800);
      addLog(`<span class="arrow">></span> <span class="step-name">Готово</span>: Страница отрисована! 🎉`);
    };

    netGo.addEventListener("click", runSimulation);
    netUrl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runSimulation();
    });
  }

  /* Copy buttons (общие) */
  $$(".copy-btn[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const el = document.getElementById(btn.dataset.copy);
      if (!el) return;
      copyText(el.textContent)
        .then(() => showToast("Код скопирован"))
        .catch(() => showToast("Не удалось скопировать"));
    });
  });

  /* ============================================================
     LECTURE 02 · Tag accordion
     ============================================================ */
  $$(".tag-item").forEach((item) => {
    const head = item.querySelector(".tag-head");
    if (!head) return;
    head.addEventListener("click", () => item.classList.toggle("open"));
  });

  /* ============================================================
     LECTURE 04 · Flex playground
     ============================================================ */
  const flexStage = $("#flexStage");
  if (flexStage) {
    const applyFlex = () => {
      const dir = $("#flexDir"); const justify = $("#flexJustify");
      const align = $("#flexAlign"); const wrap = $("#flexWrap");
      if (dir) flexStage.style.flexDirection = dir.value;
      if (justify) flexStage.style.justifyContent = justify.value;
      if (align) flexStage.style.alignItems = align.value;
      if (wrap) flexStage.style.flexWrap = wrap.value;
    };
    ["#flexDir", "#flexJustify", "#flexAlign", "#flexWrap"].forEach((sel) => {
      const el = $(sel); if (el) el.addEventListener("change", applyFlex);
    });
    applyFlex();
  }

  /* ============================================================
     LECTURE 05 · Type tabs
     ============================================================ */
  const typeTabs = $("#typeTabs"), typeDetail = $("#typeDetail");
  if (typeTabs && typeDetail) {
    const types = {
      string: { label: "string", desc: "Строки — текст в кавычках (одинарных, двойных или обратных).", code: `const name = "Ардан";\nconst greet = \`Привет, \${name}\`;` },
      number: { label: "number", desc: "Единый тип для целых и дробных. NaN — «не число», Infinity — бесконечность.", code: `const age = 17;\nconst pi = 3.14;\nconst notNum = "abc" * 2; // NaN` },
      boolean: { label: "boolean", desc: "true или false. Обычно результат сравнения.", code: `const ok = 10 > 3; // true\nconst no = 5 === "5"; // false` },
      object: { label: "object", desc: "Объект — коллекция ключ-значение. Хранит структурированные данные.", code: `const user = { name: "Ардан", age: 17 };\nuser.name; // "Ардан"` },
      array: { label: "array", desc: "Массив — упорядоченный список. На самом деле это объект с индексными ключами.", code: `const list = [10, 20, 30];\nlist[0]; // 10\nlist.length; // 3` },
      nullish: { label: "null / undefined", desc: "undefined — значение не задано. null — «пусто» явно.", code: `let a; // undefined\nconst b = null;` }
    };
    typeTabs.innerHTML = Object.entries(types).map(([k, v], i) =>
      `<button class="tab${i === 0 ? " active" : ""}" data-tab="${k}" role="tab" aria-selected="${i === 0}">${v.label}</button>`
    ).join("");
    function showType(k) {
      const t = types[k]; if (!t) return;
      typeDetail.innerHTML = `<h3>${t.label}</h3><p style="color:var(--muted);font-size:.9rem;margin:8px 0 12px">${t.desc}</p><div class="flow-code">${escapeHtml(t.code)}</div>`;
      typeTabs.querySelectorAll(".tab").forEach((b) => {
        b.classList.toggle("active", b.dataset.tab === k);
        b.setAttribute("aria-selected", String(b.dataset.tab === k));
      });
    }
    typeTabs.querySelectorAll(".tab").forEach((b) =>
      b.addEventListener("click", () => showType(b.dataset.tab))
    );
    showType("string");
  }

  /* ============================================================
     LECTURE 06 · Click demo
     ============================================================ */
  const clickDemo = $("#clickDemo");
  if (clickDemo) {
    let count = 0;
    const counter = $("#clickCount"), log = $("#clickLog");
    clickDemo.addEventListener("click", (e) => {
      count++;
      if (counter) counter.textContent = count;
      if (log) {
        const item = document.createElement("div");
        item.textContent = `Клик #${count} — target: <${e.target.tagName.toLowerCase()}>`;
        log.prepend(item);
        if (log.children.length > 6) log.lastChild.remove();
      }
    });
  }

  /* ============================================================
     LECTURE 07 · Fetch simulator
     ============================================================ */
  const fetchResult = $("#fetchResult");
  if (fetchResult) {
    const scenarios = {
      success: `<div class="badge lime">200 OK</div><pre style="margin-top:12px;color:var(--text)">{\n  "id": 1,\n  "name": "Ardan",\n  "age": 17\n}</pre><p style="color:var(--muted);font-size:.86rem;margin-top:10px">response.ok === true → вызываем response.json() и получаем данные.</p>`,
      notfound: `<div class="badge red">404 Not Found</div><p style="color:var(--muted);font-size:.9rem;margin-top:12px"><b style="color:var(--red)">⚠ fetch не отклоняет промис!</b> Ответ получен — значит сработал then/catch (не catch!), но <code>response.ok === false</code>. Нужно проверить вручную и бросить ошибку.</p>`,
      server: `<div class="badge amber">500 Internal Server Error</div><p style="color:var(--muted);font-size:.9rem;margin-top:12px">Для fetch — это тоже «успешный» ответ. Статус 5xx означает ошибку на сервере. Проверяй <code>response.ok</code>.</p>`,
      network: `<div class="badge red">Network Error</div><p style="color:var(--muted);font-size:.9rem;margin-top:12px">Сеть недоступна (нет интернета, сервер не отвечает). Вот здесь промис действительно отклоняется, и срабатывает <code>try/catch</code>.</p>`
    };
    $$(".fetch-scenario").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const scenario = btn.dataset.scenario;
        fetchResult.innerHTML = `<span style="color:var(--muted);font-family:var(--mono);font-size:.82rem">→ Отправляю запрос...</span>`;
        await new Promise((r) => setTimeout(r, 700));
        fetchResult.innerHTML = scenarios[scenario] || scenarios.success;
      });
    });
  }

  /* ============================================================
     LECTURE 08 · Профессия (переработано)
     ============================================================ */
  const timelineItems = $$(".timeline-item");
  timelineItems.forEach((item) => {
    item.addEventListener("click", () => {
      const isActive = item.classList.contains("active");
      timelineItems.forEach((i) => i.classList.remove("active"));
      if (!isActive) item.classList.add("active");
    });
  });
  if (timelineItems.length) timelineItems[0].classList.add("active");

  $$(".role-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      card.classList.toggle("expanded");
    });
  });

  const ideas = [
    { title: "Дашборд привычек с фильтрами", desc: "Отметки прогресса, фильтр по неделям, статистика. Данные — в localStorage, есть пустое состояние и подтверждение удаления.", stack: ["React", "LocalStorage", "CSS Grid"] },
    { title: "Поиск по фильмам через API", desc: "Поиск с дебаунсом, пагинация, состояния загрузки и ошибок, модалка с деталями. Тренировка работы с внешним API.", stack: ["JS", "Fetch API", "Debounce"] },
    { title: "Канбан-доска с drag & drop", desc: "Колонки задач, перетаскивание, сохранение порядка. Работа с состоянием и событиями мыши.", stack: ["Vanilla JS", "Drag & Drop", "LocalStorage"] },
    { title: "Калькулятор бюджета", desc: "Категории расходов, график, фильтр по месяцу, экспорт в CSV. Умение работать с данными и формами.", stack: ["Vue", "Chart.js", "CSV"] },
    { title: "Погодное приложение", desc: "Геолокация, запрос к API, кэширование, скелетоны загрузки, обработка сетевых ошибок.", stack: ["React", "OpenWeather API", "Skeleton"] }
  ];
  let ideaIndex = 0;
  const ideaTitle = $("#ideaTitle"), ideaDesc = $("#ideaDesc"), ideaStack = $("#ideaStack");
  function renderIdea() {
    const idea = ideas[ideaIndex];
    if (!idea) return;
    if (ideaTitle) ideaTitle.textContent = idea.title;
    if (ideaDesc) ideaDesc.textContent = idea.desc;
    if (ideaStack) ideaStack.innerHTML = idea.stack.map((s) => `<span class="tag">${s}</span>`).join("");
  }
  if ($("#newIdea")) $("#newIdea").addEventListener("click", () => {
    ideaIndex = (ideaIndex + 1) % ideas.length; renderIdea();
  });
  renderIdea();

  const checklist = [
    { text: "Живое демо по ссылке", sub: "GitHub Pages / Vercel / Netlify" },
    { text: "Понятный README", sub: "Что это, как запустить, какие технологии" },
    { text: "Адаптивность и доступность", sub: "Мобильные экраны, alt, aria, фокус" },
    { text: "Состояния загрузки и ошибок", sub: "Скелетоны, сообщения, пустые состояния" },
    { text: "Чистая структура кода", sub: "Компоненты, переиспользование, читаемость" },
    { text: "Git-история", sub: "Осмысленные коммиты, а не один «init»" }
  ];
  const portfolioChecklist = $("#portfolioChecklist");
  if (portfolioChecklist) {
    portfolioChecklist.innerHTML = checklist.map((c, i) =>
      `<label class="check" id="check${i}"><input type="checkbox" data-i="${i}"><span><b>${c.text}</b><small>${c.sub}</small></span></label>`
    ).join("");
    portfolioChecklist.querySelectorAll("input").forEach((inp) =>
      inp.addEventListener("change", () => inp.closest(".check").classList.toggle("done", inp.checked))
    );
  }

  const roleQuizData = [
    { q: "Что тебе ближе всего?", opts: [
      { text: "Собирать точную копию макета из Figma", scores: { layout: 2, frontend: 1 } },
      { text: "Писать логику и работать с API", scores: { frontend: 2, fullstack: 1 } },
      { text: "Делать и фронт, и бэк одновременно", scores: { fullstack: 2 } },
      { text: "Разбираться в архитектуре и вести команду", scores: { lead: 2 } }
    ]},
    { q: "Что привлекает больше?", opts: [
      { text: "Пиксель-перфект и плавные анимации", scores: { layout: 2 } },
      { text: "Компоненты, состояние, взаимодействие", scores: { frontend: 2 } },
      { text: "Мобильные приложения и PWA", scores: { mobile: 2 } },
      { text: "Автотесты, качество, стабильность", scores: { qa: 2 } }
    ]},
    { q: "Какой горизонт?", opts: [
      { text: "Побыстрее войти в профессию", scores: { layout: 1, qa: 1 } },
      { text: "Дойти до уверенного Junior+", scores: { frontend: 2 } },
      { text: "Стать Middle за 1–2 года", scores: { fullstack: 2, mobile: 1 } },
      { text: "Целюсь в Senior / Lead", scores: { lead: 2 } }
    ]}
  ];
  const roleInfo = {
    layout: { name: "Верстальщик / UI Developer", icon: "🎨", desc: "Ты превращаешь макеты в аккуратный пиксель-в-пиксель интерфейс. Твой конёк — адаптивность, семантика, доступность и кроссбраузерность. Хороший вход в профессию." },
    frontend: { name: "Frontend-разработчик", icon: "⚛️", desc: "Ты собираешь интерактивные интерфейсы на React/Vue, работаешь с API и состоянием. Самая массовая и востребованная роль на рынке." },
    fullstack: { name: "Fullstack-разработчик", icon: "🔗", desc: "Ты закрываешь весь путь данных — от кнопки до базы. Ценишься в стартапах и небольших командах, где важен широкий охват." },
    mobile: { name: "Мобильный разработчик", icon: "📱", desc: "Ты переносишь веб-навыки в мобильные приложения (React Native, PWA). Отличный вариант, если нравятся мобильные продукты." },
    qa: { name: "QA Automation", icon: "🧪", desc: "Ты автоматизируешь проверки интерфейса, пишешь e2e-тесты на Playwright/Cypress. Хороший вариант с низким порогом входа." },
    lead: { name: "Tech Lead / Архитектор", icon: "🧭", desc: "Ты отвечаешь за техническую стратегию, качество кода, менторство и связь с продуктом. Цель — после нескольких лет в разработке." }
  };
  const rqShell = $("#rqShell");
  if (rqShell) {
    let rqIndex = 0;
    const scores = {};
    const progBar = $("#rqProgress");
    const content = $("#rqContent");

    function renderQuestion() {
      if (rqIndex >= roleQuizData.length) return renderRoleResult();
      const item = roleQuizData[rqIndex];
      if (progBar) progBar.style.width = ((rqIndex / roleQuizData.length) * 100) + "%";
      content.innerHTML = `
        <div class="rq-question">${item.q}</div>
        <div class="rq-options">
          ${item.opts.map((o, i) => `<button class="rq-opt" data-i="${i}">${o.text}</button>`).join("")}
        </div>
      `;
      content.querySelectorAll(".rq-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = item.opts[+btn.dataset.i];
          Object.entries(chosen.scores).forEach(([k, v]) => { scores[k] = (scores[k] || 0) + v; });
          rqIndex++;
          renderQuestion();
        });
      });
    }
    function renderRoleResult() {
      if (progBar) progBar.style.width = "100%";
      const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
      const winnerKey = entries.length ? entries[0][0] : "frontend";
      const info = roleInfo[winnerKey];
      content.innerHTML = `
        <div class="rq-result">
          <div class="rq-result-icon">${info.icon}</div>
          <div class="rq-result-name">${info.name}</div>
          <p class="rq-result-desc">${info.desc}</p>
          <button class="btn btn-ghost" id="rqRestart" type="button">Пройти заново</button>
        </div>
      `;
      const rqRestart = $("#rqRestart");
      if (rqRestart) rqRestart.addEventListener("click", () => {
        rqIndex = 0;
        for (const k of Object.keys(scores)) delete scores[k];
        renderQuestion();
      });
    }
    renderQuestion();
  }

  const plan = [
    { phase: "Фаза 1 · Дни 1–30", sub: "JavaScript и инструменты", tasks: ["Углубить JavaScript: замыкания, async/await, массивы", "Освоить Git и GitHub: ветки, PR, конфликты", "Сверстать адаптивный лендинг с нуля", "Научиться работать с DevTools"] },
    { phase: "Фаза 2 · Дни 31–60", sub: "Фреймворк и API", tasks: ["Освоить React (или Vue): компоненты, хуки, состояние", "Собрать проект с внешним API и обработкой ошибок", "Настроить сборку: Vite, ESLint, Prettier", "Разобраться в TypeScript на базовом уровне"] },
    { phase: "Фаза 3 · Дни 61–90", sub: "Портфолио и собеседования", tasks: ["Собрать 2–3 проекта в портфолио", "Написать README и задеплоить проекты", "Подготовить резюме и ответы на вопросы", "Пройти 5+ пробных собеседований"] }
  ];
  const planGrid = $("#planGrid"), planDone = $("#planDone"), planTotal = $("#planTotal"),
        planBar = $("#planBar"), planPct = $("#planPct");
  const PLAN_KEY = "lecture08_plan_v2";
  let planState = {};
  try { const raw = storage.get(PLAN_KEY); planState = raw ? JSON.parse(raw) : {}; if (typeof planState !== "object" || planState === null) planState = {}; } catch (e) { planState = {}; }
  const totalTasks = plan.reduce((n, p) => n + p.tasks.length, 0);
  if (planTotal) planTotal.textContent = totalTasks;
  function updatePlanProgress() {
    const done = Object.values(planState).filter(Boolean).length;
    if (planDone) planDone.textContent = done;
    const pct = totalTasks ? Math.round((done / totalTasks) * 100) : 0;
    if (planBar) planBar.style.width = pct + "%";
    if (planPct) planPct.textContent = pct + "%";
  }
  function renderPlan() {
    if (!planGrid) return;
    planGrid.innerHTML = plan.map((p, pi) => `
      <div class="phase">
        <div class="phase-head"><div class="phase-num">${pi + 1}</div><div><b>${p.phase}</b><small>${p.sub}</small></div></div>
        ${p.tasks.map((t, ti) => {
          const key = `${pi}-${ti}`;
          const done = !!planState[key];
          return `<label class="task${done ? " done" : ""}"><input type="checkbox" ${done ? "checked" : ""} data-key="${key}"><span>${t}</span></label>`;
        }).join("")}
      </div>
    `).join("");
    planGrid.querySelectorAll("input[type=checkbox]").forEach((inp) =>
      inp.addEventListener("change", () => {
        planState[inp.dataset.key] = inp.checked;
        storage.set(PLAN_KEY, JSON.stringify(planState));
        inp.closest(".task").classList.toggle("done", inp.checked);
        updatePlanProgress();
      })
    );
    updatePlanProgress();
  }
  renderPlan();
  if ($("#planReset")) $("#planReset").addEventListener("click", () => {
    planState = {}; storage.remove(PLAN_KEY); renderPlan(); showToast("Прогресс сброшен");
  });
  if ($("#planExport")) $("#planExport").addEventListener("click", () => {
    let text = "План развития на 90 дней\n\n";
    plan.forEach((p, pi) => {
      text += p.phase + "\n";
      p.tasks.forEach((t, ti) => {
        const done = planState[`${pi}-${ti}`];
        text += `  [${done ? "x" : " "}] ${t}\n`;
      });
      text += "\n";
    });
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "frontend-plan-90-days.txt"; a.click();
    URL.revokeObjectURL(a.href); showToast("План скачан");
  });

  /* ============================================================
     FINAL TEST (course.html)
     ============================================================ */
  const finalTestShell = $("#finalTestShell");
  if (finalTestShell) {
    const progress = getProgress();
    const readCount = lectures.filter(l => progress[l.num]).length;
    
    if (readCount < lectures.length) {
      finalTestShell.innerHTML = `
        <div class="final-test-locked">
          <h3>🔒 Финальный тест заблокирован</h3>
          <p>Прочитано ${readCount} из ${lectures.length} лекций. Пройдите все лекции, чтобы открыть тест на 24 вопроса.</p>
          <div style="margin-top:20px;height:8px;background:rgba(7,11,22,.7);border-radius:99px;overflow:hidden">
            <div style="height:100%;width:${(readCount / lectures.length) * 100}%;background:var(--grad);transition:width .3s"></div>
          </div>
        </div>
      `;
    } else {
      const finalQuizData = [
        { q: "Что делает DNS?", options: ["Шифрует данные", "Переводит домен в IP", "Хранит файлы", "Отправляет запросы"], answer: 1 },
        { q: "Какой протокол безопаснее?", options: ["HTTP", "HTTPS", "FTP", "TCP"], answer: 1 },
        { q: "Клиент — это...", options: ["Сервер", "Браузер", "Хостинг", "Домен"], answer: 1 },
        { q: "Что означает семантика в HTML?", options: ["Стили", "Смысл тегов", "Скрипты", "Анимации"], answer: 1 },
        { q: "Какой тег — заголовок 1 уровня?", options: ["<h1>", "<h6>", "<title>", "<header>"], answer: 0 },
        { q: "Для чего нужен атрибут alt?", options: ["Для ссылок", "Для картинок (описание)", "Для скриптов", "Для стилей"], answer: 1 },
        { q: "Что делает каскад в CSS?", options: ["Создает анимацию", "Разрешает конфликты стилей", "Загружает шрифты", "Сжимает код"], answer: 1 },
        { q: "Какой селектор самый специфичный?", options: ["тег", ".class", "#id", "inline"], answer: 3 },
        { q: "Как правильно наследовать цвет?", options: ["color: inherit", "color: parent", "color: same", "color: auto"], answer: 0 },
        { q: "Для чего нужен Flexbox?", options: ["Для 1D раскладки", "Для 2D раскладки", "Для анимаций", "Для форм"], answer: 0 },
        { q: "Что делает Grid?", options: ["1D раскладку", "2D раскладку", "Только текст", "Только картинки"], answer: 1 },
        { q: "Что делает 'gap' во Flexbox?", options: ["Отступ между элементами", "Отступ внутри", "Размер шрифта", "Цвет"], answer: 0 },
        { q: "Что вернет `typeof []`?", options: ["array", "object", "list", "undefined"], answer: 1 },
        { q: "Как объявить константу?", options: ["let x", "var x", "const x", "fix x"], answer: 2 },
        { q: "Что делает метод `.map()`?", options: ["Фильтрует", "Возвращает новый массив", "Меняет исходный", "Удаляет"], answer: 1 },
        { q: "Что такое DOM?", options: ["База данных", "Дерево элементов страницы", "Фреймворк", "Стиль"], answer: 1 },
        { q: "Как найти элемент по id?", options: ["querySelector('.id')", "getElementById('id')", "getById('id')", "querySelector('#')"], answer: 1 },
        { q: "Что делает addEventListener?", options: ["Добавляет класс", "Добавляет обработчик события", "Меняет стиль", "Удаляет элемент"], answer: 1 },
        { q: "Что возвращает `fetch()`?", options: ["JSON", "Promise", "String", "Array"], answer: 1 },
        { q: "Что такое JSON?", options: ["Формат данных", "Язык программирования", "База данных", "Фреймворк"], answer: 0 },
        { q: "Как обработать ошибку сети в fetch?", options: ["try/catch", "if/else", "response.ok", "console.log"], answer: 0 },
        { q: "Где можно использовать await?", options: ["Везде", "В async функциях", "В циклах", "В CSS"], answer: 1 },
        { q: "Что такое API?", options: ["Интерфейс взаимодействия", "База данных", "Фреймворк", "Стиль"], answer: 0 },
        { q: "С чего начать карьеру фронтендера?", options: ["С React", "С HTML/CSS/JS", "С Node.js", "С Python"], answer: 1 }
      ];

      let fqIndex = 0, fScore = 0, fAnswered = false, fFinished = false;

      finalTestShell.innerHTML = `
        <div class="quiz-top" style="margin-bottom:16px">
          <span class="quiz-count" id="fqCount">Вопрос 1 / ${finalQuizData.length}</span>
          <div class="quiz-progress"><i id="fqBar"></i></div>
        </div>
        <article class="card quiz-card" id="fQuizCard"></article>
        <div class="quiz-actions" style="margin-top:20px">
          <button class="btn btn-primary" id="fqNext" type="button" disabled style="margin-left:auto">Следующий →</button>
        </div>
      `;

      const fQuizCard = $("#fQuizCard");
      const fqCount = $("#fqCount");
      const fqBar = $("#fqBar");
      const fqNext = $("#fqNext");

      function renderFinalQuiz() {
        if (fqIndex >= finalQuizData.length) { renderFinalResult(); return; }
        const item = finalQuizData[fqIndex];
        fAnswered = false;
        if (fqCount) fqCount.textContent = `Вопрос ${fqIndex + 1} / ${finalQuizData.length}`;
        if (fqBar) fqBar.style.width = (fqIndex / finalQuizData.length) * 100 + "%";
        
        fQuizCard.innerHTML = `
          <div class="quiz-q">${item.q}</div>
          <div class="quiz-options">${item.options.map((o, i) => `<button class="quiz-opt" data-i="${i}"><span class="key">${String.fromCharCode(65 + i)}</span><span>${o}</span></button>`).join("")}</div>
        `;
        
        fQuizCard.querySelectorAll(".quiz-opt").forEach((b) => b.addEventListener("click", () => {
          if (fAnswered) return;
          fAnswered = true;
          const chosen = +b.dataset.i;
          const opts = fQuizCard.querySelectorAll(".quiz-opt");
          opts.forEach((o, i) => { o.disabled = true; if (i === item.answer) o.classList.add("correct"); });
          if (chosen === item.answer) { fScore++; } else { b.classList.add("wrong"); }
          if (fqNext) fqNext.disabled = false;
        }));

        if (fqNext) {
          fqNext.disabled = true;
          fqNext.textContent = fqIndex === finalQuizData.length - 1 ? "Показать результат" : "Следующий →";
        }
      }
      
      function renderFinalResult() {
        fFinished = true;
        if (fqBar) fqBar.style.width = "100%";
        if (fqCount) fqCount.textContent = "Тест завершён";
        if (fqNext) fqNext.style.display = "none";
        const pct = Math.round((fScore / finalQuizData.length) * 100);
        let msg = pct >= 80 ? "Отлично!" : pct >= 50 ? "Хорошо!" : "Есть над чем поработать";
        
        fQuizCard.innerHTML = `
          <div class="quiz-result">
            <div class="result-score">${fScore}/${finalQuizData.length}</div>
            <div class="result-msg">${msg}</div>
            <div class="result-sub">Вы ответили верно на ${pct}% вопросов.</div>
            <button class="btn btn-ghost" id="fqRestart" type="button" style="margin-top:16px">Пройти заново</button>
          </div>
        `;
        
        $("#fqRestart").addEventListener("click", () => {
          fqIndex = 0; fScore = 0; fFinished = false;
          if (fqNext) fqNext.style.display = "inline-flex";
          renderFinalQuiz();
        });
      }

      if (fqNext) {
        fqNext.addEventListener("click", () => {
          if (fFinished) return;
          if (!fAnswered && fqIndex < finalQuizData.length) return;
          fqIndex++;
          renderFinalQuiz();
        });
      }
      
      renderFinalQuiz();
    }
  }

})();
/* Arthur Henrique — comportamento da parede de vidro.
   Tudo funciona sem JavaScript; aqui entram a luz, o filtro por linguagem e os diálogos. */
"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initMenu() {
  const toggle = $("#navToggle");
  const menu = $("#navMenu");
  if (!toggle || !menu) return;
  const mobile = window.matchMedia("(max-width: 820px)");
  menu.classList.add("is-enhanced");
  toggle.hidden = false;

  function setOpen(open, restoreFocus = false) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.inert = mobile.matches && !open;
    if (restoreFocus) toggle.focus();
  }
  setOpen(false);
  toggle.addEventListener("click", () =>
    setOpen(toggle.getAttribute("aria-expanded") !== "true"),
  );
  $$("a", menu).forEach((link) =>
    link.addEventListener("click", () => {
      if (mobile.matches) setOpen(false, true);
    }),
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open"))
      setOpen(false, true);
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !toggle.contains(event.target))
      setOpen(false);
  });
  document.addEventListener("focusin", (event) => {
    if (
      mobile.matches &&
      !menu.contains(event.target) &&
      !toggle.contains(event.target)
    )
      setOpen(false);
  });
  mobile.addEventListener("change", () => setOpen(false));
}

function initGallery() {
  const dialog = $("#lightbox");
  const links = $$("[data-gallery-item]");
  if (!dialog || !links.length || typeof dialog.showModal !== "function") return;
  const items = [
    ...new Map(
      links.map((link) => [
        link.dataset.image,
        {
          src: link.dataset.image,
          title: link.dataset.title,
        },
      ]),
    ).values(),
  ];
  const picture = $("#lightboxImage");
  const caption = $("#lightboxCaption");
  const counter = $("#lightboxCounter");
  const error = $("#lightboxError");
  let current = 0;
  let lastFocus = null;

  function render() {
    const item = items[current];
    error.hidden = true;
    picture.hidden = false;
    picture.alt = item.title;
    picture.src = item.src;
    caption.textContent = item.title;
    counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    $("#lightboxOriginal").href = item.src;
  }
  function navigate(step) {
    current = (current + step + items.length) % items.length;
    render();
  }
  picture.addEventListener("error", () => {
    picture.hidden = true;
    error.hidden = false;
  });
  links.forEach((link) =>
    link.addEventListener("click", (event) => {
      // Preserve opening the original image in a new tab with Ctrl/Cmd/click.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      current = items.findIndex((item) => item.src === link.dataset.image);
      lastFocus = link;
      render();
      dialog.showModal();
      document.body.classList.add("modal-open");
    }),
  );
  $("#lightboxFechar").addEventListener("click", () => dialog.close());
  $("#lightboxAnterior").addEventListener("click", () => navigate(-1));
  $("#lightboxProximo").addEventListener("click", () => navigate(1));
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      const controls = $$("button:not([disabled]), a[href]", dialog).filter(
        (element) => element.getClientRects().length,
      );
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      navigate(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (event.target === dialog && outside) dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  });
}

function initCertificates() {
  const dialog = $("#certificateModal");
  const cards = $$("[data-certificate-card]");
  if (!dialog || !cards.length || typeof dialog.showModal !== "function") return;

  const picture = $("#certificateModalImage");
  const title = $("#certificateModalTitle");
  const loading = $("#certificateModalLoading");
  const error = $("#certificateModalError");
  const status = $("#certificateModalStatus");
  const linkedin = $("#certificateLinkedInButton");
  const close = $("#certificateModalClose");
  let lastFocus = null;

  function lockLinkedIn() {
    linkedin.setAttribute("aria-disabled", "true");
    linkedin.tabIndex = -1;
    linkedin.classList.add("is-disabled");
    status.textContent =
      "O LinkedIn será liberado depois que a imagem do certificado carregar.";
  }

  function unlockLinkedIn() {
    linkedin.setAttribute("aria-disabled", "false");
    linkedin.tabIndex = 0;
    linkedin.classList.remove("is-disabled");
    status.textContent =
      "Certificado carregado. Agora você pode abrir a credencial no LinkedIn.";
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      lastFocus = card;
      title.textContent = card.dataset.title || "Certificado";
      linkedin.href = card.dataset.linkedin || "#";
      lockLinkedIn();
      error.hidden = true;
      loading.hidden = false;
      picture.hidden = true;
      picture.alt = card.dataset.title
        ? `Certificado: ${card.dataset.title}`
        : "Certificado";
      picture.removeAttribute("src");

      dialog.showModal();
      document.body.classList.add("modal-open");
      picture.src = card.dataset.image;
    });
  });

  picture.addEventListener("load", () => {
    loading.hidden = true;
    error.hidden = true;
    picture.hidden = false;
    unlockLinkedIn();
  });

  picture.addEventListener("error", () => {
    loading.hidden = true;
    picture.hidden = true;
    error.hidden = false;
    lockLinkedIn();
    status.textContent =
      "A imagem não carregou, então o botão do LinkedIn continua bloqueado.";
  });

  linkedin.addEventListener("click", (event) => {
    if (linkedin.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
    }
  });

  close.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (event.target === dialog && outside) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const controls = $$(
      'button:not([disabled]), a[href]:not([aria-disabled="true"])',
      dialog,
    ).filter((element) => element.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    picture.removeAttribute("src");
    picture.hidden = true;
    loading.hidden = false;
    error.hidden = true;
    lockLinkedIn();
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  });
}

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4500);
}

function initCopy() {
  if (!$("#toast")) return;
  $$("[data-copy]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        showToast(`${button.dataset.copyLabel} copiado!`);
      } catch {
        showToast(`Copie manualmente: ${button.dataset.copy}`);
      }
    });
  });
}

function initContact() {
  const form = $("#contactForm");
  if (!form) return;
  const name = $("#contactName");
  const email = $("#contactEmail");
  const message = $("#contactMessage");
  const status = $("#formStatus");
  const draftLink = document.createElement("a");
  draftLink.id = "preparedEmail";
  draftLink.hidden = true;
  draftLink.textContent = "Abrir mensagem no aplicativo de e-mail";
  form.append(draftLink);
  form.hidden = false;
  [name, email, message].forEach((input) =>
    input.addEventListener("input", () => {
      input.setCustomValidity("");
      status.textContent = "";
    }),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    name.setCustomValidity(
      name.value.trim().length < 2 ? "Informe seu nome." : "",
    );
    message.setCustomValidity(
      message.value.trim().length < 10
        ? "Escreva uma mensagem com pelo menos 10 caracteres."
        : "",
    );
    if (!form.reportValidity()) return;
    const subject = `Contato pelo portfólio — ${name.value.trim()}`;
    const body = `Olá, Arthur!\n\n${message.value.trim()}\n\nNome: ${name.value.trim()}\nE-mail: ${email.value.trim()}`;
    draftLink.href = `mailto:arthurhpb7@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    draftLink.click();
    status.textContent =
      "Mensagem preparada. Revise e envie no seu aplicativo de e-mail. Se ele não abrir, use o endereço ao lado.";
  });
}

function initActiveNavigation() {
  if (!("IntersectionObserver" in window)) return;
  const links = $$("#navMenu a");
  const sections = links
    .filter((link) => link.getAttribute("href").startsWith("#"))
    .map((link) => $(link.getAttribute("href")))
    .filter(Boolean);
  if (!sections.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          if (link.hash === `#${entry.target.id}`)
            link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-15% 0px -65% 0px", threshold: 0 },
  );
  sections.forEach((section) => observer.observe(section));
}


/* ---------- Luz: o vidro clareia quando entra na tela ---------- */
function initLighting() {
  if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
  const panes = $$("[data-light]");
  if (!panes.length) return;
  document.documentElement.classList.add("js-lighting");
  const wall = $(".bays") || document.body;

  // Varre da esquerda para a direita, como luz atravessando a parede.
  function delayFor(pane, base = 0) {
    const box = wall.getBoundingClientRect();
    const rect = pane.getBoundingClientRect();
    const x = Math.max(0, (rect.left - box.left) / Math.max(1, box.width));
    const y = Math.max(0, Math.min(1, rect.top / window.innerHeight));
    return Math.round(base + x * 420 + y * 260);
  }
  function light(pane, delay) {
    pane.style.setProperty("--light-delay", `${delay}ms`);
    pane.classList.add("is-lit");
    setTimeout(() => pane.style.removeProperty("--light-delay"), delay + 1000);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        light(entry.target, delayFor(entry.target));
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
  );

  // Abertura: a primeira tela acende em sequência, um único momento.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      panes.forEach((pane) => {
        const rect = pane.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) light(pane, 120 + delayFor(pane));
        else observer.observe(pane);
      });
    }),
  );
}

/* ---------- Linguagens: acende os painéis que usam a linguagem escolhida ---------- */
function initLanguages() {
  const buttons = $$("[data-lang]");
  const items = $$("[data-langs]");
  if (!buttons.length || !items.length) return;
  const main = $(".bays");
  const projectsList = $("#langProjects");
  const coursesList = $("#langCourses");
  const projectsLabel = $("#langProjectsLabel");
  const coursesLabel = $("#langCoursesLabel");
  const hours = $("#langHours");
  const hoursLabel = $("#langHoursLabel");
  const clear = $("#langClear");
  const names = Object.fromEntries(buttons.map((b) => [b.dataset.lang, $(".display", b).textContent.trim()]));
  const langsOf = (item) => (item.dataset.langs || "").split(/\s+/).filter(Boolean);
  const hoursOf = (course) => parseInt($(".figure", course)?.textContent, 10) || 0;
  const isProject = (item) => item.classList.contains("project");
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const totalHours = items.filter((i) => !isProject(i)).reduce((sum, c) => sum + hoursOf(c), 0);
  let current = null;

  function countText(lang) {
    const matches = items.filter((i) => langsOf(i).includes(lang));
    const p = matches.filter(isProject).length;
    const c = matches.length - p;
    return [p && plural(p, "projeto", "projetos"), c && plural(c, "curso", "cursos")].filter(Boolean).join(" · ");
  }
  buttons.forEach((b) => {
    const count = $("[data-lang-count]", b);
    if (count) count.textContent = countText(b.dataset.lang);
  });
  $$("[data-lang-link]").forEach((link) => {
    const small = $("small", link);
    if (small) small.textContent = countText(link.dataset.langLink);
  });

  function fill(list, entries, empty) {
    list.replaceChildren();
    if (!entries.length) {
      const li = document.createElement("li");
      li.className = "muted";
      li.textContent = empty;
      list.append(li);
      return;
    }
    entries.forEach((node) => {
      const li = document.createElement("li");
      li.append(node);
      list.append(li);
    });
  }

  function setHours(value, label) {
    hours.replaceChildren(String(value));
    const unit = document.createElement("small");
    unit.textContent = " h";
    hours.append(unit);
    hoursLabel.textContent = label;
  }

  function select(lang) {
    current = lang;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    main.classList.toggle("has-lang", Boolean(lang));
    items.forEach((item) => {
      const match = Boolean(lang) && langsOf(item).includes(lang);
      item.classList.toggle("is-match", match);
      item.classList.toggle("is-dim", Boolean(lang) && !match);
    });
    clear.hidden = !lang;
    if (!lang) {
      projectsLabel.textContent = "Projetos";
      coursesLabel.textContent = "Cursos";
      fill(projectsList, [], "Escolha uma linguagem acima.");
      fill(coursesList, [], "As horas de estudo aparecem aqui.");
      setHours(totalHours, "de cursos no total");
      return;
    }
    const name = names[lang];
    const matches = items.filter((i) => i.classList.contains("is-match"));
    const projects = matches.filter(isProject);
    const courses = matches.filter((i) => !isProject(i));
    projectsLabel.textContent = `Projetos com ${name} (${projects.length})`;
    coursesLabel.textContent = `Cursos com ${name} (${courses.length})`;
    fill(
      projectsList,
      projects.map((p) => {
        const a = document.createElement("a");
        a.href = `#${p.id}`;
        a.textContent = $("h3", p).textContent.trim();
        return a;
      }),
      `Ainda sem projeto público em ${name}.`,
    );
    fill(
      coursesList,
      courses.map((c) => {
        const span = document.createElement("span");
        const h = hoursOf(c);
        span.textContent = `${$("h3", c).textContent.trim()}${h ? ` · ${h} h` : ""}`;
        return span;
      }),
      `Nenhum curso específico de ${name}.`,
    );
    setHours(
      courses.reduce((total, c) => total + hoursOf(c), 0),
      `de cursos com ${name}`,
    );
  }

  buttons.forEach((b) =>
    b.addEventListener("click", () => select(current === b.dataset.lang ? null : b.dataset.lang)),
  );
  $$("[data-lang-link]").forEach((link) => link.addEventListener("click", () => select(link.dataset.langLink)));
  clear.addEventListener("click", () => {
    select(null);
    buttons[0].focus();
  });
  select(null);
}

initMenu();
initGallery();
initCertificates();
initCopy();
initContact();
initActiveNavigation();
initLanguages();
initLighting();
const currentYear = $("#anoAtual");
if (currentYear) currentYear.textContent = new Date().getFullYear();

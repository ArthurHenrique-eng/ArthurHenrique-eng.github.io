/* Arthur Henrique — comportamento do portfólio em grafo de commits.
   Tudo funciona sem JavaScript; aqui entram o filtro por linguagem,
   a linha main que acompanha a rolagem, as entradas e os diálogos. */
"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initMenu() {
  const toggle = $("#navToggle");
  const menu = $("#navMenu");
  if (!toggle || !menu) return;
  const mobile = window.matchMedia("(max-width: 860px)");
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
          preview: $("img", link).src,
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
    // A miniatura aparece no lugar enquanto a imagem grande carrega.
    picture.style.background = `center / contain no-repeat url("${item.preview}")`;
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
    // A barra de checkout é fixa e estaria sempre "na tela"; não conta como seção.
    .filter((section) => section && !section.classList.contains("checkout"));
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


/* ---------- Movimento: abertura, entradas e a linha main ---------- */
function initMotion() {
  if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-motion");

  // Linhas entram com um leve fade; o que já está na tela aparece de imediato.
  const items = $$(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
  );
  items.forEach((item) => {
    if (item.getBoundingClientRect().top < window.innerHeight * 0.92) item.classList.add("is-in");
    else observer.observe(item);
  });

  // A main se preenche até o meio da tela; os nós das seções acendem ao serem alcançados.
  const trunk = $(".trunk");
  const fill = $(".trunk__fill");
  const nodes = $$(".sec__head .node");
  if (!trunk || !fill) return;
  let ticking = false;
  function update() {
    const box = trunk.getBoundingClientRect();
    const reach = window.innerHeight * 0.55 - box.top;
    const progress = Math.min(1, Math.max(0, reach / box.height));
    fill.style.setProperty("--progress", progress.toFixed(4));
    nodes.forEach((node) => {
      node.classList.toggle("is-reached", node.getBoundingClientRect().top < window.innerHeight * 0.55);
    });
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  window.addEventListener("resize", update);
  update();
}

/* ---------- git checkout: filtra projetos e cursos por linguagem ---------- */
function initCheckout() {
  const buttons = $$("[data-lang]");
  const items = $$("[data-langs]");
  if (!buttons.length || !items.length) return;
  const wrap = $(".checkout-wrap");
  const result = $("#checkoutResult");
  const clear = $("#checkoutClear");
  const names = Object.fromEntries(buttons.map((b) => [b.dataset.lang, b.textContent.trim()]));
  const langsOf = (item) => (item.dataset.langs || "").split(/\s+/).filter(Boolean);
  const isCourse = (item) => item.classList.contains("course");
  const hoursOf = (item) => parseInt(item.dataset.hours, 10) || 0;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const totals = () => {
    const courses = items.filter(isCourse);
    return [
      "Todas as linguagens",
      plural(items.length - courses.length, "projeto", "projetos"),
      plural(courses.length, "curso", "cursos"),
      `${courses.reduce((s, c) => s + hoursOf(c), 0)} h`,
    ];
  };
  // Cada trecho fica inteiro; a linha só quebra antes de um separador.
  function showResult(parts) {
    result.replaceChildren();
    parts.forEach((part, index) => {
      const span = document.createElement("span");
      span.textContent = index ? `· ${part}` : part;
      if (index) result.append(" ");
      result.append(span);
    });
  }
  let current = null;

  function select(lang) {
    current = lang;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    wrap.classList.toggle("has-lang", Boolean(lang));
    clear.hidden = !lang;
    let projects = 0;
    let courses = 0;
    let hours = 0;
    items.forEach((item) => {
      const match = Boolean(lang) && langsOf(item).includes(lang);
      item.classList.toggle("is-match", match);
      item.classList.toggle("is-dim", Boolean(lang) && !match);
      $$(".lane", item).forEach((lane) => lane.classList.toggle("is-picked", Boolean(lang) && lane.classList.contains(`lane--${lang}`)));
      if (!match) return;
      if (isCourse(item)) {
        courses += 1;
        hours += hoursOf(item);
      } else projects += 1;
    });
    showResult(
      lang
        ? [names[lang], plural(projects, "projeto", "projetos"), plural(courses, "curso", "cursos"), `${hours} h`]
        : totals(),
    );
  }

  buttons.forEach((b) => b.addEventListener("click", () => select(current === b.dataset.lang ? null : b.dataset.lang)));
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
initCheckout();
initMotion();
const currentYear = $("#anoAtual");
if (currentYear) currentYear.textContent = new Date().getFullYear();

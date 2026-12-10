"use strict";

/* ---------- Mobile drawer ---------- */
(function () {
  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("mobileMenu");
  if (!btn || !menu) return;
  function close() {
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Abrir menu");
    btn.innerHTML = '<i class="ti ti-menu-2" aria-hidden="true"></i>';
  }
  btn.addEventListener("click", function () {
    var open = menu.hidden;
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    btn.innerHTML = open
      ? '<i class="ti ti-x" aria-hidden="true"></i>'
      : '<i class="ti ti-menu-2" aria-hidden="true"></i>';
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) close();
  });
})();

/* ---------- FAQ accordion (one open at a time) ---------- */
(function () {
  var items = document.querySelectorAll(".faq-item");
  items.forEach(function (item) {
    var btn = item.querySelector(".faq-q");
    var panel = item.querySelector(".faq-a");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var willOpen = btn.getAttribute("aria-expanded") !== "true";
      items.forEach(function (other) {
        var ob = other.querySelector(".faq-q");
        var op = other.querySelector(".faq-a");
        if (ob && op) {
          ob.setAttribute("aria-expanded", "false");
          op.hidden = true;
        }
      });
      if (willOpen) {
        btn.setAttribute("aria-expanded", "true");
        panel.hidden = false;
      }
    });
  });
})();

/* ---------- Rotating hero word (fallback if kit absent) ---------- */
(function () {
  var el = document.querySelector('[data-rb="rotating-text"]');
  if (!el) return;
  var words = (el.getAttribute("data-rb-words") || "").split("|").filter(Boolean);
  if (words.length < 2) return;
  // If reactbits-kit already enhances it, it will own the interval; only
  // fall back when the element still shows plain text after load.
  window.addEventListener("load", function () {
    setTimeout(function () {
      if (el.dataset.rbRotDone === "1") return;
      var i = 0;
      el.textContent = words[0];
      setInterval(function () {
        i = (i + 1) % words.length;
        el.style.opacity = "0";
        setTimeout(function () {
          el.textContent = words[i];
          el.style.opacity = "1";
        }, 220);
      }, 3400);
    }, 600);
  });
})();

/* Count-up metrics and review card-swap are driven by reactbits-kit.js
   ([data-rb~="count-up"] / [data-rb~="card-swap"]) to avoid double timers. */

/* ---------- Smile & Treatment Concierge widget ---------- */
(function () {
  var WHATS = "5511940345887";
  var DATA = {
    implantes: {
      title: "Implantes Dentários",
      service: "implantes dentários",
      comfort: "Procedimento planejado e acompanhado em cada etapa, com orientação clara de preparo e recuperação.",
      duration: "Definida na avaliação conforme osso, exames e complexidade do seu caso.",
      outcome: "Dente fixo que devolve função e estética ao sorriso, com prótese sob medida."
    },
    lentes: {
      title: "Lentes de Contato Royal Smile",
      service: "lentes de contato Royal Smile",
      comfort: "Planejamento visual antes de começar — você vê o desenho pensado para a sua face.",
      duration: "Etapas definidas na avaliação, com prova e ajustes antes da finalização.",
      outcome: "Sorriso natural e proporcional ao rosto, com o método Royal Smile."
    },
    protocolo: {
      title: "Protocolo de Implantes",
      service: "protocolo de implantes (prótese fixa)",
      comfort: "Reabilitação completa com acompanhamento próximo em todas as fases.",
      duration: "Calculada caso a caso: número de implantes, cicatrização e instalação da prótese.",
      outcome: "Arcada fixa que recupera mastigação, fala e confiança para sorrir."
    },
    reabilitacao: {
      title: "Reabilitação Oral",
      service: "reabilitação oral completa",
      comfort: "Um único plano coordenado para implantes, estética, gengiva e função.",
      duration: "Montado por etapas na avaliação, com previsibilidade de prazos.",
      outcome: "Sorriso reconstruído com estética, função e saúde pensados juntos."
    },
    invisalign: {
      title: "Invisalign",
      service: "Invisalign (alinhadores invisíveis)",
      comfort: "Alinhadores transparentes e removíveis, sem fios nem bráquetes.",
      duration: "Previsão digital mostrada já no planejamento do seu caso.",
      outcome: "Dentes alinhados com discrição, sem interromper o seu dia a dia."
    },
    harmonizacao: {
      title: "Harmonização Orofacial",
      service: "harmonização orofacial",
      comfort: "Análise facial completa antes de qualquer procedimento.",
      duration: "Definida conforme o plano facial elaborado junto ao seu sorriso.",
      outcome: "Face e sorriso em equilíbrio, com resultado proporcional e natural."
    },
    bruxismo: {
      title: "Bruxismo",
      service: "tratamento de bruxismo",
      comfort: "Diagnóstico da causa e plano de proteção para dentes e mandíbula.",
      duration: "Acompanhamento programado conforme a evolução do quadro.",
      outcome: "Dentes protegidos, menos tensão e sono mais tranquilo."
    },
    avaliacao: {
      title: "Avaliação odontológica completa",
      service: "uma avaliação completa para entender meu caso",
      comfort: "Primeira consulta sem pressa, com explicação clara de todas as opções.",
      duration: "O plano, com etapas e prazos, é apresentado após o exame inicial.",
      outcome: "Você decide com informação, a partir de um plano sob medida."
    }
  };

  var state = { goal: "implantes", timing: "esta semana", neighborhood: "" };
  var nameInput = document.getElementById("visitorName");
  var titleEl = document.getElementById("summaryTitle");
  var comfortEl = document.getElementById("summaryComfort");
  var durationEl = document.getElementById("summaryDuration");
  var outcomeEl = document.getElementById("summaryOutcome");
  var noteEl = document.getElementById("summaryNote");
  var cta = document.getElementById("whatsCta");
  if (!cta || !titleEl) return;

  function cleanName(raw) {
    return (raw || "").trim().replace(/\s+/g, " ").slice(0, 40);
  }

  function buildMessage() {
    var d = DATA[state.goal] || DATA.avaliacao;
    var name = nameInput ? cleanName(nameInput.value) : "";
    var intro = name
      ? "Olá! Meu nome é " + name + ", vim pelo site da Clínica Royal Odontologia - Dentista no Paraíso."
      : "Olá! Vim pelo site da Clínica Royal Odontologia - Dentista no Paraíso.";
    var where = state.neighborhood ? " Moro na região de " + state.neighborhood + "." : "";
    var when = state.timing === "esta semana"
      ? " Gostaria de avaliar esta semana, se possível."
      : state.timing === "com calma, planejando"
        ? " Quero planejar com calma, no melhor horário para mim."
        : " Antes de decidir, quero entender valores e condições.";
    return intro + " Tenho interesse em " + d.service + "." + where + when + " Podemos conversar?";
  }

  function render() {
    var d = DATA[state.goal] || DATA.avaliacao;
    titleEl.textContent = d.title;
    if (comfortEl) comfortEl.textContent = d.comfort;
    if (durationEl) durationEl.textContent = d.duration;
    if (outcomeEl) outcomeEl.textContent = d.outcome;
    if (noteEl) {
      noteEl.textContent = "Sua mensagem será enviada para o WhatsApp (11) 94034-5887 da Clínica Royal, no Paraíso.";
    }
    var msg = buildMessage();
    cta.href = "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(msg);
  }

  function bindGroup(id, key) {
    var group = document.getElementById(id);
    if (!group) return;
    group.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-goal], button[data-timing], button[data-neighborhood]");
      if (!btn) return;
      var attr = btn.hasAttribute("data-goal") ? "data-goal"
        : btn.hasAttribute("data-timing") ? "data-timing" : "data-neighborhood";
      group.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", "false");
      });
      btn.setAttribute("aria-pressed", "true");
      state[key] = btn.getAttribute(attr) || "";
      render();
    });
  }

  bindGroup("goalGroup", "goal");
  bindGroup("timingGroup", "timing");
  bindGroup("neighborhoodGroup", "neighborhood");

  if (nameInput) {
    nameInput.addEventListener("input", render);
  }

  /* Service cards preselect the matching goal */
  document.querySelectorAll("[data-service-link]").forEach(function (link) {
    link.addEventListener("click", function () {
      var label = (link.getAttribute("data-service-link") || "").toLowerCase();
      var map = {
        "implantes dentários": "implantes",
        "lentes de contato royal smile": "lentes",
        "protocolo de implantes": "protocolo",
        "reabilitação oral": "reabilitacao",
        "invisalign": "invisalign",
        "harmonização orofacial": "harmonizacao"
      };
      var goal = map[label];
      if (!goal) return;
      state.goal = goal;
      var group = document.getElementById("goalGroup");
      if (group) {
        group.querySelectorAll("button").forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-goal") === goal ? "true" : "false");
        });
      }
      render();
    });
  });

  render();
})();

/* ---------- Footer year ---------- */
(function () {
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "5531971262794";
  const DEFAULT_MESSAGE = "Olá! Vim pelo site da Rafaele Romagnoli Advogados e gostaria de conversar sobre uma questão jurídica. Podemos falar?";

  function whatsappUrl(message) {
    const digits = WHATSAPP_NUMBER.replace(/\D/g, "");
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }

  function initWhatsAppLinks() {
    document.querySelectorAll(".js-whatsapp").forEach((link) => {
      const service = link.dataset.service;
      const message = service
        ? `Olá! Vim pelo site da Rafaele Romagnoli Advogados e tenho interesse em orientação sobre ${service}. Podemos conversar?`
        : DEFAULT_MESSAGE;
      link.href = whatsappUrl(message);
    });
  }

  function initReveals() {
    const elements = document.querySelectorAll("[data-reveal]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });

    elements.forEach((element) => observer.observe(element));
  }

  function initMobileMenu() {
    const toggle = document.querySelector(".menu-toggle");
    const menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    const icon = toggle.querySelector("i");

    function closeMenu(returnFocus) {
      const wasOpen = menu.classList.contains("is-open");
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      document.body.classList.remove("menu-open");
      if (icon) icon.className = "ti ti-menu-2";
      if (wasOpen && returnFocus) toggle.focus({ preventScroll: true });
    }

    toggle.addEventListener("click", () => {
      const willOpen = !menu.classList.contains("is-open");
      if (!willOpen) {
        closeMenu(false);
        return;
      }
      menu.classList.add("is-open");
      menu.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
      document.body.classList.add("menu-open");
      if (icon) icon.className = "ti ti-x";
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu(true);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) closeMenu(false);
    }, { passive: true });
  }

  function initFaq() {
    const items = Array.from(document.querySelectorAll(".faq-item"));

    function setItem(item, open) {
      const button = item.querySelector(".faq-question");
      const panel = item.querySelector(".faq-panel");
      item.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
      panel.setAttribute("aria-hidden", String(!open));
    }

    items.forEach((item) => {
      const button = item.querySelector(".faq-question");
      button.addEventListener("click", () => {
        const shouldOpen = !item.classList.contains("is-open");
        items.forEach((other) => setItem(other, false));
        if (shouldOpen) setItem(item, true);
      });
    });
  }

  const TRIAGE_AREAS = {
    civil: {
      title: "Direito Civil",
      message: "Tenho interesse em orientação sobre Direito Civil.",
      documents: [
        "Documento de identidade e CPF",
        "Contrato, cobrança ou correspondência relacionada",
        "Comprovantes de pagamento e registros do ocorrido",
        "Notificações, decisões ou documentos com prazo, se houver"
      ]
    },
    familia: {
      title: "Família e Sucessões",
      message: "Tenho interesse em orientação sobre Família e Sucessões.",
      documents: [
        "Documento de identidade e CPF",
        "Certidões de casamento, nascimento ou óbito, conforme o caso",
        "Documentos de bens, rendimentos e despesas",
        "Acordos, decisões ou prazos já existentes"
      ]
    },
    consumidor: {
      title: "Direito do Consumidor",
      message: "Tenho interesse em orientação sobre Direito do Consumidor.",
      documents: [
        "Nota fiscal, contrato ou comprovante da contratação",
        "Protocolos, e-mails e registros de atendimento com data",
        "Cobrança, negativação ou orçamento, quando houver",
        "Documento de identidade e CPF"
      ]
    },
    imobiliario: {
      title: "Direito Imobiliário",
      message: "Tenho interesse em orientação sobre Direito Imobiliário.",
      documents: [
        "Matrícula atualizada do imóvel, se disponível",
        "Contrato de compra, venda ou locação",
        "IPTU, contas e comprovantes relacionados",
        "Notificações, laudos ou correspondências"
      ]
    },
    trabalho: {
      title: "Direito do Trabalho",
      message: "Tenho interesse em orientação sobre Direito do Trabalho.",
      documents: [
        "Carteira de trabalho ou contrato de trabalho",
        "Holerites e comprovantes de pagamento",
        "Registros de jornada e comunicações profissionais",
        "Termo de rescisão e guias, se houver"
      ]
    },
    previdenciario: {
      title: "Direito Previdenciário",
      message: "Tenho interesse em orientação sobre Direito Previdenciário.",
      documents: [
        "Documento de identidade, CPF e número do benefício, se houver",
        "Cartas de concessão, indeferimento ou revisão do INSS",
        "Histórico contributivo ou documentos de trabalho disponíveis",
        "Laudos e documentos médicos, quando aplicável"
      ]
    },
    outro: {
      title: "Orientação jurídica inicial",
      message: "Preciso de orientação sobre uma questão jurídica que ainda preciso enquadrar.",
      documents: [
        "Documento de identidade",
        "Documentos e mensagens diretamente ligados à situação",
        "Prazos, notificações ou decisões recebidas",
        "Uma linha do tempo simples dos fatos e das datas principais"
      ]
    }
  };

  const URGENCY = {
    prazo: {
      label: "Prazo ou audiência próxima",
      message: "Tenho um prazo ou uma audiência próxima e gostaria de entender os próximos passos."
    },
    breve: {
      label: "Providência em breve",
      message: "Preciso tomar providências em breve e gostaria de conversar sobre o caso."
    },
    preventivo: {
      label: "Orientação preventiva",
      message: "Busco uma orientação preventiva antes de tomar uma decisão."
    }
  };

  function initTriage() {
    const form = document.getElementById("triage-form");
    if (!form) return;

    const steps = Array.from(form.querySelectorAll(".triage-step"));
    const progressSteps = Array.from(document.querySelectorAll(".progress-step"));
    const areaError = document.getElementById("area-error");
    const urgencyError = document.getElementById("urgency-error");
    const documentList = document.getElementById("document-list");
    const resultTitle = document.getElementById("result-title");
    const resultUrgency = document.getElementById("result-urgency");
    const triageWhatsApp = document.getElementById("triage-whatsapp");

    let state = { area: null, urgency: null, name: "", location: "" };

    function showStep(number, moveFocus) {
      steps.forEach((step) => {
        const active = Number(step.dataset.step) === number;
        step.classList.toggle("is-active", active);
        step.setAttribute("aria-hidden", String(!active));
      });

      progressSteps.forEach((step, index) => {
        const stepNumber = index + 1;
        step.classList.toggle("is-active", stepNumber === number);
        step.classList.toggle("is-complete", stepNumber < number);
      });

      if (!moveFocus) return;
      const activeStep = form.querySelector(`[data-step="${number}"]`);
      const focusTarget = number === 3
        ? document.getElementById("result-title")
        : activeStep.querySelector("legend");

      if (focusTarget) {
        focusTarget.setAttribute("tabindex", "-1");
        focusTarget.focus({ preventScroll: true });
      }
    }

    function clean(value, maxLength) {
      return String(value || "").trim().replace(/\s+/g, " ").slice(0, maxLength);
    }

    function buildResult() {
      const area = TRIAGE_AREAS[state.area];
      const urgency = URGENCY[state.urgency];
      if (!area || !urgency) return;

      resultTitle.textContent = area.title;
      resultUrgency.innerHTML = "";
      const urgencyIcon = document.createElement("i");
      urgencyIcon.className = "ti ti-clock";
      urgencyIcon.setAttribute("aria-hidden", "true");
      resultUrgency.append(urgencyIcon, document.createTextNode(urgency.label));

      const documents = [...area.documents];
      if (state.urgency === "prazo") {
        documents.unshift("Documento com a data do prazo ou da audiência, incluindo a notificação recebida");
      } else if (state.urgency === "breve") {
        documents.push("Uma linha do tempo breve dos fatos, com as datas principais");
      }

      documentList.replaceChildren();
      documents.forEach((documentName) => {
        const item = document.createElement("li");
        const icon = document.createElement("i");
        const text = document.createElement("span");
        icon.className = "ti ti-check";
        icon.setAttribute("aria-hidden", "true");
        text.textContent = documentName;
        item.append(icon, text);
        documentList.appendChild(item);
      });

      const opening = state.name
        ? `Olá! Meu nome é ${state.name}, vim pelo site da Rafaele Romagnoli Advogados.`
        : "Olá! Vim pelo site da Rafaele Romagnoli Advogados.";
      const location = state.location ? ` Estou em ${state.location}.` : "";
      const message = `${opening}${location} ${area.message} ${urgency.message} Podemos conversar sobre os documentos e os próximos passos?`;
      triageWhatsApp.href = whatsappUrl(message);
    }

    form.querySelector("[data-next]").addEventListener("click", () => {
      const selected = form.querySelector('input[name="area"]:checked');
      if (!selected) {
        areaError.hidden = false;
        form.querySelector(".area-options").scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      state.area = selected.value;
      areaError.hidden = true;
      showStep(2, true);
    });

    form.querySelector("[data-back]").addEventListener("click", () => showStep(1, true));

    form.querySelector("[data-finish]").addEventListener("click", () => {
      const selected = form.querySelector('input[name="urgencia"]:checked');
      if (!selected) {
        urgencyError.hidden = false;
        return;
      }
      state.urgency = selected.value;
      state.name = clean(form.elements.nome.value, 60);
      state.location = clean(form.elements.localidade.value, 70);
      urgencyError.hidden = true;
      buildResult();
      showStep(3, true);
    });

    form.querySelector("[data-restart]").addEventListener("click", () => {
      form.reset();
      state = { area: null, urgency: null, name: "", location: "" };
      areaError.hidden = true;
      urgencyError.hidden = true;
      showStep(1, true);
    });

    form.querySelectorAll('input[name="area"]').forEach((input) => {
      input.addEventListener("change", () => {
        state.area = input.value;
        areaError.hidden = true;
      });
    });

    form.querySelectorAll('input[name="urgencia"]').forEach((input) => {
      input.addEventListener("change", () => {
        state.urgency = input.value;
        urgencyError.hidden = true;
      });
    });

    form.addEventListener("submit", (event) => event.preventDefault());
  }

  function initReviewDeckAccessibility() {
    const deck = document.querySelector(".review-deck");
    if (!deck) return;

    const cards = Array.from(deck.querySelectorAll(".rb-swap-card"));
    const sync = () => {
      cards.forEach((card) => {
        card.setAttribute("aria-hidden", String(card.dataset.pos !== "0"));
      });
    };

    sync();
    if ("MutationObserver" in window) {
      const observer = new MutationObserver(sync);
      observer.observe(deck, { attributes: true, attributeFilter: ["data-pos"], subtree: true });
    }

    deck.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        deck.click();
      }
    });

    deck.addEventListener("focus", () => deck.dispatchEvent(new Event("pointerenter")));
    deck.addEventListener("blur", () => deck.dispatchEvent(new Event("pointerleave")));
  }

  function init() {
    initWhatsAppLinks();
    initReveals();
    initMobileMenu();
    initFaq();
    initTriage();
    initReviewDeckAccessibility();
    const year = document.getElementById("current-year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
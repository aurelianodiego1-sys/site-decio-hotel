(() => {
  "use strict";
  const WA_NUMBER = "5518997232962";
  const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

  // Links de WhatsApp com mensagem pré-preenchida
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waLink(a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  });

  // Topo sólido ao rolar
  const topbar = document.querySelector(".topbar");
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("menu");
  const onScroll = () => topbar.classList.toggle("is-solid", window.scrollY > 40 || menu.classList.contains("is-open"));
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Menu mobile
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Fechar menu" : "Abrir menu";
    menu.classList.toggle("is-open", open);
    onScroll();
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
  });

  // Carrossel
  const track = document.getElementById("track");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll(".gallery__ctrl [data-dir]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const step = Math.max(track.clientWidth * 0.7, 280);
      track.scrollBy({ left: step * Number(btn.dataset.dir), behavior: reduce.matches ? "auto" : "smooth" });
    });
  });

  // Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-cap");
  const shots = [...document.querySelectorAll(".shot")];
  let current = 0;
  let opener = null;
  const show = (i) => {
    current = (i + shots.length) % shots.length;
    const img = shots[current].querySelector("img");
    lbImg.src = shots[current].dataset.full;
    lbImg.alt = img.alt;
    lbCap.textContent = `${img.alt} (${current + 1} de ${shots.length})`;
  };
  shots.forEach((s, i) => s.addEventListener("click", () => {
    opener = s;
    show(i);
    if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
  }));
  const closeLb = () => {
    if (typeof lb.close === "function") lb.close();
    else { lb.removeAttribute("open"); if (opener) opener.focus(); }
  };
  lb.querySelectorAll("[data-lb]").forEach((b) => b.addEventListener("click", () => show(current + Number(b.dataset.lb))));
  lb.querySelector(".lightbox__close").addEventListener("click", closeLb);
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "Escape" && typeof lb.close !== "function") closeLb();
  });
  lb.addEventListener("close", () => { if (opener) opener.focus(); });

  // Formulário corporativo -> WhatsApp
  const form = document.getElementById("biz-form");
  const err = document.getElementById("f-error");
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  const fmt = (d) => (ISO.test(d) ? d.split("-").reverse().join("/") : d.trim());
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const required = [f.empresa, f.nome, f.pessoas];
    [...required, f.entrada, f.saida].forEach((el) => el.removeAttribute("aria-invalid"));
    const missing = required.filter((el) => !el.value.trim() || (el.type === "number" && Number(el.value) < 1));
    if (ISO.test(f.entrada.value) && ISO.test(f.saida.value) && f.saida.value <= f.entrada.value) missing.push(f.saida);
    if (missing.length) {
      missing.forEach((el) => el.setAttribute("aria-invalid", "true"));
      err.textContent = missing.includes(f.saida) && missing.length === 1
        ? "A data de saída precisa ser depois da entrada."
        : "Preencha empresa, seu nome e o número de pessoas para enviar.";
      err.hidden = false;
      missing[0].focus();
      return;
    }
    err.hidden = true;
    const lines = [
      "Olá! Gostaria de uma proposta de tarifa corporativa no Decio Hotel Presidente Venceslau.",
      `Empresa: ${f.empresa.value.trim()}`,
      `Contato: ${f.nome.value.trim()}`,
      `Segmento: ${f.segmento.value}`,
      `Pessoas: ${f.pessoas.value}`,
    ];
    if (f.entrada.value || f.saida.value) lines.push(`Período: ${fmt(f.entrada.value) || "a definir"} a ${fmt(f.saida.value) || "a definir"}`);
    if (f.obs.value.trim()) lines.push(`Observações: ${f.obs.value.trim()}`);
    const url = waLink(lines.join("\n"));
    const win = window.open(url, "_blank");
    if (win) win.opener = null; else window.location.href = url; // pop-up bloqueado: abre na mesma aba
  });
})();

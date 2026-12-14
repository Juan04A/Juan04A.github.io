/* Visor de capturas: abre la imagen grande de un proyecto con flechas para pasar al siguiente. */
{
  const D = window.PORTAFOLIO.proyectos;
  const FLECHA = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const css = document.createElement("style");
  css.textContent = `
  .visor{border:0;padding:0;width:min(1180px,calc(100vw - 24px));max-height:calc(100vh - 24px);background:#141114;color:#fff;border-radius:10px;overflow:auto}
  .visor{opacity:1;transform:none;transition:opacity 150ms ease,transform 150ms ease,overlay 150ms allow-discrete,display 150ms allow-discrete}
  .visor:not([open]){opacity:0;transform:scale(0.98)}
  .visor[open]{transition-duration:260ms;transition-timing-function:cubic-bezier(0.23,1,0.32,1)}
  @starting-style{.visor[open]{opacity:0;transform:scale(0.96)}}
  .visor::backdrop{background:rgba(15,8,12,.82);transition:opacity 200ms ease,overlay 200ms allow-discrete,display 200ms allow-discrete}
  @starting-style{.visor[open]::backdrop{opacity:0}}
  @media (prefers-reduced-motion:reduce){.visor,.visor:not([open]){transform:none}@starting-style{.visor[open]{transform:none}}}
  .visor .v-img{background:#000;display:flex;align-items:center;justify-content:center;height:min(62vh,600px);position:relative;overflow:hidden}
  .visor .v-img img{max-width:100%;max-height:min(62vh,600px);width:auto;height:auto;object-fit:contain;display:block}
  .visor .v-pie{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 20px;padding:16px 20px 18px;align-items:start}
  .visor h2{margin:0 0 6px;font:700 clamp(20px,2.2vw,26px)/1.15 var(--display,system-ui),system-ui,sans-serif;letter-spacing:-.012em;text-wrap:balance}
  .visor p{margin:0;color:rgba(255,255,255,.8);font-size:15.5px;line-height:1.55;max-width:68ch;text-wrap:pretty}
  .visor .v-acc{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
  .visor button,.visor a.v-repo{font:650 15px/1.2 var(--texto,system-ui),system-ui,sans-serif;display:inline-flex;align-items:center;border-radius:6px;padding:10px 14px;cursor:pointer;text-decoration:none;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;min-height:44px}
  .visor a.v-repo{background:var(--visor-acento,#781C35);border-color:transparent}
  .visor .v-flecha{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.35);padding:0;display:grid;place-items:center;transition:transform 160ms cubic-bezier(0.23,1,0.32,1)}
  .visor .v-flecha:active{transform:translateY(-50%) scale(0.94)}
  .visor button:not(.v-flecha):active,.visor a.v-repo:active{transform:scale(0.97)}
  .visor button,.visor a.v-repo{transition:transform 160ms cubic-bezier(0.23,1,0.32,1)}
  .visor .v-prev{left:12px}.visor .v-next{right:12px}
  .visor :focus-visible{outline:3px solid #fff;outline-offset:2px}
  .visor .v-cont{position:absolute;left:14px;top:12px;font:600 13px var(--texto,system-ui),system-ui,sans-serif;font-variant-numeric:tabular-nums;background:rgba(0,0,0,.55);padding:4px 9px;border-radius:999px}
  @media (max-width:640px){.visor .v-pie{grid-template-columns:1fr}.visor .v-acc{justify-content:flex-start}.visor .v-img{height:46vh}.visor .v-img img{max-height:46vh}}`;
  document.head.appendChild(css);
  const dlg = document.createElement("dialog");
  dlg.className = "visor";
  dlg.setAttribute("aria-label", "Captura del proyecto");
  document.body.appendChild(dlg);
  let lista = [], i = 0;
  function pintar() {
    const p = D.find(x => x.id === lista[i]);
    dlg.innerHTML = `
      <div class="v-img"><img src="assets/img/full/${p.id}.jpg" alt="Captura de ${esc(p.title)}">
        <span class="v-cont">${i + 1} de ${lista.length}</span>
        ${lista.length > 1 ? `<button class="v-flecha v-prev" aria-label="Proyecto anterior">${FLECHA("M15 6l-6 6 6 6")}</button><button class="v-flecha v-next" aria-label="Proyecto siguiente">${FLECHA("M9 6l6 6-6 6")}</button>` : ""}</div>
      <div class="v-pie"><div><h2>${esc(p.title)}</h2><p>${esc(p.materia)} (${esc(p.periodo)})${p.team ? ". " + esc(p.team) : ""}. ${esc(p.desc)}</p></div>
        <div class="v-acc"><a class="v-repo" href="https://github.com/${p.repo}" target="_blank" rel="noopener">Ver repositorio</a><button class="v-cerrar">Cerrar</button></div></div>`;
  }
  const mover = d => { i = (i + d + lista.length) % lista.length; pintar(); };
  dlg.addEventListener("click", e => {
    if (e.target === dlg || e.target.closest(".v-cerrar")) dlg.close();
    else if (e.target.closest(".v-prev")) mover(-1);
    else if (e.target.closest(".v-next")) mover(1);
  });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") mover(-1);
    if (e.key === "ArrowRight") mover(1);
  });
  // Se abre después de terminar el clic y no acepta clics durante un instante,
  // para que el mismo toque no active "Ver repositorio" por accidente.
  window.Visor = { abrir(ids, id) {
    lista = ids; i = Math.max(0, ids.indexOf(id));
    setTimeout(() => {
      pintar(); dlg.style.pointerEvents = "none"; dlg.showModal();
      dlg.querySelector(".v-cerrar").focus();
      setTimeout(() => { dlg.style.pointerEvents = ""; }, 350);
    }, 0);
  } };
}

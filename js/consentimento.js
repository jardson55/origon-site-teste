// Consentimento de cookies (LGPD) e Google Analytics 4 da ORIGON.
// Regras: o Google Analytics NAO e carregado antes do aceite. "Rejeitar" e "Aceitar" tem o mesmo destaque.
(function () {
  var GA_ID = "G-04KK8X7D5Z";
  var KEY = "origon_consent";
  var VERSAO = 1;
  var VALIDADE_DIAS = 365;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: "denied", wait_for_update: 500
  });

  var gaCarregado = false;

  function ler() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!c || c.v !== VERSAO) return null;
      if (Date.now() - c.t > VALIDADE_DIAS * 86400000) return null;
      return c;
    } catch (e) { return null; }
  }
  function gravar(estat) {
    var c = { v: VERSAO, t: Date.now(), estatisticas: !!estat };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }

  function apagarCookiesGA() {
    var nomes = document.cookie.split(";").map(function (s) { return s.split("=")[0].trim(); })
      .filter(function (n) { return n === "_ga" || n.indexOf("_ga_") === 0 || n === "_gid"; });
    var host = location.hostname.split(".");
    var dominios = ["", location.hostname];
    for (var i = 1; i < host.length - 1; i++) dominios.push("." + host.slice(i).join("."));
    nomes.forEach(function (n) {
      dominios.forEach(function (d) {
        document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  // Em testes locais e no link de teste do GitHub Pages o banner funciona, mas o Analytics não carrega (não polui as estatísticas do site real).
  var AMBIENTE_DE_TESTE = /^(localhost|127\.0\.0\.1)$|\.github\.io$/.test(location.hostname);

  function carregarGA() {
    if (AMBIENTE_DE_TESTE) return;
    if (gaCarregado) { window["ga-disable-" + GA_ID] = false; return; }
    gaCarregado = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
  }

  function aplicar(c) {
    if (c && c.estatisticas) {
      gtag("consent", "update", { analytics_storage: "granted" });
      carregarGA();
    } else {
      gtag("consent", "update", { analytics_storage: "denied" });
      window["ga-disable-" + GA_ID] = true;
      apagarCookiesGA();
    }
  }

  // ---------- interface ----------
  var caixa = null;
  function fechar() {
    if (caixa) { caixa.remove(); caixa = null; }
  }
  function escolher(estat) {
    var c = gravar(estat);
    aplicar(c);
    fechar();
  }
  function abrir(modoPersonalizar) {
    fechar();
    var atual = ler();
    caixa = document.createElement("div");
    caixa.className = "ck-banner";
    caixa.setAttribute("role", "dialog");
    caixa.setAttribute("aria-modal", "false");
    caixa.setAttribute("aria-labelledby", "ck-titulo");
    caixa.innerHTML =
      '<div class="ck-corpo">' +
      '<h2 id="ck-titulo">Sua privacidade</h2>' +
      '<p>Usamos um armazenamento essencial para lembrar sua escolha e, <strong>se você permitir</strong>, o Google Analytics para medir o uso do site e melhorá-lo. Não usamos cookies de publicidade. ' +
      'Veja a <a href="politica-de-cookies.html">Política de cookies</a> e a <a href="politica-de-privacidade.html">Política de privacidade</a>.</p>' +
      '<div class="ck-opcoes" ' + (modoPersonalizar ? "" : "hidden") + '>' +
      '<label class="ck-op"><input type="checkbox" checked disabled> <span><strong>Necessários</strong> — guardam a sua escolha (sempre ativos).</span></label>' +
      '<label class="ck-op"><input type="checkbox" id="ck-estat"' + (atual && atual.estatisticas ? " checked" : "") + '> <span><strong>Estatísticas</strong> — Google Analytics, para entender como o site é usado.</span></label>' +
      '</div>' +
      '<div class="ck-acoes">' +
      '<button type="button" class="ck-btn" data-ck="rejeitar">Rejeitar</button>' +
      '<button type="button" class="ck-btn" data-ck="aceitar">Aceitar todos</button>' +
      (modoPersonalizar
        ? '<button type="button" class="ck-btn ck-btn--link" data-ck="salvar">Salvar escolhas</button>'
        : '<button type="button" class="ck-btn ck-btn--link" data-ck="personalizar">Personalizar</button>') +
      '</div></div>';
    document.body.appendChild(caixa);
    caixa.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ck]");
      if (!b) return;
      var a = b.getAttribute("data-ck");
      if (a === "aceitar") escolher(true);
      else if (a === "rejeitar") escolher(false);
      else if (a === "personalizar") abrir(true);
      else if (a === "salvar") escolher(!!document.getElementById("ck-estat").checked);
    });
    var primeiro = caixa.querySelector(".ck-btn");
    if (primeiro) primeiro.focus({ preventScroll: true });
  }

  // Reabrir pelas "Preferencias de cookies"
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-cookie-prefs]");
    if (t) { e.preventDefault(); abrir(true); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && caixa && ler()) fechar();
  });

  var c = ler();
  if (c) aplicar(c);
  else {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { abrir(false); });
    else abrir(false);
  }
})();


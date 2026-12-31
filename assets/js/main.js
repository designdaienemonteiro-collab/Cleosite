/* =========================================================
   Cleo Duarte – Nail Designer | interações da landing page
   ========================================================= */

/* ---------- CONFIGURAÇÃO (edite aqui) ---------- */

// Número do WhatsApp com DDI + DDD, só números. Ex.: '5547999998888'
// ⚠ PLACEHOLDER: ainda não temos o número real. Enquanto estiver vazio,
// os botões de agendar mostram um aviso em vez de abrir o WhatsApp.
const WHATSAPP_NUMERO = '5541997030662';
const WHATSAPP_MENSAGEM = 'Olá, Cleo! Vim pelo site e gostaria de agendar um horário.';

// Endereço usado no mapa e no botão "Como chegar"
const ENDERECO = 'Rua Rio do Sul, Ubatuba, São Francisco do Sul - SC';

// Depoimentos REAIS de clientes. Enquanto a lista estiver vazia,
// a página mostra espaços reservados. Exemplo de item:
// { nome: 'Nome da cliente', servico: 'Alongamento em Gel', texto: 'O que ela disse…', estrelas: 5 },
const DEPOIMENTOS = [
  { nome: 'Fernanda', texto: 'Adorei o atendimento e as minhas unhas ficaram incríveis.' },
  { nome: 'Daiene Monteiro', texto: 'Muitas opções de esmaltes em gel e decorações, e o atendimento incrível.' },
  { nome: 'Eloise', texto: 'Adorei o espaço e ela é muito simpática.' },
];

/* ---------------------------------------------- */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* Ano no rodapé */
$('#ano').textContent = new Date().getFullYear();

/* ---------- Aviso rápido (toast) ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), 4200);
}

/* ---------- WhatsApp ---------- */
const waLink = WHATSAPP_NUMERO
  ? `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`
  : null;

$$('.js-whatsapp').forEach((a) => {
  if (waLink) {
    a.href = waLink;
    a.target = '_blank';
    a.rel = 'noopener';
  } else {
    a.addEventListener('click', (e) => {
      // Sem número configurado: leva até o CTA final e avisa
      if (a.closest('.cta')) e.preventDefault();
      toast('Número do WhatsApp ainda não configurado (placeholder).');
    });
  }
});

/* ---------- Header: fundo ao rolar e esconde ao descer ---------- */
const header = $('.header');
let lastY = 0;
function onScrollHeader() {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 40);
  header.classList.toggle('is-hidden', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
  lastY = y;
  $('.fab').classList.toggle('is-visible', y > window.innerHeight * 0.7);
}
window.addEventListener('scroll', onScrollHeader, { passive: true });
onScrollHeader();

/* ---------- Menu mobile ---------- */
const burger = $('.burger');
function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
$$('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

/* ---------- Link ativo no menu ---------- */
const navLinks = $$('.nav a[href^="#"]:not(.btn)');
const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
const navObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach((s) => navObs.observe(s));

/* ---------- Título do banner palavra por palavra ---------- */
$$('[data-split]').forEach((el) => {
  let i = 0;
  const wrap = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.innerHTML = `<span style="--i:${i++}">${part}</span>`;
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else {
        wrap(child);
      }
    });
  };
  wrap(el);
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  requestAnimationFrame(() => setTimeout(() => el.classList.add('is-in'), 60));
});

/* ---------- Revelar elementos ao rolar ---------- */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('is-in');
      revealObs.unobserve(en.target);
    }
  });
}, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });

function observeReveal(root = document) {
  $$('[data-reveal]:not(.is-in)', root).forEach((el) => revealObs.observe(el));
}

/* ---------- Depoimentos ---------- */
function renderDepoimentos() {
  const box = $('#lista-depoimentos');
  if (DEPOIMENTOS.length) {
    box.innerHTML = DEPOIMENTOS.map((d, i) => `
      <figure class="testimonial" data-reveal="up" style="--d:${i * 0.1}s">
        <div class="testimonial__quote" aria-hidden="true">“</div>
        ${d.estrelas ? `<div class="testimonial__stars" aria-label="${d.estrelas} de 5 estrelas">${'★'.repeat(d.estrelas)}</div>` : ''}
        <blockquote>${d.texto}</blockquote>
        <figcaption class="testimonial__who">
          <span class="testimonial__avatar" aria-hidden="true">${d.nome.trim()[0]}</span>
          <span><span class="testimonial__name">${d.nome}</span><br><span class="testimonial__service">${d.servico || ''}</span></span>
        </figcaption>
      </figure>`).join('');
  } else {
    box.innerHTML = [0, 1, 2].map((i) => `
      <div class="testimonial testimonial--empty" data-reveal="up" style="--d:${i * 0.1}s">
        <div>
          <div class="testimonial__quote" aria-hidden="true">“</div>
          <div class="ph-line"></div><div class="ph-line"></div><div class="ph-line"></div>
        </div>
        <p class="ph-tag">Espaço reservado para avaliação real</p>
      </div>`).join('');
  }
}
renderDepoimentos();
observeReveal();

/* ---------- Nunca deixar uma palavra sozinha na última linha ---------- */
// Une as duas últimas palavras de cada texto com um espaço que não quebra.
$$('h1:not([data-split]), h2, h3, h4, p, li, blockquote').forEach((el) => {
  if (el.querySelector('h1, h2, h3, h4, p, ul, ol')) return;
  const nos = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textos = [];
  while (nos.nextNode()) textos.push(nos.currentNode);
  let temPalavraDepois = false;
  for (let i = textos.length - 1; i >= 0; i--) {
    const t = textos[i].textContent;
    for (let j = t.length - 1; j >= 0; j--) {
      if (!' \t\r\n'.includes(t[j])) { temPalavraDepois = true; continue; }
      if (!temPalavraDepois) continue;
      textos[i].textContent = t.slice(0, j + 1).trimEnd() + ' ' + t.slice(j + 1);
      return;
    }
  }
});

/* ---------- Parallax suave nas fotos ---------- */
const parallaxEls = $$('[data-parallax]');
if (!reduceMotion && parallaxEls.length) {
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const speed = parseFloat(el.dataset.parallax);
      const center = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${(center * speed).toFixed(1)}px, 0) translateY(-7%)`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ---------- Mapa: "Como chegar" ---------- */
const btnMapa = $('#btn-como-chegar');
const mapa = $('#mapa');
const linkRota = $('#link-rota');
linkRota.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ENDERECO)}`;

// Dentro de uma pré-visualização (página dentro de outra) o Google Maps não carrega:
// nesse caso fica o mapa estático e o link da rota.
const emPreview = window.self !== window.top;

function abrirMapa() {
  linkRota.hidden = false;
  btnMapa.setAttribute('aria-expanded', 'true');
  if (emPreview) { linkRota.classList.remove('is-flash'); void linkRota.offsetWidth; linkRota.classList.add('is-flash'); return; }
  if (!mapa.classList.contains('is-open')) {
    if (!$('iframe', mapa)) {
      const iframe = document.createElement('iframe');
      iframe.title = 'Mapa: Rua Rio do Sul, Ubatuba, São Francisco do Sul – SC';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.allowFullscreen = true;
      iframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(ENDERECO)}&z=16&hl=pt-BR&output=embed`;
      iframe.addEventListener('load', () => mapa.classList.add('is-open'), { once: true });
      mapa.prepend(iframe);
      setTimeout(() => mapa.classList.add('is-open'), 1800); // garante a abertura mesmo se o load demorar
    } else {
      mapa.classList.add('is-open');
    }
    btnMapa.setAttribute('aria-expanded', 'true');
    linkRota.hidden = false;
  }
  if (window.innerWidth < 880) mapa.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
}
btnMapa.addEventListener('click', abrirMapa);
$('.map__static').addEventListener('click', abrirMapa);

/* ---------- Vídeo: toca sem som quando aparece ---------- */
const reel = $('#reel');
const videoObs = new IntersectionObserver(([en]) => {
  if (en.isIntersecting) { reel.play().catch(() => {}); } else { reel.pause(); }
}, { threshold: 0.3 });
videoObs.observe(reel);

/* ---------- Carrossel em looping infinito ---------- */
// A animação anda até a metade da fileira e recomeça. Por isso as fotos são repetidas
// 2 vezes (duas metades idênticas), cada uma mais larga que a tela.
// Com número ímpar de fotos, cada metade leva a lista 2 vezes: assim o sobe e desce
// das fotos continua alternado e não há pulo ao recomeçar.
const galeria = $('.gallery__track');
if (galeria) {
  const fotos = [...galeria.children];
  fotos.forEach((img) => { img.loading = 'eager'; });
  const porMetade = fotos.length % 2 ? 2 : 1;
  galeria.style.setProperty('--fotos', fotos.length * porMetade);
  for (let i = 1; i < porMetade * 2; i++) {
    fotos.forEach((img) => {
      const copia = img.cloneNode(true);
      copia.alt = '';
      copia.setAttribute('aria-hidden', 'true');
      galeria.appendChild(copia);
    });
  }
  // Só começa a andar quando aparece na tela, para as primeiras fotos serem vistas.
  if ('IntersectionObserver' in window) {
    galeria.classList.add('is-waiting');
    const inicio = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) {
        galeria.classList.remove('is-waiting');
        inicio.disconnect();
      }
    }, { threshold: 0.5 });
    inicio.observe(galeria.parentElement);
  }
}

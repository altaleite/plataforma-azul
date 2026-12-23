(function () {
  const headerInner = document.querySelector('.header-inner');
  const headerEnd = document.querySelector('.header-end');
  if (headerInner) {
    let alta = document.querySelector('.header-alta');
    if (!alta) {
      alta = document.createElement('img');
      alta.className = 'header-alta';
      alta.src = 'alta-azul.png';
      alta.alt = 'Alta';
    }
    let toggle = document.querySelector('.mobile-toggle');
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.className = 'mobile-toggle';
      toggle.setAttribute('aria-label', 'Abrir menu');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = '<span></span>';
    }
    if (alta.parentElement !== headerInner) headerInner.appendChild(alta);
    if (toggle.parentElement !== headerInner) headerInner.appendChild(toggle);
  }
  if (headerEnd) {
    let search = headerEnd.querySelector('.header-search');
    if (!search) {
      search = document.createElement('div');
      search.className = 'header-search';
      search.innerHTML = '<svg class="header-search-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" class="header-search-input" placeholder="Buscar..." aria-label="Buscar palavras nos capítulos" autocomplete="off"/>';
      headerEnd.appendChild(search);
    }
    const input = search.querySelector('input');
    if (input && !input.dataset.searchReady) {
    input.dataset.searchReady = '1';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('aria-label', 'Buscar palavras nos capítulos');
    let results = search.querySelector('.header-search-results');
    if (!results) {
      results = document.createElement('div');
      results.className = 'header-search-results';
      results.setAttribute('role', 'listbox');
      results.hidden = true;
      search.appendChild(results);
    }

    const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const normalize = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

    function collectItemText(item, out) {
      if (!item) return;
      if (item.title) out.push(item.title);
      if (item.text) out.push(item.text);
      if (item.caption) out.push(item.caption);
      if (item.notes) item.notes.forEach(n => out.push(n));
      if (item.rows) item.rows.flat().forEach(c => out.push(c));
      if (item.cards) item.cards.forEach(card => out.push(card.eyebrow||'', card.title||'', card.meta||'', card.text||''));
    }

    function buildIndex() {
      const data = window.PO_CONTENT;
      if (!data) return [];
      const idx = [];
      (data.chapters || []).forEach(ch => {
        const chapterData = data[ch.dataKey];
        if (!chapterData) return;
        (chapterData.sections || []).forEach(sec => {
          const parts = [sec.title];
          (sec.items || []).forEach(it => collectItemText(it, parts));
          const text = parts.filter(Boolean).join(' ');
          idx.push({ chapter: ch, section: sec, text, norm: normalize(text) });
        });
      });
      return idx;
    }
    let index = null;

    function snippet(text, q) {
      const nText = normalize(text);
      const nq = normalize(q);
      const i = nText.indexOf(nq);
      if (i < 0) return escHtml(text.slice(0, 90)) + (text.length > 90 ? '…' : '');
      const start = Math.max(0, i - 32);
      const end = Math.min(text.length, i + nq.length + 60);
      const before = (start > 0 ? '…' : '') + text.slice(start, i);
      const match = text.slice(i, i + nq.length);
      const after = text.slice(i + nq.length, end) + (end < text.length ? '…' : '');
      return escHtml(before) + '<mark>' + escHtml(match) + '</mark>' + escHtml(after);
    }

    function runSearch(qRaw) {
      const q = qRaw.trim();
      if (q.length < 2) { results.hidden = true; results.innerHTML = ''; return; }
      if (!index) index = buildIndex();
      const nq = normalize(q);
      const perChapter = new Map();
      index.forEach(entry => {
        if (!entry.norm.includes(nq)) return;
        const key = entry.chapter.slug;
        const hit = perChapter.get(key) || { chapter: entry.chapter, sections: [] };
        hit.sections.push({ section: entry.section, snip: snippet(entry.text, q) });
        perChapter.set(key, hit);
      });
      const hits = Array.from(perChapter.values());
      if (!hits.length) {
        results.innerHTML = '<div class="header-search-empty">Nenhum capítulo com “' + escHtml(q) + '”.</div>';
        results.hidden = false;
        return;
      }
      results.innerHTML = hits.map(h => {
        const secs = h.sections.slice(0, 3).map(s => `
          <a class="header-search-section" href="${escHtml(h.chapter.page)}#${escHtml(s.section.id)}">
            <span class="header-search-sec-title">${escHtml(s.section.title)}</span>
            <span class="header-search-sec-snip">${s.snip}</span>
          </a>`).join('');
        const more = h.sections.length > 3 ? `<span class="header-search-more">+${h.sections.length - 3} outras seções</span>` : '';
        return `
          <div class="header-search-chapter">
            <a class="header-search-chapter-head" href="${escHtml(h.chapter.page)}">
              <span class="header-search-num">${escHtml(h.chapter.number)}</span>
              <span class="header-search-title">${escHtml(h.chapter.title)}</span>
            </a>
            ${secs}${more}
          </div>`;
      }).join('');
      results.hidden = false;
    }

    let debounce;
    input.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => runSearch(input.value), 120);
    });
    input.addEventListener('focus', () => {
      if (input.value.trim().length >= 2) runSearch(input.value);
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { results.hidden = true; input.blur(); }
    });
    document.addEventListener('click', e => {
      if (!search.contains(e.target)) results.hidden = true;
    });
    }
  }

  const menuButton = document.querySelector('.mobile-toggle');
  const nav = document.querySelector('.main-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
    });
  }

  const chapterGrid = document.querySelector('[data-chapter-grid]');
  if (chapterGrid && window.PO_CONTENT) {
    chapterGrid.innerHTML = window.PO_CONTENT.chapters.map(ch => {
      const available = ch.status === 'available';
      const href = available ? (ch.page || 'leitura.html') : '#capitulos';
      const status = available ? 'Ler agora' : 'Em preparação';
      return `
        <a class="chapter-card ${available ? 'available' : ''}"
           href="${href}" style="--card-image:url('${ch.cover}')"
           data-title="${ch.title.toLowerCase()}" aria-label="${available ? 'Ler' : 'Ver'} capítulo ${ch.number}: ${ch.title}">
          <div class="chapter-card-body">
            <span class="chapter-number">${ch.number}</span>
            <span class="chapter-status">${status}</span>
            <h3>${ch.title}</h3>
            <p>${ch.subtitle}</p>
            <span class="chapter-link">${available ? 'Iniciar leitura →' : `Slides ${ch.slides}`}</span>
          </div>
        </a>`;
    }).join('');
  }

  const yearEls = document.querySelectorAll('[data-year]');
  yearEls.forEach(el => el.textContent = new Date().getFullYear());

  document.addEventListener('click', e => {
    const link = e.target.closest('.main-nav a');
    if (link && nav) nav.classList.remove('open');
  });

  // PWA: registro e instalação com identidade do Padrão Ouro.
  // O cache desta edição é administrado pela Plataforma Azul.

  let deferredInstallPrompt = null;
  const installButtons = Array.from(document.querySelectorAll('[data-install-app]'));
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  const dialog = document.createElement('dialog');
  dialog.className = 'install-dialog';
  dialog.innerHTML = `
    <button class="dialog-close" type="button" aria-label="Fechar">×</button>
    <img src="icon-192.png" alt="Ícone do Padrão Ouro">
    <h2>Instalar Padrão Ouro</h2>
    <p class="install-copy"></p>
  `;
  document.body.appendChild(dialog);
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

  const updateInstallVisibility = visible => installButtons.forEach(btn => {
    btn.hidden = !visible;
    btn.setAttribute('aria-hidden', String(!visible));
  });

  if (isStandalone) {
    updateInstallVisibility(false);
  } else if (isIos) {
    updateInstallVisibility(true);
  } else {
    updateInstallVisibility(false);
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallVisibility(true);
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallVisibility(false);
  });

  installButtons.forEach(button => button.addEventListener('click', async event => {
    event.preventDefault();
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      updateInstallVisibility(false);
      return;
    }
    dialog.querySelector('.install-copy').innerHTML = isIos
      ? 'No Safari, toque em <strong>Compartilhar</strong> e depois em <strong>Adicionar à Tela de Início</strong>.'
      : 'Abra o menu do navegador e escolha <strong>Instalar aplicativo</strong> ou <strong>Criar atalho</strong>.';
    dialog.showModal();
  }));


  // Acesso rápido ao topo em páginas longas.
  const backToTop = document.createElement('button');
  backToTop.type = 'button';
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', 'Voltar ao topo');
  backToTop.textContent = '↑';
  backToTop.hidden = true;
  document.body.appendChild(backToTop);
  const updateBackToTop = () => { backToTop.hidden = window.scrollY < 700; };
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  updateBackToTop();
})();

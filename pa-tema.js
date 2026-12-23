/* PLATAFORMA AZUL — tema comum das ferramentas
 * Faz duas coisas, só quando a ferramenta está dentro da Plataforma (com login):
 *  1) coloca no topo uma faixa fina "← Plataforma Azul" para voltar ao hub
 *     (opcional: nome da ferramenta e data/versão da base de dados);
 *  2) nas abas que rolam de lado, mostra um esmaecido na borda para indicar
 *     que há mais abas, e garante letra legível no celular.
 * Uso, dentro do <head> da ferramenta:
 *   <script src="…/pa-tema.js" defer data-remover-no-cliente
 *           data-nome="Monetização" data-base="Base de touros USA-202612"></script>
 * data-remover-no-cliente: a versão entregue a clientes (sem login) não leva a faixa.
 */
(function () {
  'use strict';
  if (window.__paTema) return;
  window.__paTema = true;

  var HUB = 'https://altaleite.github.io/plataforma-azul/';
  var tag = document.currentScript;
  var nome = (tag && tag.getAttribute('data-nome')) || '';
  var base = (tag && tag.getAttribute('data-base')) || '';
  var voltar = (tag && tag.getAttribute('data-voltar')) || HUB;
  var z = (tag && tag.getAttribute('data-z')) || '60';
  var rotuloVoltar = (tag && tag.getAttribute('data-voltar-rotulo')) || 'Plataforma Azul';

  var css = [
    '.pa-voltar{box-sizing:border-box;display:flex;align-items:center;gap:10px;min-height:42px;padding:0 18px;',
    'background:#fff;color:#14213d;font:700 13px/1.2 Lato,system-ui,sans-serif;border-bottom:1px solid #e3e9f2;',
    'position:relative;z-index:' + z + '}',
    '.pa-voltar a{color:#153D88;text-decoration:none;display:inline-flex;align-items:center;gap:6px;',
    'min-height:42px;padding-right:6px;white-space:nowrap}',
    '.pa-voltar a:hover,.pa-voltar a:focus-visible{text-decoration:underline}',
    '.pa-voltar .pa-nome{color:#5d6b82;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}',
    '.pa-voltar .pa-base{margin-left:auto;color:#153D88;background:#e8eefb;border-radius:100px;padding:4px 10px;font-weight:700;font-size:12px;white-space:nowrap}',
    '@media(max-width:600px){.pa-voltar{min-height:46px;padding:0 12px}.pa-voltar a{min-height:46px}',
    '.pa-voltar .pa-nome{display:none}.pa-voltar .pa-base{font-size:11.5px;overflow:hidden;text-overflow:ellipsis}',
    '.tool-tabs button,.tool-tabs .tab,.tab{font-size:12.5px!important}}',
    '.pa-fade{-webkit-mask-image:linear-gradient(to right,#000 0,#000 calc(100% - 30px),transparent 100%);',
    'mask-image:linear-gradient(to right,#000 0,#000 calc(100% - 30px),transparent 100%)}',
    '.pa-fade.pa-fade-l{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 30px,#000 calc(100% - 30px),transparent 100%);',
    'mask-image:linear-gradient(to right,transparent 0,#000 30px,#000 calc(100% - 30px),transparent 100%)}',
    '.pa-fade.pa-fade-l.pa-fade-fim{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 30px);',
    'mask-image:linear-gradient(to right,transparent 0,#000 30px)}',
    // botão flutuante: redondo, só com a seta, e escondido enquanto a faixa do topo está visível
    'html body #pa-back{padding:0!important;width:42px;height:42px;justify-content:center;left:12px;bottom:12px}',
    'html body #pa-back .pa-label{display:none}',
    'html body.pa-topo #pa-back{opacity:0;pointer-events:none;visibility:hidden}',
    '@media screen{html body{padding-bottom:66px}}',
    '@media print{.pa-voltar{display:none!important}}'
  ].join('');

  function texto(el, t) { el.textContent = t; return el; }

  function faixa() {
    if (document.querySelector('.pa-voltar')) return;
    var barra = document.createElement('div');
    barra.className = 'pa-voltar'; barra.setAttribute('data-remover-no-cliente', '');
    barra.setAttribute('role', 'navigation');
    barra.setAttribute('aria-label', 'Voltar à Plataforma Azul');
    var a = document.createElement('a');
    a.href = voltar;
    a.appendChild(texto(document.createElement('span'), '←'));
    a.appendChild(texto(document.createElement('span'), rotuloVoltar));
    barra.appendChild(a);
    if (nome) {
      var n = document.createElement('span');
      n.className = 'pa-nome';
      barra.appendChild(texto(n, '· ' + nome));
    }
    if (base) {
      var b = document.createElement('span');
      b.className = 'pa-base';
      barra.appendChild(texto(b, base));
    }
    document.body.insertBefore(barra, document.body.firstChild);
  }

  function esmaecer(el) {
    function atualiza() {
      var max = el.scrollWidth - el.clientWidth;
      if (max < 6) {
        el.classList.remove('pa-fade', 'pa-fade-l', 'pa-fade-fim');
        return;
      }
      var x = el.scrollLeft;
      el.classList.add('pa-fade');
      el.classList.toggle('pa-fade-l', x > 6);
      el.classList.toggle('pa-fade-fim', x >= max - 6);
      if (x >= max - 6 && x <= 6) el.classList.remove('pa-fade');
    }
    el.addEventListener('scroll', atualiza, { passive: true });
    window.addEventListener('resize', atualiza);
    atualiza();
    setTimeout(atualiza, 600);
  }


  // ------------------------------------------------------------------
  // PADRÃO VISUAL ALTA (17/12/2026) — mesmo desenho dos Dashs Leite.
  // Só visual: nenhum dado, filtro, cálculo, login ou botão muda de função.
  // Desligar em caso de problema: abrir a ferramenta com ?visual=antigo
  // ------------------------------------------------------------------
  var TOOLS = {
    // cores iguais às dos cartões do hub (index.html)
    'analise-genetica':   { cor: '#0F7C8C' },
    'endogamia':          { cor: '#7B4FA0' },
    'monetizacao':        { cor: '#C9A227' },
    'padronizador-naab':  { cor: '#3B5BDB' },
    'analise-reprodutiva':{ cor: '#3AA6DD' },
    'evolucao-rebanho':   { cor: '#0069B4' },
    'comparativo-acw':    { cor: '#2E7D32' },
    'ideagri':            { cor: '#E8892B' },
    'excel-dcu':          { cor: '#D9480F' },
    'alta-cria-2026':     { cor: '#A61E4D' }
  };
  function achaTexto(sel) { var e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
  // Quadro "Sobre estes dados": fatos que já constam em cada ferramenta (lidos da própria página quando mudam com o tempo).
  var SOBRE = {
    'analise-genetica': function () { return [
      ['Fonte', 'Relatório de Índice de Fêmeas exportado do BlueLink (.csv), carregado por você.'],
      ['Base de touros', 'Identificação de touros e raça complementada pelo BullSearch ' + (document.body.textContent.indexOf('USA-202612') > -1 ? 'USA-202612' : 'vigente') + '.'],
      ['Idade das fêmeas', 'Categorias calculadas na data de abertura do relatório.']
    ]; },
    'endogamia': function () { return [
      ['Fonte', 'Base de pedigree incorporada à ferramenta (Holandês e Jersey).'],
      ['Atualização', achaTexto('#baseInfo') || 'Veja o rodapé da ferramenta.'],
      ['Limite técnico', 'Endogamia acima de 6,25% é sinalizada; o bloqueio por haplótipo sempre prevalece.']
    ]; },
    'monetizacao': function () { return [
      ['Fonte', 'Base de touros de todas as centrais (Holandês: leite, PL, DPR, UDC).'],
      ['Atualização', (tag && tag.getAttribute('data-base')) || 'Prova vigente'],
      ['Premissas', 'Os valores da fazenda são digitados por você; a ferramenta não se conecta à análise genética.']
    ]; },
    'padronizador-naab': function () {
      var listas = '';
      var els = document.querySelectorAll('div,p,small,span');
      for (var i = 0; i < els.length && !listas; i++) {
        var t = els[i].textContent.replace(/\s+/g, ' ').trim();
        if (els[i].children.length === 0 && /^[\d.]+ códigos ·/.test(t)) listas = t;
      }
      return [
        ['Fonte', 'Sua planilha (Excel ou CSV) conferida com as listas de códigos NAAB da Alta.'],
        ['Listas usadas', listas],
        ['Processamento', 'Acontece neste navegador.']
      ];
    },
    'analise-reprodutiva': function () { return [
      ['Fonte', 'Dados digitados ou importados da planilha da fazenda.'],
      ['Leitura', 'Resultados marcados como estimados são projeções do modelo; interprete com os dados observados da fazenda.'],
      ['Processamento', 'Executado localmente no navegador.']
    ]; },
    'evolucao-rebanho': function () { return [
      ['Fonte', 'Premissas informadas por você; dois cenários calculados a partir da mesma base.'],
      ['Horizonte', achaTexto('.hero-side') ? 'Horizonte de 2026 a 2036.' : 'Conforme a análise.'],
      ['Método', 'Cálculo local, validado contra o Excel de origem.']
    ]; },
    'comparativo-acw': function () { return [
      ['Uso', 'Compara o seu produto com a concorrência no contrato inteiro, com as abas Capa, Comparativo, Edição e Proposta.']
    ]; },
    'ideagri': function () { return [
      ['Fonte', 'CSV do Ideagri ou base compatível com as 101 variáveis do Alta CRIA.'],
      ['Fazendas', 'A lista vem do cadastro Alta CRIA; o porte do benchmarking é calculado no próprio arquivo.'],
      ['Processamento', 'O arquivo roda inteiro no navegador, sem servidor.']
    ]; },
    'excel-dcu': function () { return [
      ['Fonte', 'Planilha Excel, DCU ou MyDC das fazendas, no mesmo motor de análise do Alta CRIA.'],
      ['Fazendas', 'A lista vem do cadastro Alta CRIA.'],
      ['Processamento', 'O arquivo roda inteiro no navegador, sem servidor.']
    ]; }
  };

  function chaveFerramenta() {
    var m = location.pathname.match(/plataforma-azul\/([^\/]+)/);
    return m ? m[1] : '';
  }

  function cssPadrao(cor) {
    var L = "'Lato',system-ui,-apple-system,'Segoe UI',sans-serif";
    var B = '#e3e9f2', SH = '0 1px 2px rgba(20,33,61,.06),0 4px 14px rgba(20,33,61,.06)';
    var KPI = '.metric,.kpi,.nt-kpi,.tech-kpis > *,.cert-summary-col';
    return [
      "@font-face{font-family:'Lato';font-weight:400;font-display:swap;src:url(" + HUB + "fonts/lato-400.woff2) format('woff2')}",
      "@font-face{font-family:'Lato';font-weight:700;font-display:swap;src:url(" + HUB + "fonts/lato-700.woff2) format('woff2')}",
      "@font-face{font-family:'Lato';font-weight:900;font-display:swap;src:url(" + HUB + "fonts/lato-900.woff2) format('woff2')}",
      ':root{--alta-c:' + cor + '}',
      // Lato em tudo (na tela); código e campos monoespaçados explícitos continuam
      '@media screen{html body,html body *:not(code):not(pre):not(kbd):not(samp):not(.mono):not(svg *){font-family:' + L + ' !important}}',
      'html body{-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}',
      '@media screen{html body h1,html body h2,html body h3,html body h4,html body strong,html body b,html body .metric,html body .kpi,html body button{letter-spacing:normal !important}}',
      'html{background:#f3f6fb}',
      // espera de verificação de acesso, em tela clara
      '#pa-wait{background:#f3f6fb !important;color:#5d6b82 !important}#pa-wait .pa-sp{border-color:rgba(21,61,136,.18) !important;border-top-color:#153D88 !important}',
      // botão flutuante de voltar
      'html body #pa-back{background:#0d1e3d !important;color:#fff !important;border:0 !important;font:700 14px ' + L + ' !important;box-shadow:0 6px 18px rgba(13,30,61,.35) !important}',
      'html body #pa-back:hover{background:#153D88 !important}html body #pa-back .pa-arrow{color:#fff !important}',
      // cabeçalho próprio das ferramentas: branco, mesma linha fina
      'header.top{background:#fff !important;border-bottom:1px solid ' + B + ' !important;box-shadow:none !important}',
      // esse cabeçalho agora é branco: o que era texto claro sobre escuro precisa escurecer (Perguntas e Respostas)
      'header.top .bm-txt b{color:#14213d !important}header.top .bm-txt span{color:#5d6b82 !important}',
      'header.top .top-nav a{color:#33445e !important}header.top .top-nav a:hover{color:#153D88 !important}',
      'header.top .search-wrap .s-ico{color:#5d6b82 !important}header.top .nav-toggle span{background:#153D88 !important}',
      'input::placeholder,textarea::placeholder{color:#66748b !important;opacity:1 !important}',
      // faixa azul de apresentação (hero): gradiente Alta, cantos 22
      'section.hero{background:linear-gradient(120deg,#0d1e3d 0%,#153D88 58%,#1d4fa8 100%) !important;border-radius:22px !important;box-shadow:0 10px 30px -8px rgba(21,61,136,.28) !important;border:0 !important}',
      'section.hero h1,section.hero h2{font-weight:900 !important}',
      // cartões
      '.card,.nt-card,.quad-card,.diagnosis-card,.summary-block,.panel{background:#fff !important;border:1px solid ' + B + ' !important;border-radius:18px !important;box-shadow:' + SH + ' !important}',
      // cartões de número: brancos, faixa de 4px no topo na cor da ferramenta
      KPI.split(',').join(':not(.x),') + ':not(.x){background:#fff !important;border:1px solid ' + B + ' !important;border-top:4px solid var(--alta-c) !important;border-radius:18px !important;box-shadow:' + SH + ' !important}',
      '.metric strong,.metric .value,.kpi .num,.kpi .big,.nt-kpi .nt-num,.metric b{font-weight:900 !important}',
      // filtros e campos
      'select:not(:disabled),input[type=text]:not(:disabled):not([readonly]),input[type=search],input[type=number]:not(:disabled),input[type=date],input[type=email],textarea{border-radius:10px !important;border:1px solid ' + B + ' !important;background-color:#f7f9fc !important;color:#14213d !important}',
      'select:focus,input:focus,textarea:focus{outline:2px solid rgba(21,61,136,.3) !important;border-color:#153D88 !important;background-color:#fff !important}',
      // abas em pílula: ativa em azul Alta
      '.tool-tabs,.tabs,.nt-tabs{background:#fff !important;border:1px solid ' + B + ' !important;border-radius:16px !important;box-shadow:' + SH + ' !important;padding:6px !important;gap:4px !important}',
      '.tool-tabs button,.tool-tabs .tab,.tabs .tab,.nt-tab{border-radius:100px !important;border:0 !important;box-shadow:none !important;background:transparent !important;color:#33445e !important;font-weight:700 !important}',
      '.tool-tabs button:hover,.tabs .tab:hover,.nt-tab:hover{background:#e8eefb !important;color:#153D88 !important}',
      '.tool-tabs button.on,.tool-tabs button.active,.tool-tabs .tab.active,.tabs .tab.active,.nt-tab.active,.nt-tab.on{background:#153D88 !important;color:#fff !important}',
      // botões principais em pílula
      '.btn,.btn.primary,button.primary{border-radius:100px !important;font-weight:900 !important}',
      '.btn.primary,button.primary{background:#153D88 !important;border-color:#153D88 !important;color:#fff !important}',
      // quadro "Sobre estes dados"
      '.pa-sobre{box-sizing:border-box;max-width:1232px;margin:14px auto 0;padding:0 18px}.pa-sobre.dentro{margin:0 0 16px;padding:0;max-width:none}',
      '.pa-sobre details{background:#fff;border:1px solid ' + B + ';border-radius:16px;box-shadow:' + SH + ';color:#14213d;font:500 13.5px/1.5 ' + L + '}',
      '.pa-sobre summary{cursor:pointer;padding:12px 16px;font-weight:900;color:#153D88;font-size:14px;list-style:none;display:flex;align-items:center;gap:8px}',
      '.pa-sobre summary::-webkit-details-marker{display:none}',
      '.pa-sobre summary::before{content:"";width:4px;height:16px;border-radius:2px;background:var(--alta-c)}',
      '.pa-sobre summary::after{content:"+";margin-left:auto;color:#5d6b82;font-weight:900;font-size:18px}',
      '.pa-sobre details[open] summary::after{content:"–"}',
      '.pa-sobre ul{margin:0;padding:0 18px 14px 34px}.pa-sobre li{margin:5px 0;color:#33445e}.pa-sobre li b{color:#14213d}',
      '@media print{.pa-sobre{display:none !important}}'
    ].join('\n');
  }

  // ------------------------------------------------------------------
  // LEITURA (23/12/2026) — mesma régua de letra dos Dashs Leite:
  //   rótulo e título de coluna 11 · apoio 12 · tabela, campo e botão 13.
  // As ferramentas têm letras de 8 a 12,5 px espalhadas; aqui elas sobem para a régua:
  //   até 10,5 → 11 · 11 e 11,5 → 12 · 12 e 12,5 → 13 · o resto fica como está.
  // Só na tela: impressão, PDF e arquivo do cliente não mudam.
  // Repete, na mesma ordem, todas as regras de letra da ferramenta, para não trocar qual delas vence.
  // ------------------------------------------------------------------
  function regua(px) { return px >= 13 ? px : px >= 12 ? 13 : px >= 11 ? 12 : px >= 6 ? 11 : px; }
  function cssLeitura() {
    var out = [], raiz = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    function regra(r) {
      var v = r.style && r.style.fontSize;
      if (!v || !r.selectorText) return '';
      var m = /^([\d.]+)(px|rem)$/.exec(v);
      var px = m ? parseFloat(m[1]) * (m[2] === 'rem' ? raiz : 1) : 0;
      // célula de tabela, campo, aba e botão vão direto a 13; rótulo e título de coluna seguem a régua
      var alvo = /(^|[\s>,])(td|input|select|textarea|button)\b|table(?![^,]*\bth\b)|\.tab\b|\.btn\b/.test(r.selectorText) && !/\bth\b|label|::|cert/.test(r.selectorText);
      var novo = m && px < 13 ? (alvo && px >= 8 ? 13 : regua(px)) + 'px' : v;
      return r.selectorText + '{font-size:' + novo + (r.style.getPropertyPriority('font-size') ? ' !important' : '') + '}';
    }
    function percorre(regras) {
      var s = '';
      for (var i = 0; i < regras.length; i++) {
        var r = regras[i];
        if (r.type === 1) s += regra(r);
        else if (r.type === 4 && !/print/.test(r.media.mediaText)) {
          var d = percorre(r.cssRules);
          if (d) s += '@media ' + r.media.mediaText + '{' + d + '}';
        } else if (r.type === 12) {
          var u = percorre(r.cssRules);
          if (u) s += '@supports ' + r.conditionText + '{' + u + '}';
        }
      }
      return s;
    }
    for (var i = 0; i < document.styleSheets.length; i++) {
      var folha = document.styleSheets[i], dono = folha.ownerNode;
      if (dono && /^pa-/.test(dono.id || '')) continue;
      if (/print/.test(folha.media.mediaText)) continue;
      try { out.push(percorre(folha.cssRules)); } catch (e) { /* folha de outro site: fica como está */ }
    }
    // letra escrita direto no elemento e texto de gráfico (SVG)
    var t = 7;
    for (; t < 13; t += 0.5) {
      var n = regua(t), p = String(t);
      out.push('[style*="font-size:' + p + 'px"],[style*="font-size: ' + p + 'px"]{font-size:' + n + 'px !important}');
      if (t < 11) out.push('svg text[font-size="' + p + '"]{font-size:11px}');
    }
    // no celular, rótulo que não cabe quebra linha em vez de ser cortado
    out.push('@media (max-width:640px){.metric .k,.bar-label,.cert-trait-grid *{white-space:normal !important;overflow:visible !important;text-overflow:clip !important;line-height:1.25 !important}}');
    return '@media screen{' + out.join('\n') + '}';
  }

  // O botão flutuante só aparece quando a faixa do topo saiu da tela, e o fim da
  // página ganha uma folga: assim ele não cobre botão nem número.
  function ajustaVoltar() {
    var barra = document.querySelector('.pa-voltar');
    if (!barra || !window.IntersectionObserver) return;
    document.body.classList.add('pa-topo');
    new IntersectionObserver(function (e) {
      document.body.classList.toggle('pa-topo', e[e.length - 1].isIntersecting);
    }).observe(barra);
  }

  function quadroSobre(chave, cor) {
    if (document.querySelector('.pa-sobre') || !SOBRE[chave]) return;
    var itens;
    try { itens = SOBRE[chave](); } catch (e) { return; }
    var box = document.createElement('div');
    box.className = 'pa-sobre'; box.setAttribute('data-remover-no-cliente', '');
    var det = document.createElement('details');
    var sum = document.createElement('summary');
    sum.textContent = 'Sobre estes dados';
    det.appendChild(sum);
    var ul = document.createElement('ul');
    itens.forEach(function (it) {
      if (!it[1]) return;
      var li = document.createElement('li');
      var b = document.createElement('b'); b.textContent = it[0] + ': ';
      li.appendChild(b); li.appendChild(document.createTextNode(it[1]));
      ul.appendChild(li);
    });
    det.appendChild(ul);
    box.appendChild(det);
    var miolo = document.querySelector('main.shell');
    var ancora = document.querySelector('.pa-voltar');
    var cab = document.querySelector('body > header');
    if (!miolo && cab) { cab.parentNode.insertBefore(box, cab.nextSibling); return; }
    if (miolo) { box.className += ' dentro'; miolo.insertBefore(box, miolo.firstChild); }
    else if (ancora && ancora.parentNode) ancora.parentNode.insertBefore(box, ancora.nextSibling);
    else document.body.insertBefore(box, document.body.firstChild);
  }

  function padrao() {
    if (/[?&]visual=antigo/.test(location.search)) return;
    var chave = chaveFerramenta();
    var cfg = TOOLS[chave];
    if (!cfg) return;
    var le = document.createElement('style');
    le.id = 'pa-leitura'; le.setAttribute('data-remover-no-cliente', '');
    le.textContent = cssLeitura();
    document.head.appendChild(le);
    var st = document.createElement('style');
    st.id = 'pa-padrao';
    st.textContent = cssPadrao(cfg.cor);
    document.head.appendChild(st);
    quadroSobre(chave, cfg.cor);
  }

  function iniciar() {
    // só dentro da Plataforma (com login); a versão de cliente não tem o guarda
    if (!window.PlataformaAzulAuth) return;
    var st = document.createElement('style');
    st.id = 'pa-faixa'; st.setAttribute('data-remover-no-cliente', '');
    st.textContent = css;
    document.head.appendChild(st);
    faixa();
    ajustaVoltar();
    padrao();
    var alvos = document.querySelectorAll('.tool-tabs,.tabs,nav.global,.filtro');
    for (var i = 0; i < alvos.length; i++) esmaecer(alvos[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();

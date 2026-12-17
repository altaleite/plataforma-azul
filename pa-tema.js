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
    '.pa-voltar{box-sizing:border-box;display:flex;align-items:center;gap:10px;min-height:38px;padding:0 14px;',
    'background:#17305C;color:#fff;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;',
    'position:relative;z-index:' + z + '}',
    '.pa-voltar a{color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:6px;',
    'min-height:38px;padding-right:6px;white-space:nowrap}',
    '.pa-voltar a:hover,.pa-voltar a:focus-visible{text-decoration:underline}',
    '.pa-voltar .pa-nome{opacity:.75;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}',
    '.pa-voltar .pa-base{margin-left:auto;opacity:.8;font-weight:500;font-size:12px;white-space:nowrap}',
    '@media(max-width:600px){.pa-voltar{min-height:44px;padding:0 12px}.pa-voltar a{min-height:44px}',
    '.pa-voltar .pa-nome{display:none}.pa-voltar .pa-base{font-size:11.5px;overflow:hidden;text-overflow:ellipsis}',
    '.tool-tabs button,.tool-tabs .tab,.tab{font-size:12.5px!important}}',
    '.pa-fade{-webkit-mask-image:linear-gradient(to right,#000 0,#000 calc(100% - 30px),transparent 100%);',
    'mask-image:linear-gradient(to right,#000 0,#000 calc(100% - 30px),transparent 100%)}',
    '.pa-fade.pa-fade-l{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 30px,#000 calc(100% - 30px),transparent 100%);',
    'mask-image:linear-gradient(to right,transparent 0,#000 30px,#000 calc(100% - 30px),transparent 100%)}',
    '.pa-fade.pa-fade-l.pa-fade-fim{-webkit-mask-image:linear-gradient(to right,transparent 0,#000 30px);',
    'mask-image:linear-gradient(to right,transparent 0,#000 30px)}',
    '@media print{.pa-voltar{display:none!important}}'
  ].join('');

  function texto(el, t) { el.textContent = t; return el; }

  function faixa() {
    if (document.querySelector('.pa-voltar')) return;
    var barra = document.createElement('div');
    barra.className = 'pa-voltar';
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

  function iniciar() {
    // só dentro da Plataforma (com login); a versão de cliente não tem o guarda
    if (!window.PlataformaAzulAuth) return;
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    faixa();
    var alvos = document.querySelectorAll('.tool-tabs,.tabs,nav.global,.filtro');
    for (var i = 0; i < alvos.length; i++) esmaecer(alvos[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();

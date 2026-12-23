// Gera o PDF padronizado do Padrão Ouro.
// Uso: node gerar_pdf.js <pasta padrao-ouro> <saida.pdf>   (requer playwright, pdftotext/pdfinfo e python3 com pypdf)
const {chromium}=require(process.env.PW_PATH||'playwright');
const {execFileSync}=require('child_process');
const fs=require('fs'),path=require('path'),http=require('http');
const SITE=path.resolve(process.argv[2]||'.'), OUT=path.resolve(process.argv[3]||'Padrao-Ouro-2026.pdf');
const TMP=path.join(path.dirname(OUT),'_tmp_pdf'); fs.mkdirSync(TMP,{recursive:true});
const pdfOpts={preferCSSPageSize:true,printBackground:true};
function txt(pdf,i){return execFileSync('pdftotext',['-f',i,'-l',i,'-layout',pdf,'-'],{encoding:'utf8'});}
function npages(pdf){return +execFileSync('pdfinfo',[pdf],{encoding:'utf8'}).match(/Pages:\s+(\d+)/)[1];}
function mapa(pdf){
  const n=npages(pdf), op={}; let aut=0;
  for(let i=1;i<=n;i++){const t=txt(pdf,i).replace(/\s+/g,''); const m=t.match(/CAP[ÍI]TULO(\d\d)/i);
    if(m&&t.length<160) op[+m[1]]=i;}
  const ultimo=Math.max(...Object.keys(op).map(Number));
  for(let i=op[ultimo]+1;i<=n;i++){if(/Autorese conselheiros|Autorese\s*conselheiros/i.test(txt(pdf,i).replace(/[ \t]+/g,' ').replace(/\n/g,' ').replace(/Autores e/,'Autorese'))){aut=i;break;}}
  return {n,op,aut};
}
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{
  const u=decodeURIComponent(req.url.split('?')[0]); const f=path.join(SITE,u==='/'?'ebook.html':u);
  if(!f.startsWith(SITE)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end();}
  let body=fs.readFileSync(f);
  if(u==='/ebook.html'){ // sem a trava de login: o PDF é gerado fora da plataforma
    body=body.toString('utf8').replace(/<style id="pa-carregando">.*?<\/style>/,'').replace(/<script src="\.\.\/\.\.\/auth\.js"><\/script>\s*<script>.*?<\/script>/s,'');}
  res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});res.end(body);
});
(async()=>{
  await new Promise(r=>srv.listen(0,'127.0.0.1',r)); const BASE='http://127.0.0.1:'+srv.address().port;
  const b=await chromium.launch(); const p=await b.newPage();
  await p.goto(BASE+'/ebook.html'); await p.waitForLoadState('networkidle');
  await p.addStyleTag({url:BASE+'/pdf/pdf-cliente.css'});
  await p.emulateMedia({media:'print'});
  const info=await p.evaluate(()=>{
    document.querySelectorAll('.chapter-opener').forEach((o,i)=>{const d=document.createElement('div');d.className='big-num';d.textContent=String(i+1).padStart(2,'0');o.appendChild(d);});
    const grid=document.querySelector('.toc-grid');
    const it=document.createElement('div');it.className='toc-item';it.dataset.alvo='autores';
    it.innerHTML='<span class="toc-num">—</span><div><strong>Autores e conselheiros</strong><span>Quem escreveu e revisou o Padrão Ouro</span></div>';grid.appendChild(it);
    document.querySelectorAll('.toc-item').forEach(t=>{const s=document.createElement('span');s.className='toc-page';s.textContent='00';t.appendChild(s);});
    const caps=[...document.querySelectorAll('.chapter-opener')].map(o=>({num:o.querySelector('.chapter-num').textContent.replace(/\s*·.*/,'').replace(/Cap[íi]tulo\s*/i,''),titulo:o.querySelector('h2').textContent}));
    return {caps,titulo:document.title};
  });
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(1500);
  const f1=path.join(TMP,'pass1.pdf'); await p.pdf({...pdfOpts,path:f1});
  const m1=mapa(f1);
  const setNums=async(m)=>p.evaluate((m)=>{const items=[...document.querySelectorAll('.toc-item .toc-page')];
    for(let k=1;k<=9;k++) items[k-1].textContent=m.op[k]; items[9].textContent=m.aut;},m1);
  await setNums(m1);
  const f2=path.join(TMP,'base.pdf'); await p.pdf({...pdfOpts,path:f2});
  const m2=mapa(f2);
  if(JSON.stringify(m1)!==JSON.stringify(m2)) throw new Error('Paginação mudou entre as passagens: '+JSON.stringify([m1,m2]));
  // overlay (cabeçalho e rodapé)
  const caps=info.caps, N=m2.n;
  function capDe(i){let c=0;for(let k=1;k<=9;k++) if(m2.op[k]&&i>m2.op[k]) c=k; return c;}
  let pgs='';
  for(let i=1;i<=N;i++){
    const abertura=Object.values(m2.op).includes(i), capa=i===1, fim=i===N, titulo=i===2;
    let cab='';
    if(!(abertura||capa||fim||titulo)){
      let dir='';
      if(i>=m2.aut) dir='Autores e conselheiros'; else {const c=capDe(i); if(c) dir='Capítulo '+String(c).padStart(2,'0')+' · '+caps[c-1].titulo;}
      cab=`<div class="hd"><span>Padrão Ouro · 4ª edição</span><b>${dir}</b></div><div class="ft"><span>Padrão Ouro de Criação de Bezerras e Novilhas Leiteiras</span><b>${i}</b></div>`;
    }
    pgs+=`<div class="pg">${cab}</div>`;
  }
  const html=`<!doctype html><meta charset="utf-8"><style>
  @font-face{font-family:"PO Grotesk";font-weight:600;src:url(${BASE}/pdf/fonts/space-grotesk-latin-600-normal.woff2)}
  @font-face{font-family:"PO Inter";font-weight:400;src:url(${BASE}/pdf/fonts/inter-latin-400-normal.woff2)}
  @font-face{font-family:"PO Inter";font-weight:600;src:url(${BASE}/pdf/fonts/inter-latin-600-normal.woff2)}
  @page{size:A4;margin:0}html,body{margin:0;background:transparent}
  .pg{position:relative;width:210mm;height:296.6mm;overflow:hidden;break-after:page}.pg:last-child{break-after:auto}
  .hd,.ft{position:absolute;left:20mm;right:20mm;display:flex;justify-content:space-between;align-items:center;font-family:"PO Inter";font-size:7.4pt;letter-spacing:.06em;text-transform:uppercase;color:#5c6878}
  .hd{top:11mm;padding-bottom:2.6mm;border-bottom:.3mm solid #d7c36e}.hd b{color:#a58b2c;font-weight:600}
  .ft{bottom:10mm;padding-top:2.6mm;border-top:.3mm solid #d6e0ec;text-transform:none;letter-spacing:.02em}.ft b{font-family:"PO Grotesk";font-weight:600;font-size:9pt;color:#0d2c5c}
  </style>${pgs}`;
  await p.setContent(html,{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(500);
  const fo=path.join(TMP,'overlay.pdf'); await p.pdf({...pdfOpts,path:fo,printBackground:false});
  await b.close(); srv.close();
  fs.writeFileSync(path.join(TMP,'mapa.json'),JSON.stringify({...m2,caps}));
  execFileSync('python3',[path.join(__dirname,'finalizar.py'),f2,fo,path.join(TMP,'mapa.json'),OUT],{stdio:'inherit'});
  console.log('OK',OUT,N,'páginas');
})();

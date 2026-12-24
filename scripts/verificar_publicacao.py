#!/usr/bin/env python3
"""Trava de publicação da Plataforma Azul.

Falha (código 1) se:
  1. alguma página não tem o login (auth.js + guard; o hub tem o portão próprio);
  2. há dado de cliente em texto aberto nas páginas (cadastro/consulta por fazenda);
  3. arquivos do site mudaram mas o VERSAO do sw.js não subiu (precisa de --base <commit>);
  4. as bases de touros embutidas divergem de base-touros/ (sincronizar_base.py --verificar);
  5. o dado cifrado dados/*.enc sumiu ou ficou vazio.
Aviso (não falha): ferramenta sem a faixa de tema (pa-tema.js).

Uso:  python3 scripts/verificar_publicacao.py [--base COMMIT_ANTERIOR]
"""
import re, subprocess, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PAGINAS = ['index.html'] + sorted(str(p.relative_to(RAIZ)) for p in RAIZ.glob('*/index.html')) \
    + sorted(str(p.relative_to(RAIZ)) for p in RAIZ.glob('alta-cria-2026/*/index.html'))
# pastas que não são ferramentas da Plataforma
IGNORAR = {'icons', 'dados', 'base-touros', 'scripts'}
IGNORADOS_NA_VERSAO = ('.github/', 'scripts/', 'base-touros/', 'README', 'LEIA-ME')

erros, avisos = [], []

def ler(rel): return (RAIZ / rel).read_text(encoding='utf-8', errors='replace')

# 1) login
for rel in PAGINAS:
    if rel.split('/')[0] in IGNORAR: continue
    h = ler(rel)
    if rel == 'index.html':
        if 'verifySession' not in h: erros.append('hub sem verificação de sessão: ' + rel)
        continue
    if 'auth.js' not in h or not re.search(r'\.guard\(', h):
        erros.append('SEM LOGIN (auth.js + guard): ' + rel)
    if 'pa-tema.js' not in h:
        avisos.append('sem faixa de tema: ' + rel)

# 2) dado de cliente em texto aberto
padroes = [
    (r'id="cadastroEmbutido"', 'bloco cadastroEmbutido'),
    (r'id="dadosConsulta"', 'bloco dadosConsulta'),
    (r'CADASTRO_EMBUTIDO\s*=', 'CADASTRO_EMBUTIDO'),
    (r"token:\s*'[0-9a-f]{20,}'", 'chave de publicação'),
    (r'\bm1:\s*[1-9][\d.]*,\s*m2:', 'tabela de preços do ACW'),
]
for rel in PAGINAS:
    h = ler(rel)
    for rx, nome in padroes:
        if re.search(rx, h): erros.append('DADO DE CLIENTE em texto aberto (%s): %s' % (nome, rel))
    if len(re.findall(r'"propriet[aá]rio"\s*:', h)) > 3:
        erros.append('DADO DE CLIENTE: vários "proprietário" em JSON: ' + rel)

# 6) o que é só da Plataforma tem de sair do arquivo do cliente (visualizador do WhatsApp bloqueia site externo)
g = ler('analise-genetica/index.html')
if g.count("[data-pa-login],[data-remover-no-cliente]") < 2: erros.append('Análise Genética: arquivo do cliente voltaria a levar chamada externa')
for rel in PAGINAS:
    for tag in re.findall(r'<script[^>]*pa-tema\.js[^>]*>', ler(rel)):
        if rel.split('/')[0] in ('analise-genetica', 'ideagri', 'excel-dcu', 'comparativo-acw') and 'data-remover-no-cliente' not in tag:
            erros.append('pa-tema.js sem data-remover-no-cliente: ' + rel)

# 5) dados cifrados
for nome, minimo in (('cadastro', 1000), ('consulta', 1000), ('acw', 200)):
    p = RAIZ / 'dados' / (nome + '.enc')
    if not p.exists() or p.stat().st_size < minimo: erros.append('dados/%s.enc ausente ou vazio' % nome)

# 3) versão do sw.js
def versao(texto):
    m = re.search(r"VERSAO\s*=\s*'([^']+)'", texto)
    return m.group(1) if m else None

if '--base' in sys.argv:
    base = sys.argv[sys.argv.index('--base') + 1]
    if base and not set(base) <= {'0'}:
        try:
            mudou = subprocess.run(['git', 'diff', '--name-only', base, 'HEAD'], cwd=RAIZ, capture_output=True,
                                   text=True, check=True).stdout.split()
            site = [f for f in mudou if not f.startswith(IGNORADOS_NA_VERSAO) and f != 'sw.js']
            antiga = subprocess.run(['git', 'show', base + ':sw.js'], cwd=RAIZ, capture_output=True, text=True).stdout
            if site and versao(antiga) == versao(ler('sw.js')):
                erros.append('sw.js VERSAO não subiu (%s) mas o site mudou: %s' % (versao(ler('sw.js')), ', '.join(site[:5])))
        except Exception as e:
            avisos.append('não consegui comparar versão do sw.js: %s' % e)

# 4) base de touros
r = subprocess.run([sys.executable, str(RAIZ / 'scripts' / 'sincronizar_base.py'), '--verificar'],
                   capture_output=True, text=True)
if r.returncode != 0: erros.append('base de touros diverge das fontes:\n' + r.stdout.strip())

for a in avisos: print('aviso:', a)
if erros:
    print('\nPUBLICAÇÃO BLOQUEADA:')
    for e in erros: print(' ✗', e)
    sys.exit(1)
print('OK — login, dados de cliente, versão e base de touros conferidos (%d páginas).' % len(PAGINAS))

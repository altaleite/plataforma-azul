#!/usr/bin/env python3
"""Base de touros da Plataforma Azul — fonte única.

Fontes (editar só aqui):
  base-touros/alta.json     touros Alta (31 colunas) -> Análise Genética e Padronizador NAAB
  base-touros/mercado.json  todas as centrais (leite, PL, DPR, UDC) -> Monetização

Uso:
  python3 scripts/sincronizar_base.py              copia as fontes para as ferramentas
  python3 scripts/sincronizar_base.py --verificar  só confere; sai com erro (1) se algo diverge
"""
import json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ALTA = RAIZ / 'base-touros' / 'alta.json'
MERC = RAIZ / 'base-touros' / 'mercado.json'

def ler(p): return p.read_text(encoding='utf-8')

def bloco_alta(html):
    ini = '<script id="bullsearch-base" type="application/json">'
    a = html.index(ini) + len(ini)
    return a, html.index('</script>', a)

def bloco_mercado(html):
    ini = 'window.ALTA_ECON_PROOF="'
    a = html.index(ini)
    fim = ';</script>'
    return a, html.index(fim, a)

def texto_mercado(m):
    return ('window.ALTA_ECON_PROOF="%s";window.ALTA_ECON_BULLS_RAW=%s'
            % (m['proof'], json.dumps(m['rows'], separators=(',', ':'), ensure_ascii=False)))

def main():
    so_verificar = '--verificar' in sys.argv
    alta_txt = ler(ALTA)
    alta = json.loads(alta_txt)
    merc = json.loads(ler(MERC))
    erros, feitos = [], []

    # coerência entre as duas fontes
    if alta['version'] != merc['proof']:
        erros.append('versão da prova difere: alta=%s mercado=%s' % (alta['version'], merc['proof']))
    col = {c: i for i, c in enumerate(alta['columns'])}
    por_naab = {r[1]: r for r in merc['rows']}
    div = 0
    for r in alta['rows']:
        if r[col['Proof']] != alta['version']:
            continue  # touros antigos mantidos fora do export não entram na comparação
        y = por_naab.get(r[0])
        if y and (r[col['Milk']], r[col['PL']], r[col['DPR']], r[col['UDC']]) != tuple(y[3:7]):
            div += 1
    if div:
        erros.append('%d touros com valores diferentes entre alta.json e mercado.json' % div)

    alvos = [('analise-genetica/index.html', 'alta'), ('padronizador-naab/index.html', 'alta'),
             ('monetizacao/index.html', 'mercado')]
    for rel, tipo in alvos:
        p = RAIZ / rel
        html = ler(p)
        a, b = bloco_alta(html) if tipo == 'alta' else bloco_mercado(html)
        novo = alta_txt if tipo == 'alta' else texto_mercado(merc)
        if html[a:b] == novo:
            feitos.append('ok      ' + rel)
            continue
        if so_verificar:
            erros.append('DIVERGE ' + rel)
        else:
            p.write_text(html[:a] + novo + html[b:], encoding='utf-8', newline='')
            feitos.append('gravado ' + rel)

    print('\n'.join(feitos))
    print('prova %s · alta %d touros · mercado %d touros' % (alta['version'], len(alta['rows']), len(merc['rows'])))
    if erros:
        print('\nERROS:\n - ' + '\n - '.join(erros))
        sys.exit(1)

if __name__ == '__main__':
    main()

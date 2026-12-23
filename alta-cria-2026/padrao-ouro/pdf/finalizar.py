import sys, json
from pypdf import PdfReader, PdfWriter
base,over,mapa,out=sys.argv[1:5]
m=json.load(open(mapa))
b=PdfReader(base); o=PdfReader(over)
assert len(b.pages)==len(o.pages),(len(b.pages),len(o.pages))
w=PdfWriter()
for i,pg in enumerate(b.pages):
    pg.merge_page(o.pages[i]); w.add_page(pg)
w.add_outline_item('Capa',0); w.add_outline_item('Sumário',3)
for k,c in enumerate(m['caps'],1):
    w.add_outline_item('%02d · %s'%(k,c['titulo']),m['op'][str(k)]-1)
w.add_outline_item('Autores e conselheiros',m['aut']-1)
w.add_metadata({'/Title':'Padrão Ouro de Criação de Bezerras e Novilhas Leiteiras — 4ª edição, 2026','/Author':'Alta Genetics · Padrão Ouro','/Subject':'Referência técnica para criação de bezerras e novilhas leiteiras','/Keywords':'Padrão Ouro, bezerras, novilhas, colostragem, nutrição, Alta CRIA'})
w.page_mode='/UseOutlines'
w.compress_identical_objects()
w.write(out)

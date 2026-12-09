# PDF padronizado do Padrão Ouro

O arquivo `../Padrao-Ouro-2026.pdf` é o PDF que o cliente baixa pelo site (botões "Baixar PDF").
Ele é gerado a partir do e-book (`../ebook.html` + `../content.js`), então **sempre que o conteúdo do
Padrão Ouro mudar, gere o PDF de novo**:

    node pdf/gerar_pdf.js . Padrao-Ouro-2026.pdf     (rodar dentro da pasta padrao-ouro)

Requisitos: Node com `playwright` (Chromium), `pdftotext`/`pdfinfo` (poppler) e Python 3 com `pypdf`.
Se o playwright não estiver no caminho padrão, informe: `PW_PATH=/caminho/para/playwright node ...`

O que o gerador faz: aplica `pdf-cliente.css` (layout próprio para impressão, fontes Inter e Space Grotesk
embutidas em `fonts/`), monta o sumário com número de página, coloca cabeçalho e rodapé por capítulo,
cria os marcadores (índice lateral do leitor de PDF) e grava título e autor no arquivo.

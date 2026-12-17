# Base de touros — fonte única

Edite **só** estes dois arquivos; as ferramentas recebem cópia pelo script.

| Arquivo | Conteúdo | Vai para |
|---|---|---|
| `alta.json` | touros Alta, 31 colunas (HO e JE) | Análise Genética, Padronizador NAAB |
| `mercado.json` | todas as centrais, Holandês (leite, PL, DPR, UDC) | Monetização |

Atualizar após uma nova prova:
1. Gerar/atualizar `alta.json` e `mercado.json` a partir dos exports.
2. `python3 scripts/sincronizar_base.py` — copia para as três ferramentas.
3. `python3 scripts/sincronizar_base.py --verificar` — confere (deve terminar sem erro).
4. Subir o número da versão em `sw.js` e publicar.

Fora desta fonte (bases próprias): Endogamia (pedigree), lista ABCBRH e listas NAAB do Padronizador.

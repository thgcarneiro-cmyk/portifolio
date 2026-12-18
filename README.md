# Portfólio · Torre de Controle Logística (Inbound)

Sete painéis que eu criei em **Google Apps Script** e uso na célula de recebimento (inbound) de uma Torre de Controle logística. Recriei todos com a empresa fictícia **Control Tower** e dados inventados, para que qualquer pessoa possa usar os painéis no navegador.

**▶ Acesse:** https://thgcarneiro-cmyk.github.io/portfolio/

## Painéis

| Painel | Para que serve |
|---|---|
| [Dashboard de Agendamento](demos/agendamento/) | Calendário de entregas, no-show, reagendamentos, abastecimento da Fábrica Matriz e documentos pendentes |
| [Auditoria de Cargas](demos/auditoria/) | Pontualidade de liberação (48 horas úteis), ranking por CD e notas com check-in sem carga |
| [Quadro de Tarefas](demos/tarefas/) | Pendências da Torre com dono, prazo e rotina diária |
| [Devoluções à Fábrica Matriz](demos/devolucoes/) | Coleta, CT-e e ingresso das notas devolvidas, com inconsistências e comunicados |
| [Equipamentos](demos/equipamentos/) | Termos de responsabilidade de coletores, chamados de manutenção e duplicidades |
| [Gerador de E-mail](demos/gerador/) | Lê vouchers em PDF e monta a resposta para a transportadora |
| [Catálogo de E-mails](demos/catalogo/) | Contatos dos CDs por função, com validação e log de alterações |

Há também a página de [processos](processos/): o fluxo de recebimento em BPMN, os POPs transformados em regras e o PDCA.

## Como funciona a demonstração

- Os painéis originais conversam com um servidor Apps Script (`google.script.run`). Aqui, `shared/mock-gas.js` e o `backend.js` de cada painel simulam esse servidor no navegador.
- Os dados são gerados com semente fixa e datas relativas ao dia da visita. O que o visitante altera fica no `localStorage`, e o botão **Resetar demo** limpa tudo.
- Só o painel de Equipamentos pede senha (perfis de gestor e Torre). Senha de demonstração: `demo123`.
- Bibliotecas incluídas no projeto, sem CDN: [pdf.js](https://mozilla.github.io/pdf.js/) (Apache 2.0) e [SheetJS](https://sheetjs.com/) (Apache 2.0), em `shared/vendor/`.

## Privacidade

Nenhum dado real foi publicado: empresa, CDs, fornecedores, transportadoras, pessoas, notas e CNPJs são fictícios. O script `tools/scan_proibidos.py` verifica o repositório antes de cada publicação.

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

O leitor de PDF do gerador precisa que a página seja servida por HTTP. Abrir o arquivo direto do disco não funciona.

---
Desenvolvido com apoio de IA: eu defini as regras de negócio e os fluxos, revisei e testei o código.

# Simulador de Hora Extra na 5x2 — Dani Sincera

Ferramenta educativa, 100% no navegador, sem coleta de dados.

## Fórmula

`salário mensal ÷ divisor × (1 + adicional) × horas extras no mês`

O arredondamento é feito só na exibição, em reais com duas casas (pt-BR).

## Divisores (legislação vigente)

| Divisor | Jornada | Vigência |
|--------:|---------|----------|
| 220 | 44h | até 15/12/2026 |
| 210 | 42h | a partir de 16/12/2026 |
| 200 | 40h | a partir de 16/12/2027 |

Fontes: EC 141/2026, Decreto 13.173/2026 (art. 5º), Portaria MTE 2.041/2026. Prevalece a norma coletiva mais favorável. O adicional mínimo é 50% (CF, art. 7º, XVI).

Simulação simplificada: sem reflexos, outras parcelas remuneratórias ou particularidades contratuais. Não é parecer, não é canal oficial do governo e não incentiva processo.

## Testes

```bash
node testar.mjs
```

## Publicação

Página estática. Envie `index.html`, `estilos.css`, `calculos.js`, `app.js` e `avatar.jpg` para um host estático (GitHub Pages, Netlify, Cloudflare Pages, etc.).

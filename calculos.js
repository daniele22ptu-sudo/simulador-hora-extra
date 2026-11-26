/**
 * Cálculo da simulação simplificada de hora extra na escala 5x2.
 * Fórmula: salário ÷ divisor × (1 + adicional) × horas.
 * O arredondamento é feito só na exibição (2 casas, pt-BR).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.DaniSinceraCalculos = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var ADICIONAL_MINIMO = 50;

  var DIVISORES = [
    {
      divisor: 220,
      jornada: "44h semanais",
      vigencia: "Até 15 de dezembro de 2026",
    },
    {
      divisor: 210,
      jornada: "42h semanais",
      vigencia: "A partir de 16 de dezembro de 2026",
    },
    {
      divisor: 200,
      jornada: "40h semanais",
      vigencia: "A partir de 16 de dezembro de 2027",
    },
  ];

  function parseBRNumber(input) {
    if (input == null) return null;
    var s = String(input).trim();
    if (!s) return null;
    s = s.replace(/R\$\s?/gi, "").replace(/\s/g, "");
    if (!s) return null;

    var hasComma = s.indexOf(",") !== -1;
    var hasDot = s.indexOf(".") !== -1;

    if (hasComma && hasDot) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else if (hasComma) {
      s = s.replace(",", ".");
    } else if (hasDot) {
      var parts = s.split(".");
      var last = parts[parts.length - 1];
      if (parts.length > 2) {
        s = parts.join("");
      } else if (last.length === 3) {
        s = parts.join("");
      }
      // one dot and 1–2 digits: treat as decimal (e.g. 5000.50)
    }

    if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null;
    var n = Number(s);
    if (!Number.isFinite(n)) return null;
    return n;
  }

  function formatBRL(value) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  function formatPercentual(value) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  function formatHoras(value) {
    if (!Number.isFinite(value)) return "—";
    return new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  function mascararMoeda(texto) {
    var s = String(texto).replace(/[^\d,]/g, "");
    if (!s) return "";
    var parts = s.split(",");
    var inteiro = parts[0].replace(/^0+(?=\d)/, "");
    inteiro = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    if (parts.length > 1) {
      return inteiro + "," + parts.slice(1).join("").slice(0, 2);
    }
    return inteiro;
  }

  function validarEntradas(salario, adicionalPct, horas) {
    if (salario == null || !Number.isFinite(salario)) {
      return { ok: false, codigo: "salario-invalido", mensagem: "Informe um salário mensal válido." };
    }
    if (salario <= 0) {
      return { ok: false, codigo: "salario-invalido", mensagem: "Informe um salário mensal maior do que zero." };
    }
    if (adicionalPct == null || !Number.isFinite(adicionalPct)) {
      return { ok: false, codigo: "adicional-invalido", mensagem: "Informe o adicional de hora extra." };
    }
    if (adicionalPct < ADICIONAL_MINIMO) {
      return {
        ok: false,
        codigo: "adicional-minimo",
        mensagem: "O adicional mínimo constitucional é de 50% (CF, art. 7º, XVI).",
      };
    }
    if (horas == null || !Number.isFinite(horas)) {
      return { ok: false, codigo: "horas-invalido", mensagem: "Informe a quantidade de horas extras do mês." };
    }
    if (horas < 0) {
      return { ok: false, codigo: "horas-invalido", mensagem: "A quantidade de horas extras não pode ser negativa." };
    }
    return { ok: true };
  }

  function calcular(salario, adicionalPct, horas) {
    var validacao = validarEntradas(salario, adicionalPct, horas);
    if (!validacao.ok) {
      return {
        ok: false,
        erro: validacao,
        linhas: null,
        diferenca210: null,
        diferenca200: null,
      };
    }

    var fator = 1 + adicionalPct / 100;
    var linhas = {};
    var i;
    for (i = 0; i < DIVISORES.length; i++) {
      var meta = DIVISORES[i];
      var horaNormal = salario / meta.divisor;
      var horaExtra = horaNormal * fator;
      var total = horaExtra * horas;
      linhas[meta.divisor] = {
        divisor: meta.divisor,
        jornada: meta.jornada,
        vigencia: meta.vigencia,
        horaNormal: horaNormal,
        horaExtra: horaExtra,
        total: total,
        diffVs220: 0,
      };
    }

    var total220 = linhas[220].total;
    for (i = 0; i < DIVISORES.length; i++) {
      var d = DIVISORES[i].divisor;
      linhas[d].diffVs220 = linhas[d].total - total220;
    }

    return {
      ok: true,
      erro: null,
      linhas: linhas,
      diferenca210: linhas[210].diffVs220,
      diferenca200: linhas[200].diffVs220,
    };
  }

  function formatarResultado(resultado) {
    if (!resultado || !resultado.ok) {
      return {
        ok: false,
        mensagem: resultado && resultado.erro ? resultado.erro.mensagem : "Preencha os campos para simular.",
        linhas: {
          220: { horaNormal: "—", horaExtra: "—", total: "—", diffVs220: "—" },
          210: { horaNormal: "—", horaExtra: "—", total: "—", diffVs220: "—" },
          200: { horaNormal: "—", horaExtra: "—", total: "—", diffVs220: "—" },
        },
        diferenca210: "—",
        diferenca200: "—",
      };
    }

    function linha(item) {
      var diff = item.diffVs220;
      var diffTexto = "—";
      if (diff > 0) diffTexto = "+ " + formatBRL(diff);
      else if (diff < 0) diffTexto = formatBRL(diff);
      else diffTexto = formatBRL(0);
      return {
        horaNormal: formatBRL(item.horaNormal),
        horaExtra: formatBRL(item.horaExtra),
        total: formatBRL(item.total),
        diffVs220: diffTexto,
      };
    }

    return {
      ok: true,
      mensagem: "",
      linhas: {
        220: linha(resultado.linhas[220]),
        210: linha(resultado.linhas[210]),
        200: linha(resultado.linhas[200]),
      },
      diferenca210: formatBRL(resultado.diferenca210),
      diferenca200: formatBRL(resultado.diferenca200),
    };
  }

  return {
    ADICIONAL_MINIMO: ADICIONAL_MINIMO,
    DIVISORES: DIVISORES,
    parseBRNumber: parseBRNumber,
    formatBRL: formatBRL,
    formatPercentual: formatPercentual,
    formatHoras: formatHoras,
    mascararMoeda: mascararMoeda,
    validarEntradas: validarEntradas,
    calcular: calcular,
    formatarResultado: formatarResultado,
  };
});

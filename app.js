(function () {
  "use strict";

  var C = window.DaniSinceraCalculos;
  if (!C) return;

  var form = document.getElementById("simulador");
  var salarioEl = document.getElementById("salario");
  var adicionalEl = document.getElementById("adicional");
  var horasEl = document.getElementById("horas");
  var statusEl = document.getElementById("status");
  var campoSalario = document.getElementById("campo-salario");
  var campoAdicional = document.getElementById("campo-adicional");
  var campoHoras = document.getElementById("campo-horas");

  function $(id) { return document.getElementById(id); }

  function preencher(formatado) {
    var divisores = [220, 210, 200];
    for (var i = 0; i < divisores.length; i++) {
      var d = divisores[i];
      var linha = formatado.linhas[d];
      $("hora-normal-" + d).textContent = linha.horaNormal;
      $("hora-extra-" + d).textContent = linha.horaExtra;
      $("total-" + d).textContent = linha.total;
      $("diff-" + d).textContent = linha.diffVs220;
    }
    $("diferenca-200").textContent = formatado.diferenca200;
    $("diferenca-210").textContent = formatado.diferenca210;
  }

  function limparErros() {
    campoSalario.classList.remove("erro");
    campoAdicional.classList.remove("erro");
    campoHoras.classList.remove("erro");
  }

  function atualizar() {
    var salarioBruto = salarioEl.value;
    var adicionalBruto = adicionalEl.value;
    var horasBruto = horasEl.value;

    var salario = C.parseBRNumber(salarioBruto);
    var adicional = C.parseBRNumber(adicionalBruto);
    var horas = C.parseBRNumber(horasBruto);

    var vazio = !String(salarioBruto).trim() || !String(adicionalBruto).trim() || !String(horasBruto).trim();
    var resultado;

    if (vazio && (salario == null || adicional == null || horas == null)) {
      resultado = { ok: false, erro: { codigo: "vazio", mensagem: "Preencha os campos para simular." } };
    } else {
      resultado = C.calcular(salario, adicional, horas);
    }

    var formatado = C.formatarResultado(resultado);
    preencher(formatado);
    limparErros();

    if (!resultado.ok) {
      statusEl.textContent = formatado.mensagem;
      var codigo = resultado.erro && resultado.erro.codigo;
      if (codigo && codigo.indexOf("salario") === 0) campoSalario.classList.add("erro");
      if (codigo && codigo.indexOf("adicional") === 0) campoAdicional.classList.add("erro");
      if (codigo && codigo.indexOf("horas") === 0) campoHoras.classList.add("erro");
    } else {
      statusEl.textContent = "";
    }
  }

  salarioEl.addEventListener("input", function () {
    var inicio = salarioEl.selectionStart;
    var antes = salarioEl.value;
    var mascarado = C.mascararMoeda(antes);
    if (mascarado !== antes) {
      salarioEl.value = mascarado;
      try {
        var delta = mascarado.length - antes.length;
        salarioEl.setSelectionRange(inicio + delta, inicio + delta);
      } catch (e) {}
    }
    atualizar();
  });

  salarioEl.addEventListener("blur", function () {
    var n = C.parseBRNumber(salarioEl.value);
    if (n != null && n > 0) {
      salarioEl.value = C.formatBRL(n).replace(/^R\$\s?/, "");
    }
    atualizar();
  });

  adicionalEl.addEventListener("input", atualizar);
  horasEl.addEventListener("input", atualizar);
  adicionalEl.addEventListener("blur", atualizar);
  horasEl.addEventListener("blur", atualizar);

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    atualizar();
  });

  function lerQuery() {
    var params = new URLSearchParams(window.location.search);
    var s = params.get("salario");
    var a = params.get("adicional");
    var h = params.get("horas");
    if (s) {
      var sn = C.parseBRNumber(s);
      if (sn != null) salarioEl.value = C.formatBRL(sn).replace(/^R\$\s?/, "");
    }
    if (a) {
      var an = C.parseBRNumber(a);
      if (an != null) adicionalEl.value = String(an);
    }
    if (h) {
      var hn = C.parseBRNumber(h);
      if (hn != null) horasEl.value = String(hn);
    }
  }

  lerQuery();
  atualizar();
})();

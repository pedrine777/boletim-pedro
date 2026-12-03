// Configuração fixa do estudante (Turma 9C, Chamada 28)
const CONFIG_ALUNO = {
  turma: "9C",
  numeroChamada: 28,
  apiUrl: "https://profbt.com.br"
};

// Guarda o PIN apenas em memória durante a sessão atual
let pinSessao = "";

// Controla se a tabela está em modo de edição e qual lista está ativa
let modoEdicao = false;
let listaDisciplinasAtiva = [];

// ARRAY de OBJETOS contendo os dados brutos fictícios do 9º Ano (usado se a API ainda não tiver dados salvos)
const dadosBoletim = [
  { disciplina: "Língua Portuguesa", tri1: 78, tri2: "8,2", tri3: 8.6, faltas: [2, 2, 1] },
  { disciplina: "Matemática", tri1: 55, tri2: "5,4", tri3: null, faltas: [3, 2, 2] },
  { disciplina: "Ciências", tri1: 84, tri2: 7.9, tri3: "8,3", faltas: [1, 1, 1] },
  { disciplina: "História", tri1: "7,1", tri2: 82, tri3: null, faltas: [1, 2, 1] },
  { disciplina: "Geografia", tri1: 69, tri2: "7,5", tri3: 7.8, faltas: [0, 1, 1] },
  { disciplina: "Língua Inglesa", tri1: 88, tri2: 8.4, tri3: null, faltas: [1, 0, 1] },
  { disciplina: "Arte", tri1: "9,2", tri2: 87, tri3: 9.0, faltas: [1, 1, 0] },
  { disciplina: "Educação Física", tri1: 96, tri2: "9,3", tri3: null, faltas: [0, 1, 0] },
  { disciplina: "Educação Digital", tri1: 91, tri2: 8.9, tri3: "9,4", faltas: [1, 1, 0] },
  { disciplina: "Educação Financeira", tri1: 76, tri2: "7,2", tri3: null, faltas: [1, 1, 1] },
  { disciplina: "Rec. Aprend. Matemática", tri1: 58, tri2: "5,9", tri3: 6.2, faltas: [2, 2, 1] },
  { disciplina: "Leitura Rec. Aprend. Lingua Portuguesa", tri1: 72, tri2: "7,6", tri3: null, faltas: [2, 1, 1] },
  { disciplina: "Pensamento Lógico", tri1: 49, tri2: 5.5, tri3: "5,8", faltas: [2, 2, 2] },
  { disciplina: "Literatura Arte e Movimento", tri1: "8,0", tri2: 84, tri3: null, faltas: [1, 1, 0] },
  { disciplina: "Práticas Experimentais", tri1: 64, tri2: "6,6", tri3: 7.0, faltas: [1, 1, 1] }
];

// FUNÇÃO para padronizar notas antigas do projeto na escala de 0 a 10
function normalizarNota(valor) {
  if (valor === null || valor === undefined || valor === "") {
    return null;
  }

  const textoLimpo = String(valor).trim().replace(",", ".");
  const numero = Number(textoLimpo);

  if (isNaN(numero) || numero < 0) {
    return null;
  }

  if (numero <= 10) {
    return numero;
  }

  if (numero <= 100) {
    return numero / 10;
  }

  return null;
}

// Formata o número com 1 casa decimal e vírgula (ex: 8.2 -> "8,2")
function formatarNotaTexto(nota) {
  if (nota === null) {
    return "Ainda não lançada";
  }
  return nota.toFixed(1).replace(".", ",");
}

// Formata a nota para preencher o campo de edição (ex: 8.2 -> "8,2" ou "" se null)
function formatarNotaInput(nota) {
  if (nota === null || nota === undefined) {
    return "";
  }
  return Number(nota).toFixed(1).replace(".", ",");
}

// Valida estritamente a nota digitada pelo aluno no editor (somente 0 a 10 ou vazio)
function validarNotaEditor(texto) {
  const limpo = String(texto).trim();

  if (limpo === "") {
    return { valido: true, valor: null };
  }

  if (!/^\d+([.,]\d+)?$/.test(limpo)) {
    return { valido: false, valor: null };
  }

  const numero = Number(limpo.replace(",", "."));

  if (isNaN(numero) || numero < 0 || numero > 10) {
    return { valido: false, valor: null };
  }

  return { valido: true, valor: numero };
}

// Valida estritamente as faltas digitadas pelo aluno no editor (inteiro >= 0, não vazio)
function validarFaltaEditor(texto) {
  const limpo = String(texto).trim();

  if (limpo === "" || !/^\d+$/.test(limpo)) {
    return { valido: false, valor: null };
  }

  const numero = Number(limpo);

  if (!Number.isInteger(numero) || numero < 0) {
    return { valido: false, valor: null };
  }

  return { valido: true, valor: numero };
}

// Calcula a média usando apenas as notas disponíveis
function calcularMedia(notas) {
  let soma = 0;
  let quantidade = 0;

  notas.forEach(function (nota) {
    if (nota !== null) {
      soma += nota;
      quantidade++;
    }
  });

  if (quantidade === 0) {
    return null;
  }

  return soma / quantidade;
}

// Soma as faltas dos trimestres de uma disciplina
function somarFaltas(listaFaltas) {
  let total = 0;
  listaFaltas.forEach(function (falta) {
    total += Number(falta) || 0;
  });
  return total;
}

// Define o texto e a cor da situação com base na média mínima 6,0
function obterSituacao(media) {
  if (media === null) {
    return { texto: "Nota ainda não disponível", classe: "status-indisponivel" };
  }
  if (media >= 6.0) {
    return { texto: "Bom desempenho", classe: "status-bom" };
  }
  return { texto: "Atenção", classe: "status-atencao" };
}

// Exibe mensagens de feedback na tela
function exibirMensagem(elementoId, texto, tipo) {
  const elemento = document.getElementById(elementoId);
  elemento.textContent = texto;
  elemento.className = "mensagem-status";
  if (tipo) {
    elemento.classList.add("msg-" + tipo);
  }
}

// Prepara a lista de disciplinas normalizando dados locais antigos ou dados da API
function prepararDisciplinas(listaBruta, veioDaApi) {
  return listaBruta.map(function (item) {
    const faltasOriginais = Array.isArray(item.faltas) ? item.faltas :;
    return {
      disciplina: String(item.disciplina || ""),
      tri1: veioDaApi ? (item.tri1 === null || item.tri1 === undefined ? null : Number(item.tri1)) : normalizarNota(item.tri1),
      tri2: veioDaApi ? (item.tri2 === null || item.tri2 === undefined ? null : Number(item.tri2)) : normalizarNota(item.tri2),
      tri3: veioDaApi ? (item.tri3 === null || item.tri3 === undefined ? null : Number(item.tri3)) : normalizarNota(item.tri3),
      faltas: [
        Number(faltasOriginais[0]) || 0,
        Number(faltasOriginais[1]) || 0,
        Number(faltasOriginais[2]) || 0
      ]
    };
  });
}

// Limpa os cards antes de recalcular para evitar valores antigos
function limparCards() {
  document.getElementById("media-geral").textContent = "—";
  document.getElementById("total-faltas").textContent = "—";
  document.getElementById("qtd-bom").textContent = "—";
  document.getElementById("qtd-atencao").textContent = "—";
}

// Cria uma célula de nota (texto normal ou input no modo de edição)
function criarCelulaNota(valorNota, campoNome, indiceDisciplina) {
  const td = document.createElement("td");

  if (!modoEdicao) {
    if (valorNota === null) {
      const span = document.createElement("span");
      span.className = "nota-ausente";
      span.textContent = "Ainda não lançada";
      td.appendChild(span);
    } else {
      td.textContent = formatarNotaTexto(valorNota);
    }
    return td;
  }

  const input = document.createElement("input");
  input.type = "text";
  input.className = "input-edicao";
  input.value = formatarNotaInput(valorNota);
  input.placeholder = "0 a 10";
  input.dataset.indice = String(indiceDisciplina);
  input.dataset.campo = campoNome;
  td.appendChild(input);

  return td;
}

// Cria a célula de faltas (total somado ou 3 inputs dos trimestres na edição)
function criarCelulaFaltas(listaFaltas, indiceDisciplina) {
  const td = document.createElement("td");

  if (!modoEdicao) {
    td.textContent = String(somarFaltas(listaFaltas));
    return td;
  }

  const grupo = document.createElement("div");
  grupo.className = "grupo-faltas-edicao";

  [0, 1, 2].forEach(function (triIndex) {
    const input = document.createElement("input");
    input.type = "text";
    input.className = "input-edicao";
    input.value = String(listaFaltas[triIndex]);
    input.title = (triIndex + 1) + "º Trimestre";
    input.dataset.indice = String(indiceDisciplina);
    input.dataset.faltaTri = String(triIndex);
    grupo.appendChild(input);
  });

  td.appendChild(grupo);
  return td;
}

// Função principal que preenche a tabela e os cards usando o DOM com segurança
function carregarBoletim() {
  const corpoTabela = document.getElementById("tabela-corpo");
  corpoTabela.innerHTML = "";
  limparCards();

  let somaMediasGerais = 0;
  let totalDisciplinasComMedia = 0;
  let totalFaltasGeral = 0;
  let qtdBomDesempenho = 0;
  let qtdAtencao = 0;

  listaDisciplinasAtiva.forEach(function (item, indice) {
    const media = calcularMedia([item.tri1, item.tri2, item.tri3]);
    const faltasDisciplina = somarFaltas(item.faltas);
    const situacao = obterSituacao(media);

    totalFaltasGeral += faltasDisciplina;

    if (media !== null) {
      somaMediasGerais += media;
      totalDisciplinasComMedia++;

      if (media >= 6.0) {
        qtdBomDesempenho++;
      } else {
        qtdAtencao++;
      }
    }

    const linha = document.createElement("tr");

    // Coluna Disciplina (usando textContent para segurança do DOM)
    const tdDisciplina = document.createElement("td");
    const strongDisciplina = document.createElement("strong");
    strongDisciplina.textContent = item.disciplina;
    tdDisciplina.appendChild(strongDisciplina);
    linha.appendChild(tdDisciplina);

    // Colunas 1º, 2º e 3º Trimestres
    linha.appendChild(criarCelulaNota(item.tri1, "tri1", indice));
    linha.appendChild(criarCelulaNota(item.tri2, "tri2", indice));
    linha.appendChild(criarCelulaNota(item.tri3, "tri3", indice));

    // Coluna Média
    const tdMedia = document.createElement("td");
    const strongMedia = document.createElement("strong");
    strongMedia.textContent = media !== null ? media.toFixed(1).replace(".", ",") : "—";
    tdMedia.appendChild(strongMedia);
    linha.appendChild(tdMedia);

    // Coluna Faltas
    linha.appendChild(criarCelulaFaltas(item.faltas, indice));

    // Coluna Situação
    const tdSituacao = document.createElement("td");
    const spanStatus = document.createElement("span");
    spanStatus.className = "status " + situacao.classe;
    spanStatus.textContent = situacao.texto;
    tdSituacao.appendChild(spanStatus);
    linha.appendChild(tdSituacao);

    corpoTabela.appendChild(linha);
  });

  // Atualiza os valores dos cards no topo da página
  const mediaGeralFinal = totalDisciplinasComMedia > 0

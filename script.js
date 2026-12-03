// ARRAY de OBJETOS contendo os dados brutos fictícios do 9º Ano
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

// FUNÇÃO para padronizar notas na escala de 0 a 10
function normalizarNota(valor) {
  // IF verifica se a nota está vazia ou não foi lançada
  if (valor === null || valor === undefined || valor === "") {
    return null;
  }

  // Troca vírgula por ponto e converte para número
  const textoLimpo = String(valor).trim().replace(",", ".");
  const numero = Number(textoLimpo);

  // Ignora textos inválidos ou números negativos
  if (isNaN(numero) || numero < 0) {
    return null;
  }

  // Notas entre 0 e 10 permanecem iguais
  if (numero <= 10) {
    return numero;
  }

  // Notas de 10.1 até 100 são divididas por 10 (ex: 82 vira 8.2)
  if (numero <= 100) {
    return numero / 10;
  }

  // Valores acima de 100 são inválidos
  return null;
}

// Formata o número com 1 casa decimal e vírgula (ex: 8.2 -> "8,2")
function formatarNota(nota) {
  if (nota === null) {
    return '<span class="nota-ausente">Ainda não lançada</span>';
  }
  return nota.toFixed(1).replace(".", ",");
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
    total += falta;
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

// Função principal que preenche a tabela e os cards usando o DOM
function carregarBoletim() {
  const corpoTabela = document.getElementById("tabela-corpo");
  corpoTabela.innerHTML = "";

  let somaMediasGerais = 0;
  let totalDisciplinasComMedia = 0;
  let totalFaltasGeral = 0;
  let qtdBomDesempenho = 0;
  let qtdAtencao = 0;

  // FOREACH percorre cada disciplina da lista e cria uma linha na tabela
  dadosBoletim.forEach(function (item) {
    const n1 = normalizarNota(item.tri1);
    const n2 = normalizarNota(item.tri2);
    const n3 = normalizarNota(item.tri3);

    const media = calcularMedia([n1, n2, n3]);
    const faltasDisciplina = somarFaltas(item.faltas);
    const situacao = obterSituacao(media);

    // Atualiza os contadores dos cards superiores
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

    // Cria a linha HTML da disciplina
    const linha = document.createElement("tr");
    linha.innerHTML = `
      <td><strong>${item.disciplina}</strong></td>
      <td>${formatarNota(n1)}</td>
      <td>${formatarNota(n2)}</td>
      <td>${formatarNota(n3)}</td>
      <td><strong>${media !== null ? media.toFixed(1).replace(".", ",") : "—"}</strong></td>
      <td>${faltasDisciplina}</td>
      <td><span class="status ${situacao.classe}">${situacao.texto}</span></td>
    `;

    corpoTabela.appendChild(linha);
  });

  // Atualiza os valores dos cards no topo da página
  const mediaGeralFinal = totalDisciplinasComMedia > 0
    ? (somaMediasGerais / totalDisciplinasComMedia).toFixed(1).replace(".", ",")
    : "—";

  document.getElementById("media-geral").textContent = mediaGeralFinal;
  document.getElementById("total-faltas").textContent = totalFaltasGeral;
  document.getElementById("qtd-bom").textContent = qtdBomDesempenho;
  document.getElementById("qtd-atencao").textContent = qtdAtencao;

  // Frequência geral fictícia de 92% apenas para demonstração nesta etapa;
  // esse percentual não é calculado pelas faltas e será tratado de outra forma no futuro.
  const frequenciaDemonstrativa = 92;
  document.getElementById("frequencia-valor").textContent = frequenciaDemonstrativa + "%";
  document.getElementById("frequencia-texto").textContent = "Frequência adequada";
}

// Inicia o boletim assim que a página carregar
carregarBoletim();

// Inputs 
let botaoData = document.getElementById("botaoData");
let dataInicial = document.getElementById("dataInicial");
let dataFinal = document.getElementById("dataFinal");
let paragrafoErroGrafico = document.getElementById("pErro");
let selectMabel = document.getElementById("selectMabel");
let selectPTQA = document.getElementById("selectPTQA");
let filtroFrequencia = document.getElementById("filtroFrequencia");
let consultaSelecionada = null;

// CONSULTAS (legenda preservada)
const consultas = {
    // PTQA
    1:  { arquivo: "consulta_cindias_co_ptqa", legenda: "Média CO₂" },
    2:  { arquivo: "consulta_co_maxima_ptqa", legenda: "CO₂ Máximo" },
    3:  { arquivo: "consulta_co_ptqa", legenda: "Leituras de CO₂" },
    4:  { arquivo: "consulta_gases_200_ptqa", legenda: "TVOC (Gases) >= 200" },
    5:  { arquivo: "consulta_max_min_med_ptqa", legenda: "Máximo / Mínimo / Média" },
    6:  { arquivo: "consulta_med_gases_ptqa", legenda: "Média de Gases" },
    7:  { arquivo: "consulta_nivel_ptqa", legenda: "Nível" },
    8:  { arquivo: "consulta_pressao_minima_ptqa", legenda: "Pressão Mínima" },
    9:  { arquivo: "consulta_pressao_ptqa", legenda: "Pressão" },
    10: { arquivo: "consulta_registros_umidade_70", legenda: "Registros - Umidade >= 70%" },
    11: { arquivo: "consulta_registros_baixa_qualidade_ptqa", legenda: "Registros - Baixa Qualidade" },
    12: { arquivo: "consulta_umidade_media_ptqa", legenda: "Umidade Média" },
    13: { arquivo: "consulta_umidade_ptqa", legenda: "Umidade" },


    // MABEL
    14: { arquivo: "consulta_he_mabel", legenda: "Média diária - Umidade Externa" },
    15: { arquivo: "consulta_hi_mabel", legenda: "Média diária - Umidade Interna" },
    16: { arquivo: "consulta_mabel", legenda: "Média CO₂" },
    17: { arquivo: "consulta_media_he_mabel", legenda: "Umidade Externa Média" },
    18: { arquivo: "consulta_media_hi_mabel", legenda: "Umidade Interna Média" },
    19: { arquivo: "consulta_media_te_mabel", legenda: "Temperatura Externa Média" },
    20: { arquivo: "consulta_media_ti_mabel", legenda: "Temperatura Interna Média" },
    21: { arquivo: "consulta_ninho_mabel", legenda: "Ninhos" },
    22: { arquivo: "consulta_ninho_maior_mabel", legenda: "Ninho Maior" },
    23: { arquivo: "consulta_ninho_menor_mabel", legenda: "Ninho Menor" },
    24: { arquivo: "consulta_te_mabel", legenda: "Temperatura Externa" },
    25: { arquivo: "consulta_ti_mabel", legenda: "Temperatura Interna" },
    26: { arquivo: "consulta_ti_te_diferenca_mabel", legenda: "Diferença TI - TE" }
};


// SELECT listeners
if (selectPTQA) {
    consultaSelecionada = consultas[1];
    selectPTQA.addEventListener("change", () => {
        consultaSelecionada = consultas[selectPTQA.value];
    });
}

if (selectMabel) {
    consultaSelecionada = consultas[14];
    selectMabel.addEventListener("change", () => {
        consultaSelecionada = consultas[selectMabel.value];
    });
}

let graficoAtual = null;


// =============================
// Função principal do gráfico
// =============================
function chamarBackend(event) {
    event.preventDefault();

    const inicio = dataInicial.value;
    const fim = dataFinal.value;
    const frequencia = filtroFrequencia.value;

    if (!inicio || !fim) {
        paragrafoErroGrafico.innerText = "Por favor, preencha as duas datas.";
        return;
    }

    if (inicio > fim) {
        paragrafoErroGrafico.innerText = "A data inicial não pode ser maior que a final.";
        return;
    }

    if (!frequencia || frequencia <= 0) {
        paragrafoErroGrafico.innerText = "O valor do filtro deve ser maior que zero.";
        return;
    }

    paragrafoErroGrafico.innerText = "";

    const url =
        `http://localhost/2025-2-Murilo-Thome-Prog4/backend/${consultaSelecionada.arquivo}.php?` +
        `dataInicial=${inicio}&dataFinal=${fim}&freq=${frequencia}`;


    fetch(url)
        .then(res => res.json())
        .then(data => {

            console.log("URL da requisição:", url);
            console.log("JSON recebido:", data);

            if (!data || data.length === 0) {
                paragrafoErroGrafico.innerText = "Nenhum dado encontrado.";
                return;
            }

            // Selecionar campo de data/hora baseado em qual select está ativo
            let campoData, campoHora;

            if (selectPTQA) {
                campoData = "dataleitura";
                campoHora = "horaleitura";
            }

            if (selectMabel) {
                campoData = "datainclusao";
                campoHora = "horainclusao";
            }

            const labels = data.map(d => `${d[campoData] ?? ""} ${d[campoHora] ?? ""}`);

            // Pega colunas de valores
            const campos = Object.keys(data[0]);

            const colunasValidas = campos.filter(c =>
                c !== campoData &&
                c !== campoHora
            );

            const datasets = colunasValidas.map(col => ({
                label: col,
                data: data.map(d => d[col]),
                borderWidth: 2
            }));

            if (graficoAtual) graficoAtual.destroy();

            const ctx = document.getElementById("graficoMabel").getContext("2d");

            graficoAtual = new Chart(ctx, {
                type: "bar",
                data: { labels, datasets },
                options: {
                    plugins: {
                        title: {
                            display: true,
                            text: consultaSelecionada.legenda,
                            font: { size: 18 }
                        }
                    },
                    scales: {
                        y: { beginAtZero: true }
                    }
                }
            });
        })
        .catch(err => console.error("Erro:", err));
}


// Botão de gerar gráfico
botaoData.addEventListener("click", chamarBackend);

const SUPABASE_URL = 'https://uwvxsmbrxoqcbbowahos.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3dnhzbWJyeG9xY2Jib3dhaG9zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MTYzMjEsImV4cCI6MjA3OTk5MjMyMX0.cs-v73WNz8TKgAaiifmfHWGRlsswG456fgofynyEHEE';

const LOTTERIES = {
  lotofacil: {
    name: "Lotofácil",
    type: "lotofacil",
  },
  megasena: {
    name: "Mega-Sena",
    type: "megasena",
  },
  quina: {
    name: "Quina",
    type: "quina",
  },
  lotomania: {
    name: "Lotomania",
    type: "lotomania",
  },
  diadesorte: {
    name: "Dia de Sorte",
    type: "diadesorte",
  },
};

function formatDate(dateString) {
  if (!dateString) return "–";
  // A API geralmente vem como "dd/MM/yyyy" ou similar; apenas devolvemos
  return dateString;
}

function createBallElement(number, alt = false) {
  const span = document.createElement("span");
  span.className = alt ? "ball ball-alt" : "ball";
  span.textContent = number;
  return span;
}

function setStatus(id, text, type) {
  const el = document.getElementById(`status-${id}`);
  if (!el) return;
  el.textContent = text;
  el.classList.remove("ok", "error", "loading");
  if (type) el.classList.add(type);
}

async function fetchLottery(id) {
  const cfg = LOTTERIES[id];
  if (!cfg) {
    console.error(`Configuração não encontrada para: ${id}`);
    return;
  }

  setStatus(id, "Carregando...", "loading");

  const concursoEl = document.getElementById(`concurso-${id}`);
  const dataEl = document.getElementById(`data-${id}`);
  const dezenasEl = document.getElementById(`dezenas-${id}`);
  const extraEl = document.getElementById(`extra-${id}`);

  if (!concursoEl || !dataEl || !dezenasEl || !extraEl) {
    console.error(`Elementos não encontrados para: ${id}`);
    setStatus(id, "Erro ao carregar", "error");
    return;
  }

  dezenasEl.innerHTML = "";
  extraEl.textContent = "";

  try {
    console.log(`Buscando dados de ${cfg.name}...`);
    
    // Tentar usar Edge Function do Supabase primeiro (resolve CORS)
    let resp;
    const proxyUrl = `${SUPABASE_URL}/functions/v1/lottery-proxy?type=${cfg.type}`;
    
    try {
      resp = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
      });
      
      // Se a Edge Function não existir (404), usar proxy CORS público como fallback
      if (resp.status === 404) {
        console.warn(`Edge Function não encontrada. Usando proxy CORS público como fallback para ${cfg.name}`);
        const originalUrl = `https://servicebus2.caixa.gov.br/portaldeloterias/api/${cfg.type}`;
        const corsProxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(originalUrl)}`;
        
        resp = await fetch(corsProxyUrl, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });
      }
    } catch (proxyError) {
      // Se houver erro com a Edge Function, usar proxy CORS público
      console.warn(`Erro ao usar Edge Function. Usando proxy CORS público como fallback para ${cfg.name}:`, proxyError);
      const originalUrl = `https://servicebus2.caixa.gov.br/portaldeloterias/api/${cfg.type}`;
      const corsProxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(originalUrl)}`;
      
      resp = await fetch(corsProxyUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
    }

    console.log(`Resposta de ${cfg.name}:`, resp.status, resp.statusText);

    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
    }

    let data;
    const contentType = resp.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      data = await resp.json();
    } else {
      // Tentar parsear como JSON mesmo se o content-type não indicar
      const text = await resp.text();
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error('Resposta não é um JSON válido');
      }
    }
    
    console.log(`Dados recebidos de ${cfg.name}:`, data);

    // Verificar se a resposta contém um array (algumas APIs retornam array diretamente)
    let lotteryData = data;
    if (Array.isArray(data) && data.length > 0) {
      lotteryData = data[0]; // Pegar o primeiro resultado se for array
    } else if (data.listaResultado && Array.isArray(data.listaResultado) && data.listaResultado.length > 0) {
      lotteryData = data.listaResultado[0];
    }

    // Campos principais (podem variar um pouco entre loterias)
    const numero = lotteryData.numero ?? lotteryData.numeroConcurso ?? lotteryData.concurso ?? lotteryData.numeroDoConcurso ?? "–";
    const dataApuracao =
      lotteryData.dataApuracao ?? 
      lotteryData.dataApuracaoStr ?? 
      lotteryData.dataApuracaoFormatada ??
      lotteryData.data ?? 
      lotteryData.dataDoConcurso ??
      "";

    concursoEl.textContent = numero;
    dataEl.textContent = formatDate(dataApuracao);

    // Dezenas: a API costuma usar listaDezenas ou listaDezenasOrdemSorteio
    const dezenasList =
      lotteryData.listaDezenas ||
      lotteryData.listaDezenasOrdemSorteio ||
      lotteryData.dezenasSorteadasOrdemSorteio ||
      lotteryData.dezenas ||
      lotteryData.numerosSorteados ||
      [];

    if (Array.isArray(dezenasList) && dezenasList.length > 0) {
      dezenasList.forEach((dez, idx) => {
        const ball = createBallElement(String(dez).padStart(2, '0'), idx % 2 === 1);
        dezenasEl.appendChild(ball);
      });
    } else {
      dezenasEl.textContent = "Não há dezenas disponíveis.";
      console.warn(`Nenhuma dezena encontrada para ${cfg.name}. Estrutura dos dados:`, lotteryData);
    }

    // Informações extras por tipo de loteria
    let extras = [];

    if (id === "diadesorte") {
      if (lotteryData.nomeTimeCoracaoMesSorte || lotteryData.mesSorte) {
        extras.push(
          `Mês da Sorte: ${
            lotteryData.nomeTimeCoracaoMesSorte || lotteryData.mesSorte || "não informado"
          }`
        );
      }
    }

    if (lotteryData.acumulado === true || lotteryData.valorAcumuladoProximoConcurso > 0) {
      const valor =
        lotteryData.valorAcumuladoProximoConcurso ??
        lotteryData.valorAcumulado ??
        lotteryData.valorEstimadoProximoConcurso ??
        0;
      if (valor) {
        extras.push(
          `Acumulado para o próximo concurso: R$ ${Number(valor)
            .toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
            .replace(/\u00a0/g, " ")}`
        );
      } else {
        extras.push("Concurso acumulado.");
      }
    }

    if (lotteryData.valorEstimadoProximoConcurso && !extras.length) {
      extras.push(
        `Estimativa próximo concurso: R$ ${Number(
          lotteryData.valorEstimadoProximoConcurso
        )
          .toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
          .replace(/\u00a0/g, " ")}`
      );
    }

    extraEl.innerHTML = extras.join("<br />");

    setStatus(id, "Atualizado", "ok");
    console.log(`${cfg.name} carregado com sucesso!`);
  } catch (err) {
    console.error(`Erro ao buscar ${cfg.name}:`, err);
    setStatus(id, "Erro ao carregar", "error");
    
    let errorMsg = "Não foi possível carregar os dados.";
    if (err.message) {
      errorMsg += ` (${err.message})`;
    }
    errorMsg += " Verifique sua conexão ou tente novamente.";
    
    dezenasEl.textContent = errorMsg;
    
    // Tentar mostrar informações básicas mesmo com erro
    concursoEl.textContent = "–";
    dataEl.textContent = "–";
  }
}

function initTabs() {
  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".lottery-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const id = tab.getAttribute("data-lottery");
      if (!id) return;

      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      panels.forEach((panel) => {
        panel.classList.remove("active");
      });
      const panel = document.getElementById(`panel-${id}`);
      if (panel) panel.classList.add("active");
    });
  });
}

function initRefresh() {
  const btn = document.getElementById("refreshAll");
  if (!btn) return;

  btn.addEventListener("click", () => {
    Object.keys(LOTTERIES).forEach((id) => fetchLottery(id));
  });
}

// Verificar autenticação e inicializar
async function initApp() {
  // Aguardar até que as funções de autenticação estejam disponíveis
  if (typeof verificarAutenticacao !== 'function') {
    setTimeout(initApp, 100);
    return;
  }

  try {
    // Verificar se o usuário está autenticado
    const estaLogado = await verificarAutenticacao();
    
    if (!estaLogado) {
      // Redirecionar para login se não estiver autenticado
      window.location.href = 'login.html';
      return;
    }

    // Carregar informações do usuário
    if (typeof obterPerfil === 'function') {
      const perfil = await obterPerfil();
      const userInfo = document.getElementById('userInfo');
      const userName = document.getElementById('userName');
      const logoutBtn = document.getElementById('logoutBtn');

      if (perfil && userInfo && userName) {
        userName.textContent = perfil.nome || perfil.email || 'Usuário';
        userInfo.style.display = 'flex';
      }

      if (logoutBtn) {
        logoutBtn.style.display = 'block';
        logoutBtn.addEventListener('click', async () => {
          if (typeof fazerLogout === 'function') {
            const resultado = await fazerLogout();
            if (resultado.success) {
              window.location.href = 'login.html';
            }
          }
        });
      }
    }
  } catch (error) {
    console.error('Erro ao inicializar app:', error);
    // Mesmo com erro de autenticação, permitir ver os resultados (pode ser problema temporário)
  }

  // Inicializar funcionalidades da página (não depende de autenticação)
  initTabs();
  initRefresh();

  // Carrega todos os resultados na inicialização
  Object.keys(LOTTERIES).forEach((id) => fetchLottery(id));
}

// Inicializar quando o script for carregado
if (document.readyState === 'loading') {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  // DOM já está pronto
  initApp();
}

//Ligação ao Servidor(SSE)

const SSE_URL = 'http://localhost:3000/events'; //mudar para URL quando fizer deploy

function initSSE() {
  //Primeiro verifica se o servidor está acessível antes de abrir SSE
  fetch('http://localhost:3000/', { signal: AbortSignal.timeout(2000) })
    .then(() => connectSSE())
    .catch(() => {
      //Servidor não esta funcionando — não tenta SSE
      console.info('[SSE] Servidor não disponível, a ignorar.');
    });
}

function connectSSE() {
  const evtSource = new EventSource(SSE_URL);
  let connected = false;

  evtSource.addEventListener('open', () => {
    connected = true;
    const badge = document.getElementById('sse-badge');
    if (badge) {
      badge.classList.remove('hidden');
      badge.classList.add('flex');
    }
  });

  evtSource.addEventListener('destaque', (e) => {
    const data = JSON.parse(e.data);
    showSSEBanner(data);
  });

  evtSource.addEventListener('error', () => {
    //Se nunca ligou, fecha e desiste — evita loop infinito
    if (!connected) {
      evtSource.close();
      console.info('[SSE] Não foi possível ligar, a fechar.');
      return;
    }
    //Se já estava ligado e perdeu a ligação, fecha também
    evtSource.close();
    const badge = document.getElementById('sse-badge');
    if (badge) badge.classList.add('hidden');
  });
}

function showSSEBanner(data) {
  const banner = document.getElementById('sse-banner');
  const text = document.getElementById('sse-text');
  if (!banner || !text) return;

  text.textContent = `🌍 Destaque do momento: ${data.nome} — ${data.facto}`;
  banner.classList.remove('hidden');
  banner.classList.add('flex');
}

//Só inicia na página principal
if (document.getElementById('sse-banner')) {
  initSSE();
}
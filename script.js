const ESTILO_MOLDURA = "flex-1 max-w-24 aspect-square text-3xl rounded-xl border-2";

let sequencia;
let qtdMolduras;
let passo = 0;

let moldurasFifo;
let filaFifo;
let passosFifo;
let ultimoFifo;
let pageFaultsFifo;
let hitsFifo;

let moldurasLru;
let usoLru;
let passosLru;
let ultimoLru;
let pageFaultsLru;
let hitsLru;

function passoFifo(pagina) {
  const onde = moldurasFifo.indexOf(pagina);
  let destino = onde;
  let hit = true;
  if (onde === -1) {
    hit = false;
    pageFaultsFifo++;
    destino = moldurasFifo.indexOf("");
    if (destino === -1) {
      const removida = filaFifo.shift();
      destino = moldurasFifo.indexOf(removida);
    }
    moldurasFifo[destino] = pagina;
    filaFifo.push(pagina);
  } else {
    hitsFifo++;
  }
  ultimoFifo = { pagina: pagina, molduras: moldurasFifo.slice(), posicao: destino, hit: hit };
  passosFifo.push(ultimoFifo);
}

function passoLru(pagina) {
  const onde = moldurasLru.indexOf(pagina);
  let destino = onde;
  let hit = true;
  if (onde === -1) {
    hit = false;
    pageFaultsLru++;
    destino = moldurasLru.indexOf("");
    if (destino === -1) {
      const removida = usoLru.shift();
      destino = moldurasLru.indexOf(removida);
    }
    moldurasLru[destino] = pagina;
  } else {
    hitsLru++;
    const lugar = usoLru.indexOf(pagina);
    usoLru.splice(lugar, 1);
  }
  usoLru.push(pagina);
  ultimoLru = { pagina: pagina, molduras: moldurasLru.slice(), posicao: destino, hit: hit };
  passosLru.push(ultimoLru);
}

function criarQuadrado(texto, estilo) {
  return `<div class="flex items-center justify-center font-bold border border-gray-200 ${estilo}">${texto}</div>`;
}

function criarRotulo(texto) {
  return `<td class="w-10 pr-2 text-right text-xs text-gray-500">${texto}</td>`;
}

function criarCelula(texto, fundo) {
  return `<td class="border border-gray-200 text-center font-bold text-xs h-9 ${fundo}">${texto}</td>`;
}

function corResultado(p) {
  if (p.hit) return "bg-green-200";
  return "bg-red-200";
}

function montarMolduras(ultimoPasso) {
  let html = "";
  for (let i = 0; i < qtdMolduras; i++) {
    let valor = "";
    let fundo = "bg-gray-50";
    if (ultimoPasso !== null) {
      valor = ultimoPasso.molduras[i];
      if (i === ultimoPasso.posicao) fundo = corResultado(ultimoPasso);
    }
    html += criarQuadrado(valor, `${fundo} ${ESTILO_MOLDURA}`);
  }
  return html;
}

function montarLinhaPaginas() {
  let html = "<tr>" + criarRotulo("Pág.");
  for (let coluna = 0; coluna < sequencia.length; coluna++) {
    let fundo = "bg-white";
    if (coluna === passo - 1) fundo = "bg-blue-600 text-white";
    html += criarCelula(sequencia[coluna], fundo);
  }
  return html + "</tr>";
}

function montarLinhaMoldura(passos, m) {
  let html = "<tr>" + criarRotulo("M" + (m + 1));
  for (let coluna = 0; coluna < sequencia.length; coluna++) {
    if (coluna >= passos.length) {
      html += criarCelula("", "bg-white");
      continue;
    }
    const p = passos[coluna];
    let fundo = "bg-white";
    if (m === p.posicao) fundo = corResultado(p);
    html += criarCelula(p.molduras[m], fundo);
  }
  return html + "</tr>";
}

function montarTabela(passos) {
  let linhas = montarLinhaPaginas();
  for (let m = 0; m < qtdMolduras; m++) {
    linhas += montarLinhaMoldura(passos, m);
  }
  return `<table class="w-full table-fixed">${linhas}</table>`;
}

function montarCard(nome, passos, ultimoPasso, pageFaults, hits) {
  const molduras = montarMolduras(ultimoPasso);
  const tabela = montarTabela(passos);
  return `
    <div class="bg-white rounded-2xl p-5">
      <div class="flex justify-between items-baseline mb-5">
        <h2 class="text-2xl font-bold">${nome}</h2>
        <span class="flex gap-4 text-sm text-gray-600">
          <span>Page faults: <b class="text-red-600">${pageFaults}</b></span>
          <span>Hits: <b class="text-green-600">${hits}</b></span>
        </span>
      </div>
      <div class="flex justify-center gap-3 mb-6">${molduras}</div>
      ${tabela}
    </div>`;
}

function desenharFifo() {
  document.getElementById("painel-fifo").innerHTML = montarCard("FIFO", passosFifo, ultimoFifo, pageFaultsFifo, hitsFifo);
}

function desenharLru() {
  document.getElementById("painel-lru").innerHTML = montarCard("LRU", passosLru, ultimoLru, pageFaultsLru, hitsLru);
}

function desenhar() {
  desenharFifo();
  desenharLru();
}

function avancar() {
  if (passo < sequencia.length) {
    const pagina = sequencia[passo];
    passoFifo(pagina);
    passoLru(pagina);
    passo++;
  }
  desenhar();
}

function reiniciar() {
  passo = 0;
  moldurasFifo = Array(qtdMolduras).fill("");
  filaFifo = [];
  passosFifo = [];
  ultimoFifo = null;
  pageFaultsFifo = 0;
  hitsFifo = 0;
  moldurasLru = Array(qtdMolduras).fill("");
  usoLru = [];
  passosLru = [];
  ultimoLru = null;
  pageFaultsLru = 0;
  hitsLru = 0;
  desenhar();
}

const campoSequencia = document.getElementById("sequencia");
const campoMolduras = document.getElementById("molduras");

function lerSequencia(texto) {
  const partes = texto.split(",");
  const numeros = [];
  for (let i = 0; i < partes.length; i++) {
    const parte = partes[i].trim();
    if (parte !== "") numeros.push(Number(parte));
  }
  return numeros;
}

function aplicar() {
  sequencia = lerSequencia(campoSequencia.value);
  qtdMolduras = Number(campoMolduras.value);
  reiniciar();
}

campoSequencia.oninput = aplicar;
campoMolduras.oninput = aplicar;
document.getElementById("avancar").onclick = avancar;
document.getElementById("reiniciar").onclick = reiniciar;

aplicar();

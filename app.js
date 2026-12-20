(function () {
  'use strict';

  const IDIOMAS = {
    'pt-BR': { nome: 'Português', bandeira: '🇧🇷' },
    'es-AR': { nome: 'Espanhol', bandeira: '🇦🇷' },
    'en-US': { nome: 'Inglês', bandeira: '🇺🇸' }
  };
  // Ordem de preferência de voz por idioma
  const PREF_VOZ = {
    'es-AR': ['es-AR', 'es-US', 'es-MX', 'es-'],
    'en-US': ['en-US', 'en-'],
    'pt-BR': ['pt-BR', 'pt-']
  };
  const VERSAO_APP = 'v5';
  const MAX_HIST = 30;
  const MAX_CHARS = 500; // limite por pedido do MyMemory

  const $ = (id) => document.getElementById(id);
  const el = {
    origem: $('selOrigem'), destino: $('selDestino'), inverter: $('btnInverter'),
    entrada: $('txtEntrada'), limpar: $('btnLimpar'), mic: $('btnMic'), traduzir: $('btnTraduzir'),
    aviso: $('aviso'), avisoOffline: $('avisoOffline'),
    saidaCard: $('saidaCard'), saida: $('txtSaida'), rio: $('txtRio'),
    ouvir: $('btnOuvir'), copiar: $('btnCopiar'), mostrar: $('btnMostrar'),
    tela: $('telaCheia'), telaTexto: $('telaCheiaTexto'), telaOrigem: $('telaCheiaOrigem'),
    telaOuvir: $('btnTelaOuvir'), telaGirar: $('btnTelaGirar'), telaFechar: $('btnTelaFechar'),
    categorias: $('categorias'), listaFrases: $('listaFrases'), frases: $('frases'),
    tituloCat: $('tituloCat'), notaCat: $('notaCat'), voltarCat: $('btnVoltarCat'),
    nomeDestinoFrases: $('nomeDestinoFrases'),
    historico: $('historico'), historicoVazio: $('historicoVazio'),
    dlg: $('dlgConfig'), btnConfig: $('btnConfig'),
    cfgEmail: $('cfgEmail'), cfgAutoFala: $('cfgAutoFala'), cfgRio: $('cfgRio'), cfgMotor: $('cfgMotor'),
    cfgVozes: $('cfgVozes'), cfgLimparHist: $('cfgLimparHist'),
    toast: $('toast')
  };

  // ---------- Estado salvo ----------
  const lerJSON = (k, padrao) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; }
  };
  const salvarJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* cheio */ } };

  const cfg = Object.assign({
    origem: 'pt-BR', destino: 'es-AR', email: '', autoFala: true, rio: true, vozes: {}, motor: 'online'
  }, lerJSON('tv.cfg', {}));
  let historico = lerJSON('tv.hist', []);
  const salvarCfg = () => salvarJSON('tv.cfg', cfg);

  // Último texto mostrado (para Ouvir / Mostrar / Copiar)
  let atual = { texto: '', lang: cfg.destino, origem: '' };

  // ---------- Utilidades ----------
  let toastTimer;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 3500);
  }
  function aviso(msg) {
    el.aviso.innerHTML = msg || '';
    el.aviso.hidden = !msg;
  }
  function decodificarHTML(s) {
    const t = document.createElement('textarea');
    t.innerHTML = s;
    return t.value;
  }
  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      toast('Copiado');
    } catch (e) {
      const t = document.createElement('textarea');
      t.value = texto; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); toast('Copiado'); } catch (e2) { toast('Não consegui copiar'); }
      t.remove();
    }
  }

  // ---------- Idiomas ----------
  function preencherSelects() {
    for (const sel of [el.origem, el.destino]) {
      sel.innerHTML = '';
      for (const [cod, info] of Object.entries(IDIOMAS)) {
        const o = document.createElement('option');
        o.value = cod; o.textContent = info.bandeira + ' ' + info.nome;
        sel.appendChild(o);
      }
    }
    el.origem.value = cfg.origem;
    el.destino.value = cfg.destino;
    atualizarIdiomas();
  }
  function atualizarIdiomas() {
    el.nomeDestinoFrases.textContent = IDIOMAS[cfg.destino].nome;
    el.entrada.lang = cfg.origem;
    el.saida.lang = cfg.destino;
    if (reconhecimento) reconhecimento.lang = cfg.origem;
  }
  function inverter() {
    [cfg.origem, cfg.destino] = [cfg.destino, cfg.origem];
    el.origem.value = cfg.origem; el.destino.value = cfg.destino;
    if (atual.texto && !el.saidaCard.hidden) {
      el.entrada.value = atual.texto;
      el.saidaCard.hidden = true;
    }
    salvarCfg(); atualizarIdiomas();
  }
  el.origem.addEventListener('change', () => {
    if (el.origem.value === cfg.destino) { cfg.destino = cfg.origem; el.destino.value = cfg.destino; }
    cfg.origem = el.origem.value; salvarCfg(); atualizarIdiomas();
  });
  el.destino.addEventListener('change', () => {
    if (el.destino.value === cfg.origem) { cfg.origem = cfg.destino; el.origem.value = cfg.origem; }
    cfg.destino = el.destino.value; salvarCfg(); atualizarIdiomas();
    renderFrasesAtuais();
  });
  el.inverter.addEventListener('click', inverter);

  // ---------- Voz (speechSynthesis) ----------
  const temFala = 'speechSynthesis' in window;
  let vozes = [];
  let detalhesAbertos = false;
  const normLang = (l) => (l || '').replace('_', '-');

  // O Safari do iPhone entrega a lista de vozes aos poucos (e nem sempre avisa):
  // pergunta de novo por alguns segundos até a lista parar de crescer.
  let tentativasVoz = 0, timerVoz = null;
  function carregarVozes(reiniciar) {
    if (!temFala) return;
    if (reiniciar) tentativasVoz = 0;
    const antes = vozes.length;
    vozes = speechSynthesis.getVoices() || [];
    // Só redesenha quando a lista mudou (não fecha uma lista de escolha aberta).
    if (reiniciar !== false || vozes.length !== antes) renderVozesConfig();
    clearTimeout(timerVoz);
    if (tentativasVoz < 24 && (vozes.length === 0 || vozes.length !== antes || tentativasVoz < 8)) {
      tentativasVoz++;
      timerVoz = setTimeout(() => carregarVozes(false), 250);
    }
  }
  function vozesDoIdioma(lang) {
    const base = lang.slice(0, 2).toLowerCase();
    return vozes.filter(v => normLang(v.lang).toLowerCase().startsWith(base));
  }
  function vozPara(lang) {
    const escolhida = cfg.vozes[lang];
    if (escolhida) {
      const v = vozes.find(x => x.voiceURI === escolhida) ||
        vozes.find(x => (x.name + '|' + normLang(x.lang)) === (cfg.vozesNome || {})[lang]);
      if (v) return v;
    }
    for (const pref of PREF_VOZ[lang] || [lang]) {
      const p = pref.toLowerCase();
      const cand = vozes.filter(v => {
        const l = normLang(v.lang).toLowerCase();
        return p.endsWith('-') ? l.startsWith(p) : l === p;
      });
      if (cand.length) return cand.find(v => v.localService) || cand[0];
    }
    return null;
  }
  let falaDesbloqueada = false;
  // ---------- Áudio online (Google Tradutor, gratuito, sem chave) ----------
  // Toca num elemento <audio>: não depende do motor de voz do iPhone e toca
  // mesmo com a chave de silencioso ligada.
  const player = new Audio();
  player.preload = 'auto';
  // 0,1 s de silêncio (WAV) para liberar o player no primeiro toque
  const SILENCIO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* iOS 17+ */ }
  let filaAudio = [];
  let tocandoId = 0;

  function pedacos(texto, max) {
    // O serviço aceita frases curtas: corta nas pontuações e, se preciso, nos espaços.
    const partes = [];
    for (const frase of texto.match(/[^.!?¡¿;:\n]+[.!?;:\n]*|[¡¿]+[^.!?]*[.!?]*/g) || [texto]) {
      let f = frase.trim();
      while (f.length > max) {
        let corte = f.lastIndexOf(' ', max);
        if (corte < 20) corte = max;
        partes.push(f.slice(0, corte)); f = f.slice(corte).trim();
      }
      if (f) partes.push(f);
    }
    return partes.length ? partes : [texto];
  }
  function urlAudio(trecho, lang) {
    return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=' +
      encodeURIComponent(lang) + '&q=' + encodeURIComponent(trecho);
  }
  function falarOnline(texto, lang) {
    const id = ++tocandoId;
    filaAudio = pedacos(texto, 180);
    toast('🔊 Tocando…');
    const proximo = () => {
      if (id !== tocandoId) return;
      const trecho = filaAudio.shift();
      if (!trecho) return;
      player.src = urlAudio(trecho, lang);
      const p = player.play();
      if (p && p.catch) p.catch((e) => {
        if (id !== tocandoId) return;
        tocandoId++;
        if (e && e.name === 'NotAllowedError') { toast('Toque em 🔊 Ouvir para tocar'); return; }
        falarIphone(texto, lang); // sem o áudio online, usa a voz do iPhone
      });
    };
    player.onended = proximo;
    player.onerror = () => { if (id !== tocandoId) return; tocandoId++; falarIphone(texto, lang); };
    proximo();
  }
  function pararAudio() {
    tocandoId++;
    try { player.pause(); } catch (e) { /* ignora */ }
    if (temFala) { try { if (speechSynthesis.speaking) speechSynthesis.cancel(); } catch (e) { /* ignora */ } }
  }
  /** Fala o texto: áudio online quando há internet, senão a voz do iPhone. */
  function falar(texto, lang) {
    if (!texto) { toast('Nada para ouvir'); return; }
    if (cfg.motor !== 'iphone' && navigator.onLine) {
      if (temFala) { try { if (speechSynthesis.speaking) speechSynthesis.cancel(); } catch (e) { /* ignora */ } }
      falarOnline(texto, lang);
    } else {
      tocandoId++; try { player.pause(); } catch (e) { /* ignora */ }
      falarIphone(texto, lang);
    }
  }

  function desbloquearFala() {
    // O iOS só libera som a partir de um toque do usuário: toca silêncio no player
    // e uma frase vazia na voz do iPhone.
    if (falaDesbloqueada) return;
    try { player.src = SILENCIO; const p = player.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignora */ }
    if (!temFala) { falaDesbloqueada = true; return; }
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
      falaDesbloqueada = true;
    } catch (e) { /* ignora */ }
  }
  // Referência global: o Safari às vezes descarta a frase (e corta o som) se ninguém guardar o objeto.
  let falaAtual = null;
  function falarIphone(texto, lang, semVozEscolhida) {
    if (!temFala) { toast('Este navegador não tem voz (speechSynthesis)'); return; }
    if (!texto) { toast('Nada para ouvir'); return; }
    if (!semVozEscolhida) toast('🔊 Preparando a voz…');
    const u = new SpeechSynthesisUtterance(texto);
    const v = semVozEscolhida ? null : vozPara(lang);
    u.lang = v ? normLang(v.lang) : lang;
    if (v) u.voice = v;
    u.rate = 0.9;
    u.volume = 1;
    let comecou = false;
    // Sem nenhum evento em 2,5 s = o Safari descartou a frase em silêncio.
    u.onstart = () => { comecou = true; toast('🔊 Falando' + (v ? ' (' + v.name + ')' : '') + ' — sem som? veja a chave de silencioso'); };
    u.onend = () => { comecou = true; };
    u.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      comecou = true; // evita que o temporizador abaixo tente de novo
      if (!semVozEscolhida && v) { falarIphone(texto, lang, true); return; }
      toast('Não consegui falar (' + (e.error || 'erro') + ')');
    };
    falaAtual = u;

    const dizer = () => {
      try { speechSynthesis.resume(); } catch (e) { /* ignora */ }
      speechSynthesis.speak(u);
      // Se nada começar a tocar, tenta de novo com a voz padrão do idioma e avisa.
      setTimeout(() => {
        if (comecou || falaAtual !== u || speechSynthesis.speaking) return;
        if (!semVozEscolhida && v) { speechSynthesis.cancel(); setTimeout(() => falarIphone(texto, lang, true), 150); return; }
        toast('A voz não começou. Abra ⚙️ › Vozes e toque em ▶︎');
      }, 2500);
    };
    // No Safari do iPhone, speak() logo depois de cancel() é ignorado em silêncio:
    // só cancela se algo estiver falando, e espera um instante antes de falar.
    if (speechSynthesis.speaking || speechSynthesis.pending) {
      speechSynthesis.cancel();
      setTimeout(dizer, 150);
    } else {
      dizer();
    }
  }
  if (temFala) {
    carregarVozes();
    speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', carregarVozes)
      : (speechSynthesis.onvoiceschanged = carregarVozes);
  }

  // ---------- Microfone (SpeechRecognition) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let reconhecimento = null;
  let gravando = false;
  if (SR) {
    reconhecimento = new SR();
    reconhecimento.lang = cfg.origem;
    reconhecimento.interimResults = true;
    reconhecimento.continuous = false;
    let base = '';
    reconhecimento.onstart = () => {
      gravando = true; base = el.entrada.value ? el.entrada.value.trim() + ' ' : '';
      el.mic.classList.add('gravando'); el.mic.textContent = '⏹ Parar';
    };
    reconhecimento.onresult = (ev) => {
      let txt = '';
      for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
      el.entrada.value = base + txt;
    };
    reconhecimento.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        toast('Microfone sem permissão');
      } else if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
        toast('Microfone: ' + ev.error);
      }
    };
    reconhecimento.onend = () => {
      const estava = gravando;
      gravando = false;
      el.mic.classList.remove('gravando'); el.mic.textContent = '🎤 Falar';
      if (estava && el.entrada.value.trim()) traduzir();
    };
    el.mic.hidden = false;
    el.mic.addEventListener('click', () => {
      desbloquearFala();
      if (gravando) { reconhecimento.stop(); return; }
      try { reconhecimento.lang = cfg.origem; reconhecimento.start(); } catch (e) { /* já ativo */ }
    });
  }

  // ---------- Tradução ----------
  let traduzindo = false;
  async function traduzir() {
    const texto = el.entrada.value.trim();
    if (!texto || traduzindo) return;
    aviso('');
    if (!navigator.onLine) {
      aviso('Sem internet. Use as <button class="link" data-ir="frases">frases rápidas</button>, que funcionam offline.');
      return;
    }
    if (texto.length > MAX_CHARS) {
      aviso('Texto longo demais: o MyMemory aceita até ' + MAX_CHARS + ' caracteres por vez. Divida em partes.');
      return;
    }
    const de = cfg.origem, para = cfg.destino;
    const params = new URLSearchParams({ q: texto, langpair: de + '|' + para });
    if (cfg.email) params.set('de', cfg.email);

    traduzindo = true;
    el.traduzir.disabled = true; el.traduzir.textContent = 'Traduzindo…';
    try {
      const resp = await fetch('https://api.mymemory.translated.net/get?' + params.toString());
      const dados = await resp.json().catch(() => null);
      const detalhes = dados && String(dados.responseDetails || '');
      if (resp.status === 429 || (dados && dados.quotaFinished) || /MYMEMORY WARNING|QUOTA/i.test(detalhes)) {
        aviso('O limite diário gratuito do MyMemory acabou. 😕 ' +
          (cfg.email ? 'Ele volta amanhã.' : 'Informe seu e-mail nas Configurações (⚙️) para ganhar um limite maior, ou tente amanhã.') +
          ' As <button class="link" data-ir="frases">frases rápidas</button> continuam funcionando.');
        return;
      }
      if (!resp.ok || !dados || Number(dados.responseStatus) !== 200 || !dados.responseData) {
        aviso('Não consegui traduzir agora (' + (detalhes || ('erro ' + resp.status)) + '). Tente de novo.');
        return;
      }
      const bruto = decodificarHTML(dados.responseData.translatedText || '');
      let final = bruto, trocas = [];
      if (para === 'es-AR' && cfg.rio && window.Rioplatense) {
        const r = window.Rioplatense.aplicar(bruto);
        final = r.texto; trocas = r.trocas;
      }
      mostrarResultado(texto, final, de, para, trocas);
      adicionarHistorico({ de, para, orig: texto, trad: final, ts: Date.now() });
      if (cfg.autoFala) falar(final, para);
    } catch (e) {
      aviso(navigator.onLine
        ? 'Falha de conexão com o tradutor. Tente de novo.'
        : 'Sem internet. Use as <button class="link" data-ir="frases">frases rápidas</button>.');
    } finally {
      traduzindo = false;
      el.traduzir.disabled = false; el.traduzir.textContent = 'Traduzir';
    }
  }

  function mostrarResultado(orig, trad, de, para, trocas) {
    atual = { texto: trad, lang: para, origem: orig };
    el.saida.textContent = trad;
    el.saida.lang = para;
    el.saidaCard.hidden = false;
    if (trocas && trocas.length) {
      el.rio.textContent = '🇦🇷 Ajuste rioplatense: ' + trocas.map(t => t.de + ' → ' + t.para).join(', ');
      el.rio.hidden = false;
    } else {
      el.rio.hidden = true;
    }
  }

  el.traduzir.addEventListener('click', () => { desbloquearFala(); traduzir(); });
  el.entrada.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); desbloquearFala(); traduzir(); }
  });
  el.limpar.addEventListener('click', () => {
    el.entrada.value = ''; el.saidaCard.hidden = true; aviso(''); el.entrada.focus();
  });
  el.ouvir.addEventListener('click', () => falar(atual.texto, atual.lang));
  el.copiar.addEventListener('click', () => copiar(atual.texto));
  el.mostrar.addEventListener('click', () => abrirTelaCheia(atual.texto, atual.lang, atual.origem));

  // ---------- Tela cheia ----------
  function abrirTelaCheia(texto, lang, origem) {
    if (!texto) return;
    atual = { texto, lang, origem: origem || '' };
    el.telaTexto.textContent = texto;
    el.telaTexto.lang = lang;
    el.telaOrigem.textContent = origem || '';
    el.tela.classList.remove('girado');
    el.tela.hidden = false;
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => {});
  }
  let wake = null;
  function fecharTelaCheia() {
    el.tela.hidden = true;
    pararAudio();
    if (wake) { wake.release().catch(() => {}); wake = null; }
  }
  el.telaFechar.addEventListener('click', fecharTelaCheia);
  el.telaOuvir.addEventListener('click', () => falar(atual.texto, atual.lang));
  el.telaGirar.addEventListener('click', () => el.tela.classList.toggle('girado'));

  // ---------- Frases rápidas ----------
  let categoriaAtual = null;
  function renderCategorias() {
    el.categorias.innerHTML = '';
    for (const cat of window.FRASES) {
      const b = document.createElement('button');
      b.innerHTML = '<span></span>';
      b.firstChild.textContent = cat.icone;
      b.appendChild(document.createTextNode(cat.nome));
      b.addEventListener('click', () => abrirCategoria(cat));
      el.categorias.appendChild(b);
    }
  }
  function abrirCategoria(cat) {
    categoriaAtual = cat;
    el.categorias.hidden = true;
    el.listaFrases.hidden = false;
    el.tituloCat.textContent = cat.icone + ' ' + cat.nome;
    el.notaCat.textContent = cat.nota || '';
    el.notaCat.hidden = !cat.nota;
    renderFrasesAtuais();
    window.scrollTo(0, 0);
  }
  function renderFrasesAtuais() {
    if (!categoriaAtual) return;
    el.frases.innerHTML = '';
    for (const fr of categoriaAtual.frases) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.className = 'frase';
      const s = document.createElement('strong'); s.textContent = fr[cfg.destino]; s.lang = cfg.destino;
      const sm = document.createElement('small'); sm.textContent = fr[cfg.origem];
      b.append(s, sm);
      b.addEventListener('click', () => {
        desbloquearFala();
        abrirTelaCheia(fr[cfg.destino], cfg.destino, fr[cfg.origem]);
        falar(fr[cfg.destino], cfg.destino);
      });
      li.appendChild(b);
      el.frases.appendChild(li);
    }
  }
  el.voltarCat.addEventListener('click', () => {
    categoriaAtual = null; el.listaFrases.hidden = true; el.categorias.hidden = false;
  });

  // ---------- Histórico ----------
  function adicionarHistorico(item) {
    historico.unshift(item);
    historico = historico.slice(0, MAX_HIST);
    salvarJSON('tv.hist', historico);
    renderHistorico();
  }
  function renderHistorico() {
    el.historico.innerHTML = '';
    el.historicoVazio.hidden = historico.length > 0;
    for (const h of historico) {
      const li = document.createElement('li');
      li.className = 'hist';
      const o = document.createElement('p'); o.className = 'orig';
      o.textContent = (IDIOMAS[h.de] ? IDIOMAS[h.de].bandeira : '') + ' ' + h.orig;
      const t = document.createElement('p'); t.className = 'trad'; t.lang = h.para;
      t.textContent = (IDIOMAS[h.para] ? IDIOMAS[h.para].bandeira : '') + ' ' + h.trad;
      const a = document.createElement('div'); a.className = 'acoes';
      const bOuvir = document.createElement('button'); bOuvir.className = 'secundario'; bOuvir.textContent = '🔊 Ouvir';
      bOuvir.addEventListener('click', () => falar(h.trad, h.para));
      const bCopiar = document.createElement('button'); bCopiar.className = 'secundario'; bCopiar.textContent = '📋 Copiar';
      bCopiar.addEventListener('click', () => copiar(h.trad));
      const bMostrar = document.createElement('button'); bMostrar.className = 'secundario'; bMostrar.textContent = '⛶ Mostrar';
      bMostrar.addEventListener('click', () => abrirTelaCheia(h.trad, h.para, h.orig));
      a.append(bOuvir, bCopiar, bMostrar);
      li.append(o, t, a);
      el.historico.appendChild(li);
    }
  }

  // ---------- Abas ----------
  function irPara(aba) {
    document.querySelectorAll('.aba').forEach(s => s.classList.toggle('ativa', s.id === 'aba-' + aba));
    document.querySelectorAll('.abas button').forEach(b => b.classList.toggle('ativa', b.dataset.ir === aba));
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-ir]');
    if (alvo) irPara(alvo.dataset.ir);
  });

  // ---------- Configurações ----------
  function renderVozesConfig() {
    el.cfgVozes.innerHTML = '';
    if (!temFala) { el.cfgVozes.textContent = 'Este navegador não tem síntese de voz.'; return; }
    for (const [lang, info] of Object.entries(IDIOMAS)) {
      const box = document.createElement('div'); box.className = 'voz';
      const usada = vozPara(lang);
      const titulo = document.createElement('label');
      titulo.textContent = info.bandeira + ' ' + info.nome + ' — em uso: ' + (usada ? usada.name + ' (' + normLang(usada.lang) + ')' : 'nenhuma voz encontrada');
      const linha = document.createElement('div'); linha.className = 'voz-linha';
      const sel = document.createElement('select');
      const auto = document.createElement('option'); auto.value = ''; auto.textContent = 'Automática';
      sel.appendChild(auto);
      for (const v of vozesDoIdioma(lang)) {
        const o = document.createElement('option');
        o.value = v.voiceURI; o.textContent = v.name + ' (' + normLang(v.lang) + ')';
        sel.appendChild(o);
      }
      // Voz escolhida que o iPhone ainda não entregou: continua aparecendo selecionada.
      const salva = cfg.vozes[lang];
      if (salva && ![...sel.options].some(o => o.value === salva)) {
        const o = document.createElement('option');
        o.value = salva;
        o.textContent = ((cfg.vozesNome || {})[lang] || salva).split('|')[0] + ' (carregando…)';
        sel.appendChild(o);
      }
      sel.value = salva || '';
      sel.addEventListener('change', () => {
        cfg.vozesNome = cfg.vozesNome || {};
        if (sel.value) {
          cfg.vozes[lang] = sel.value;
          const v = vozes.find(x => x.voiceURI === sel.value);
          if (v) cfg.vozesNome[lang] = v.name + '|' + normLang(v.lang);
        } else { delete cfg.vozes[lang]; delete cfg.vozesNome[lang]; }
        salvarCfg(); toast('Voz salva'); renderVozesConfig();
      });
      const teste = document.createElement('button'); teste.type = 'button'; teste.className = 'secundario'; teste.textContent = '▶︎';
      teste.setAttribute('aria-label', 'Testar voz');
      teste.addEventListener('click', () => {
        const amostra = { 'pt-BR': 'Olá! Tudo bem?', 'es-AR': '¡Hola! ¿Cómo andás?', 'en-US': 'Hello! How are you?' };
        falarIphone(amostra[lang], lang);
      });
      linha.append(sel, teste);
      box.append(titulo, linha);
      el.cfgVozes.appendChild(box);
    }
    const esp = vozesDoIdioma('es-AR').length;
    const det = document.createElement('details');
    const sum = document.createElement('summary');
    sum.textContent = 'O aparelho entregou ' + vozes.length + ' vozes ao app (' + esp + ' em espanhol). Ver todas';
    det.appendChild(sum);
    const ul = document.createElement('ul'); ul.className = 'todas-vozes';
    for (const v of vozes.slice().sort((a, b) => normLang(a.lang).localeCompare(normLang(b.lang)))) {
      const li = document.createElement('li');
      li.textContent = normLang(v.lang) + ' — ' + v.name + (v.localService ? '' : ' (online)');
      ul.appendChild(li);
    }
    det.appendChild(ul);
    det.open = detalhesAbertos;
    det.addEventListener('toggle', () => { detalhesAbertos = det.open; });
    el.cfgVozes.appendChild(det);
  }
  el.btnConfig.addEventListener('click', () => {
    el.cfgEmail.value = cfg.email;
    el.cfgAutoFala.checked = cfg.autoFala;
    el.cfgRio.checked = cfg.rio;
    el.cfgMotor.value = cfg.motor;
    carregarVozes(true);
    if (el.dlg.showModal) el.dlg.showModal(); else el.dlg.setAttribute('open', '');
  });
  el.cfgEmail.addEventListener('change', () => { cfg.email = el.cfgEmail.value.trim(); salvarCfg(); });
  el.cfgAutoFala.addEventListener('change', () => { cfg.autoFala = el.cfgAutoFala.checked; salvarCfg(); toast('Salvo'); });
  el.cfgRio.addEventListener('change', () => { cfg.rio = el.cfgRio.checked; salvarCfg(); toast('Salvo'); });
  el.cfgMotor.addEventListener('change', () => { cfg.motor = el.cfgMotor.value; salvarCfg(); toast('Salvo'); });
  el.dlg.addEventListener('close', () => { cfg.email = el.cfgEmail.value.trim(); salvarCfg(); });
  el.cfgLimparHist.addEventListener('click', () => {
    if (confirm('Apagar todo o histórico?')) { historico = []; salvarJSON('tv.hist', historico); renderHistorico(); toast('Histórico apagado'); }
  });

  // ---------- Online / offline ----------
  function atualizarRede() { el.avisoOffline.hidden = navigator.onLine; }
  window.addEventListener('online', atualizarRede);
  window.addEventListener('offline', atualizarRede);

  // ---------- Início ----------
  document.getElementById('versaoApp').textContent = VERSAO_APP;
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignora */ }
  preencherSelects();
  renderCategorias();
  renderHistorico();
  atualizarRede();

  if ('serviceWorker' in navigator) {
    // Quando uma versão nova do app assume, recarrega uma vez para usá-la já.
    const tinhaVersaoAntiga = !!navigator.serviceWorker.controller;
    let recarregou = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (tinhaVersaoAntiga && !recarregou) { recarregou = true; location.reload(); }
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
        .then((reg) => reg.update())
        .catch(() => {});
    });
  }
})();

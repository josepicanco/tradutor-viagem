/*
 * Camada "rioplatense": roda depois da tradução quando o destino é es-AR.
 * As listas abaixo são fáceis de editar: "palavra original": "palavra argentina".
 * Tudo em minúsculas; maiúsculas do texto são preservadas automaticamente.
 * Expressões com espaço (ex.: "gafas de sol") também funcionam.
 */
(function (global) {
  'use strict';

  // 1) Vocabulário da Espanha / espanhol neutro -> argentino
  const VOCABULARIO = {
    'fresa': 'frutilla', 'fresas': 'frutillas',
    'aguacate': 'palta', 'aguacates': 'paltas',
    'piscina': 'pileta', 'piscinas': 'piletas',
    'autobús': 'colectivo', 'autobus': 'colectivo', 'autobuses': 'colectivos',
    'camiseta': 'remera', 'camisetas': 'remeras',
    'móvil': 'celular', 'móviles': 'celulares',
    'teléfono móvil': 'celular',
    'coche': 'auto', 'coches': 'autos',
    'zumo': 'jugo', 'zumos': 'jugos',
    'patata': 'papa', 'patatas': 'papas',
    'ordenador portátil': 'notebook',
    'ordenador': 'computadora', 'ordenadores': 'computadoras',
    'melocotón': 'durazno', 'melocotones': 'duraznos',
    'judías verdes': 'chauchas',
    'guisantes': 'arvejas',
    'gambas': 'langostinos',
    'mantequilla': 'manteca',
    'nata': 'crema',
    'cacahuete': 'maní', 'cacahuetes': 'maníes',
    'plátano': 'banana', 'plátanos': 'bananas',
    'piña': 'ananá',
    'tarta': 'torta', 'tartas': 'tortas',
    'bocadillo': 'sándwich', 'bocadillos': 'sándwiches',
    'camarero': 'mozo', 'camarera': 'moza', 'camareros': 'mozos',
    'chaqueta': 'campera', 'cazadora': 'campera', 'chaquetas': 'camperas',
    'jersey': 'pulóver',
    'vaqueros': 'jeans',
    'calcetines': 'medias',
    'bañador': 'malla',
    'sujetador': 'corpiño',
    'bragas': 'bombacha',
    'gafas de sol': 'anteojos de sol', 'gafas': 'anteojos',
    'bolígrafo': 'birome',
    'cerillas': 'fósforos',
    'grifo': 'canilla',
    'nevera': 'heladera', 'frigorífico': 'heladera',
    'biberón': 'mamadera', 'biberones': 'mamaderas',
    'apartamento': 'departamento', 'apartamentos': 'departamentos',
    'aparcamiento': 'estacionamiento',
    'aparcar': 'estacionar',
    'conducir': 'manejar',
    'acera': 'vereda',
    'dinero': 'plata',
    'chaval': 'pibe', 'chavales': 'pibes',
    'enfadado': 'enojado', 'enfadada': 'enojada',
    'el metro': 'el subte', 'en metro': 'en subte',
    'maleta': 'valija', 'maletas': 'valijas',
    'coger': 'tomar', 'cojo': 'tomo', 'coge': 'toma', 'cogemos': 'tomamos',
    'aquí': 'acá', 'allí': 'allá'
  };

  // 2) Voseo: tú -> vos e as formas verbais mais comuns
  const VOSEO = {
    'tú': 'vos', 'ti': 'vos', 'contigo': 'con vos',
    'tienes': 'tenés', 'quieres': 'querés', 'puedes': 'podés', 'eres': 'sos',
    'sabes': 'sabés', 'vienes': 'venís', 'necesitas': 'necesitás', 'hablas': 'hablás',
    'haces': 'hacés', 'dices': 'decís', 'tomas': 'tomás', 'comes': 'comés',
    'vives': 'vivís', 'buscas': 'buscás', 'entiendes': 'entendés', 'prefieres': 'preferís',
    'piensas': 'pensás', 'conoces': 'conocés', 'sientes': 'sentís', 'duermes': 'dormís',
    'juegas': 'jugás', 'pides': 'pedís', 'sigues': 'seguís', 'vuelves': 'volvés',
    'pagas': 'pagás', 'oyes': 'oís', 'traes': 'traés', 'pones': 'ponés',
    'llegas': 'llegás', 'trabajas': 'trabajás', 'recuerdas': 'recordás', 'acuerdas': 'acordás',
    'crees': 'creés', 'escribes': 'escribís', 'abres': 'abrís', 'cierras': 'cerrás',
    'esperas': 'esperás', 'ayudas': 'ayudás', 'encuentras': 'encontrás', 'empiezas': 'empezás',
    'pon': 'poné', 'haz': 'hacé', 'ten': 'tené',
    'cambias': 'cambiás', 'gustas': 'gustás', 'llevas': 'llevás', 'miras': 'mirás',
    // imperativos com pronome (sem ambiguidade)
    'dime': 'decime', 'ayúdame': 'ayudame', 'tráeme': 'traeme', 'espérame': 'esperame',
    'llámame': 'llamame', 'escúchame': 'escuchame', 'siéntate': 'sentate', 'cállate': 'callate',
    'perdóname': 'perdoname', 'mírame': 'mirame', 'llévame': 'llevame', 'avísame': 'avisame'
  };

  // 3) vosotros -> ustedes
  const VOSOTROS = {
    'vosotros': 'ustedes', 'vosotras': 'ustedes', 'os': 'les',
    'vuestro': 'su', 'vuestra': 'su', 'vuestros': 'sus', 'vuestras': 'sus',
    'tenéis': 'tienen', 'queréis': 'quieren', 'podéis': 'pueden', 'sois': 'son',
    'estáis': 'están', 'sabéis': 'saben', 'vais': 'van', 'habéis': 'han',
    'necesitáis': 'necesitan', 'hacéis': 'hacen', 'coméis': 'comen', 'habláis': 'hablan'
  };

  // 4) Palavras que mudam de gênero ou número: o artigo vem junto
  //    (ex.: "el ordenador" -> "la computadora", "las gafas" -> "los anteojos").
  //    [original, argentina, gênero/número original, gênero/número novo]
  //    ms = masc. singular, fs = fem. singular, mp = masc. plural, fp = fem. plural
  const MUDA_GENERO = [
    ['ordenador', 'computadora', 'ms', 'fs'], ['ordenadores', 'computadoras', 'mp', 'fp'],
    ['ordenador portátil', 'notebook', 'ms', 'fs'],
    ['bolígrafo', 'birome', 'ms', 'fs'],
    ['cerillas', 'fósforos', 'fp', 'mp'],
    ['bañador', 'malla', 'ms', 'fs'],
    ['grifo', 'canilla', 'ms', 'fs'],
    ['frigorífico', 'heladera', 'ms', 'fs'],
    ['biberón', 'mamadera', 'ms', 'fs'], ['biberones', 'mamaderas', 'mp', 'fp'],
    ['dinero', 'plata', 'ms', 'fs'],
    ['plátano', 'banana', 'ms', 'fs'], ['plátanos', 'bananas', 'mp', 'fp'],
    ['piña', 'ananá', 'fs', 'ms'],
    ['gambas', 'langostinos', 'fp', 'mp'],
    ['guisantes', 'arvejas', 'mp', 'fp'],
    ['gafas', 'anteojos', 'fp', 'mp'], ['gafas de sol', 'anteojos de sol', 'fp', 'mp'],
    ['bragas', 'bombacha', 'fp', 'fs']
  ];
  const ARTIGOS = {
    ms: ['el', 'un', 'este', 'ese', 'del', 'al'],
    fs: ['la', 'una', 'esta', 'esa', 'de la', 'a la'],
    mp: ['los', 'unos', 'estos', 'esos', 'de los', 'a los'],
    fp: ['las', 'unas', 'estas', 'esas', 'de las', 'a las']
  };
  const COM_ARTIGO = {};
  for (const [de, para, gDe, gPara] of MUDA_GENERO) {
    ARTIGOS[gDe].forEach((art, i) => { COM_ARTIGO[art + ' ' + de] = ARTIGOS[gPara][i] + ' ' + para; });
  }

  const TODAS = Object.assign({}, VOCABULARIO, VOSEO, VOSOTROS, COM_ARTIGO);

  function escaparRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Uma única regex, chaves mais longas primeiro, com limites de palavra Unicode
  // (\b do JavaScript não entende letras acentuadas).
  const chaves = Object.keys(TODAS).sort((a, b) => b.length - a.length);
  const padrao = chaves.map(k => escaparRegex(k).replace(/ /g, '\\s+')).join('|');
  const REGEX = new RegExp('(?<![\\p{L}\\p{N}])(' + padrao + ')(?![\\p{L}\\p{N}])', 'giu');

  // "vale" só vira "dale" quando é interjeição solta ("Vale.", "Vale, gracias"),
  // nunca em "¿Cuánto vale?".
  const REGEX_VALE = /(^|[¡¿.!?;:\n]\s*)(vale)(?=\s*(?:[,.!?;:]|$))/gimu;

  function copiarCaixa(original, novo) {
    const letras = original.replace(/[^\p{L}]/gu, '');
    if (letras.length > 1 && letras === letras.toUpperCase() && letras !== letras.toLowerCase()) {
      return novo.toUpperCase();
    }
    const primeira = original.charAt(0);
    if (primeira !== primeira.toLowerCase()) {
      return novo.charAt(0).toUpperCase() + novo.slice(1);
    }
    return novo;
  }

  /** Aplica a camada. Devolve { texto, trocas: [{de, para}] }. */
  function aplicar(texto) {
    const trocas = [];
    let saida = String(texto).replace(REGEX, (m) => {
      const chave = m.toLowerCase().replace(/\s+/g, ' ');
      const alvo = TODAS[chave];
      if (!alvo) return m;
      const novo = copiarCaixa(m, alvo);
      trocas.push({ de: m, para: novo });
      return novo;
    });
    saida = saida.replace(REGEX_VALE, (all, antes, palavra) => {
      const novo = copiarCaixa(palavra, 'dale');
      trocas.push({ de: palavra, para: novo });
      return antes + novo;
    });
    return { texto: saida, trocas };
  }

  global.Rioplatense = { aplicar, VOCABULARIO, VOSEO, VOSOTROS };
})(typeof globalThis !== 'undefined' ? globalThis : this);

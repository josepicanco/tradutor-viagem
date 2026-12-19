// Testa a tradução (MyMemory) em todos os pares e mostra antes/depois da camada rioplatense.
// Uso: node tools/testar-traducao.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('../rioplatense.js');
const { aplicar } = globalThis.Rioplatense;

const FRASES = {
  'pt-BR': ['Você tem suco de morango e abacate?', 'Você pode pegar o ônibus até a piscina?', 'Vocês querem batatas fritas? Tudo bem, você sabe onde fica o banheiro?'],
  'en-US': ['Do you have strawberry juice?', 'You can take the bus to the pool.', 'Can you help me with my suitcase? I need a car.'],
  'es-AR': ['¿Tenés sillita para bebé?', 'Necesito pañales y leche en polvo.', '¿Cuánto sale el colectivo hasta el centro?']
};
const PARES = [['pt-BR','es-AR'],['es-AR','pt-BR'],['pt-BR','en-US'],['en-US','pt-BR'],['en-US','es-AR'],['es-AR','en-US']];

for (const [de, para] of PARES) {
  console.log(`\n=== ${de} → ${para} ===`);
  for (const q of FRASES[de]) {
    const url = 'https://api.mymemory.translated.net/get?' + new URLSearchParams({ q, langpair: `${de}|${para}` });
    const r = await fetch(url).then(x => x.json());
    const bruto = r.responseData.translatedText;
    console.log(`• ${q}\n  MyMemory: ${bruto}`);
    if (para === 'es-AR') {
      const { texto, trocas } = aplicar(bruto);
      console.log(`  Rioplat.: ${texto}${trocas.length ? '  [' + trocas.map(t => t.de + '→' + t.para).join(', ') + ']' : '  [sem trocas]'}`);
    }
  }
}

console.log('\n=== Camada sozinha (espanhol da Espanha) ===');
for (const s of [
  'Vale, ¿tú tienes zumo de fresa? Coge el autobús.',
  '¿Cuánto vale la camiseta? ¿Puedes ayudarme con el móvil?',
  'VOSOTROS PODÉIS DEJAR VUESTRAS MALETAS AQUÍ. ¿Os gusta la piscina?',
  'Las gafas de sol están en el coche. Eres muy amable, dime si quieres patatas.',
  'Tuvimos un viaje tranquilo; el autobusero cogía fresas en Tucumán.'
]) {
  const { texto } = aplicar(s);
  console.log(`• ${s}\n  → ${texto}`);
}

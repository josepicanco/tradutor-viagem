# Tradutor de Viagem

Tradutor de bolso (PWA) para o iPhone: **português (Brasil)**, **espanhol rioplatense (Argentina)** e **inglês (EUA)**.
Tudo gratuito: sem chave de API, sem servidor, sem custo.

## O que ele faz

- Traduz entre os 3 idiomas, em qualquer combinação, com botão ⇄ para inverter.
- Tradução pela API pública do [MyMemory](https://mymemory.translated.net/doc/spec.php), chamada direto do navegador (sem chave).
- **Camada rioplatense**: quando o destino é espanhol, troca o vocabulário da Espanha pelo argentino
  (fresa → frutilla, autobús → colectivo, coche → auto…), aplica o voseo (tú tienes → vos tenés)
  e troca vosotros por ustedes. As listas ficam em [`rioplatense.js`](rioplatense.js), fáceis de editar.
- Texto traduzido grande, botão **Mostrar** (tela cheia, letras enormes, com botão para girar 180°),
  **Ouvir** com a voz do próprio iPhone e fala automática (dá para desligar).
- Microfone (quando o Safari oferece reconhecimento de voz) e o ditado do teclado do iPhone.
- **Frases rápidas offline**: 6 categorias × 10 frases escritas à mão ([`frases.js`](frases.js)).
- Histórico das últimas 30 traduções (só no aparelho), com Ouvir, Copiar e Mostrar.
- Modo escuro automático.

## Instalar no iPhone

1. Abra o endereço do app no **Safari**.
2. Toque em **Compartilhar** (quadrado com a seta) › **Adicionar à Tela de Início** › **Adicionar**.
3. Abra pelo ícone uma vez com internet: o app e as frases rápidas ficam guardados para funcionar offline.

Dicas:
- **Vozes melhores**: Ajustes › Acessibilidade › Conteúdo Falado › Vozes › Espanhol: baixe uma voz
  da Argentina, do México ou dos EUA (as versões "Melhorada" soam bem mais naturais). Depois escolha em ⚙️ › Vozes.
- **Limite diário**: o MyMemory dá cerca de 5 mil caracteres por dia sem cadastro. Informe seu e-mail em ⚙️
  para subir para cerca de 50 mil.
- Se o som não sair, confira se a chave do modo silencioso (lateral do iPhone) está desligada.

## Abrir no computador

O service worker precisa de um servidor (não funciona abrindo o `index.html` com dois cliques):

```powershell
cd C:\Users\usuario\projetos\tradutor-viagem
python -m http.server 4173
```

Depois abra http://localhost:4173.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A tela (abas Traduzir, Frases, Histórico e as Configurações) |
| `styles.css` | Visual mobile-first, modo escuro |
| `app.js` | Tradução, voz, microfone, tela cheia, histórico, configurações |
| `rioplatense.js` | Camada rioplatense (listas editáveis) |
| `frases.js` | Frases rápidas nos 3 idiomas |
| `sw.js` | Service worker (offline). **Ao mudar qualquer arquivo, suba a `VERSAO`** |
| `manifest.json`, `icons/` | Dados do PWA e ícones |
| `tools/testar-traducao.mjs` | Teste: `node tools/testar-traducao.mjs` |
| `tools/gerar_icones.py` | Regera os PNGs do ícone (Pillow) |

## Limites conhecidos

- O MyMemory aceita até 500 caracteres por pedido.
- A camada rioplatense troca palavras soltas: um adjetivo depois de um substantivo que mudou de gênero
  pode ficar sem concordância. "Vale" só vira "dale" quando aparece sozinho ("Vale, gracias"), nunca em "¿Cuánto vale?".
- O reconhecimento de voz depende do Safari; sem ele, o botão 🎤 some e o ditado do teclado continua funcionando.

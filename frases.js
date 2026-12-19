/*
 * Frases rápidas (funcionam offline). Escritas à mão nos 3 idiomas.
 * Para editar: cada frase tem "pt-BR", "es-AR" e "en-US".
 */
(function (global) {
  'use strict';

  const f = (pt, es, en) => ({ 'pt-BR': pt, 'es-AR': es, 'en-US': en });

  global.FRASES = [
    {
      id: 'restaurante', icone: '🍽️', nome: 'Restaurante',
      frases: [
        f('Uma mesa para quatro, por favor.', 'Una mesa para cuatro, por favor.', 'A table for four, please.'),
        f('Pode me trazer o cardápio, por favor?', '¿Me traés la carta, por favor?', 'Could you bring me the menu, please?'),
        f('A conta, por favor.', '¿Me traés la cuenta, por favor?', 'Could we have the check, please?'),
        f('Água sem gás, por favor.', 'Agua sin gas, por favor.', 'Still water, please.'),
        f('O que você recomenda?', '¿Qué me recomendás?', 'What do you recommend?'),
        f('Sou alérgico a frutos do mar.', 'Soy alérgico a los mariscos.', 'I\'m allergic to seafood.'),
        f('Tem opção vegetariana?', '¿Tenés alguna opción vegetariana?', 'Do you have a vegetarian option?'),
        f('A carne ao ponto, por favor.', 'La carne a punto, por favor.', 'I\'d like my steak medium, please.'),
        f('A gorjeta está incluída?', '¿La propina está incluida?', 'Is the tip included?'),
        f('Pode embalar para viagem?', '¿Me lo ponés para llevar?', 'Can I get this to go?')
      ]
    },
    {
      id: 'transporte', icone: '🚕', nome: 'Uber / transporte',
      frases: [
        f('Pode me levar a este endereço?', '¿Me llevás a esta dirección?', 'Can you take me to this address?'),
        f('Quanto custa até o centro?', '¿Cuánto sale hasta el centro?', 'How much is it to downtown?'),
        f('Pode parar aqui, por favor.', 'Pará acá, por favor.', 'Please stop here.'),
        f('Estou esperando na porta.', 'Estoy esperando en la puerta.', 'I\'m waiting at the door.'),
        f('Pode abrir o porta-malas?', '¿Me abrís el baúl?', 'Could you open the trunk?'),
        f('Tem cadeirinha de carro para bebê?', '¿Tenés silla de auto para bebé?', 'Do you have a car seat for a baby?'),
        f('Onde fica o ponto de ônibus?', '¿Dónde queda la parada del colectivo?', 'Where is the bus stop?'),
        f('Onde compro o cartão SUBE?', '¿Dónde compro la tarjeta SUBE?', 'Where can I buy a SUBE card?'),
        f('Para o aeroporto, por favor.', 'Al aeropuerto, por favor.', 'To the airport, please.'),
        f('Pode ligar o ar-condicionado?', '¿Podés prender el aire?', 'Could you turn on the AC?')
      ]
    },
    {
      id: 'hotel', icone: '🏨', nome: 'Hotel',
      frases: [
        f('Tenho uma reserva no nome de…', 'Tengo una reserva a nombre de…', 'I have a reservation under the name…'),
        f('A que horas é o café da manhã?', '¿A qué hora es el desayuno?', 'What time is breakfast?'),
        f('Qual é a senha do Wi-Fi?', '¿Cuál es la clave del wifi?', 'What\'s the Wi-Fi password?'),
        f('Pode trazer um berço para o quarto?', '¿Nos pueden traer una cuna a la habitación?', 'Could you bring a crib to the room?'),
        f('Precisamos de mais toalhas.', 'Necesitamos más toallas.', 'We need more towels.'),
        f('O ar-condicionado não funciona.', 'El aire acondicionado no anda.', 'The air conditioning isn\'t working.'),
        f('A que horas é o check-out?', '¿A qué hora es el check-out?', 'What time is check-out?'),
        f('Podemos deixar as malas aqui?', '¿Podemos dejar las valijas acá?', 'Can we leave our bags here?'),
        f('Pode chamar um táxi para nós?', '¿Nos pedís un taxi, por favor?', 'Could you call a taxi for us?'),
        f('Tem micro-ondas para esquentar a mamadeira?', '¿Tienen microondas para calentar la mamadera?', 'Is there a microwave to warm the baby bottle?')
      ]
    },
    {
      id: 'bebe', icone: '💊', nome: 'Farmácia / bebê',
      frases: [
        f('Preciso de fraldas tamanho M.', 'Necesito pañales talle M.', 'I need size M diapers.'),
        f('Onde encontro leite em pó para bebê?', '¿Dónde encuentro leche en polvo para bebé?', 'Where can I find baby formula?'),
        f('Meu bebê está com febre.', 'Mi bebé tiene fiebre.', 'My baby has a fever.'),
        f('Tem cadeirinha para bebê?', '¿Tenés sillita para bebé?', 'Do you have a high chair for a baby?'),
        f('Tem remédio para febre infantil?', '¿Tenés algo para la fiebre para chicos?', 'Do you have fever medicine for children?'),
        f('Onde fica a farmácia mais próxima?', '¿Dónde queda la farmacia más cercana?', 'Where is the nearest pharmacy?'),
        f('Tem lenço umedecido?', '¿Tenés toallitas húmedas?', 'Do you have baby wipes?'),
        f('Preciso de um termômetro.', 'Necesito un termómetro.', 'I need a thermometer.'),
        f('Tem um trocador de fraldas?', '¿Hay un cambiador para bebés?', 'Is there a baby changing table?'),
        f('Precisa de receita?', '¿Hace falta receta?', 'Do I need a prescription?')
      ]
    },
    {
      id: 'compras', icone: '🛍️', nome: 'Compras',
      frases: [
        f('Quanto custa?', '¿Cuánto sale?', 'How much is it?'),
        f('Só estou olhando, obrigado.', 'Solo estoy mirando, gracias.', 'I\'m just looking, thanks.'),
        f('Tem um tamanho maior?', '¿Tenés un talle más grande?', 'Do you have a bigger size?'),
        f('Tem um tamanho menor?', '¿Tenés un talle más chico?', 'Do you have a smaller size?'),
        f('Posso experimentar?', '¿Me lo puedo probar?', 'Can I try it on?'),
        f('Aceita cartão de crédito?', '¿Aceptan tarjeta de crédito?', 'Do you take credit cards?'),
        f('Tem desconto pagando em dinheiro?', '¿Hay descuento pagando en efectivo?', 'Is there a discount for cash?'),
        f('Pode fazer um preço melhor?', '¿Me hacés un mejor precio?', 'Can you give me a better price?'),
        f('Pode embrulhar para presente?', '¿Me lo envolvés para regalo?', 'Could you gift-wrap it?'),
        f('Onde fica o caixa?', '¿Dónde está la caja?', 'Where is the checkout?')
      ]
    },
    {
      id: 'emergencia', icone: '🚨', nome: 'Emergência',
      nota: 'Argentina: 911 polícia · 107 ambulância (SAME) · 100 bombeiros',
      frases: [
        f('Socorro!', '¡Ayuda!', 'Help!'),
        f('Chame uma ambulância!', '¡Llamá a una ambulancia!', 'Call an ambulance!'),
        f('Preciso de um médico.', 'Necesito un médico.', 'I need a doctor.'),
        f('Onde fica o hospital mais próximo?', '¿Dónde queda el hospital más cercano?', 'Where is the nearest hospital?'),
        f('Chame a polícia!', '¡Llamá a la policía!', 'Call the police!'),
        f('Fui roubado.', 'Me robaron.', 'I\'ve been robbed.'),
        f('Perdi meu passaporte.', 'Perdí mi pasaporte.', 'I lost my passport.'),
        f('Meu filho se perdeu.', 'Se me perdió mi hijo.', 'My child is lost.'),
        f('Sou brasileiro. Onde fica o consulado do Brasil?', 'Soy brasileño. ¿Dónde queda el consulado de Brasil?', 'I\'m Brazilian. Where is the Brazilian consulate?'),
        f('Não falo bem o seu idioma. Fale devagar, por favor.', 'No hablo bien tu idioma. ¿Podés hablar despacio?', 'I don\'t speak your language well. Please speak slowly.')
      ]
    }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);

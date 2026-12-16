// In every question each character appears exactly once: as an option's main match
// (2 points) or as its second match (1 point). Each is a main match in 5 of the 10
// questions, so nobody has a head start.
export const characters = {
  naruto: {
    name: 'Naruto Uzumaki', emoji: '🍥', color: '#ff9d45', title: 'O coração que não desiste',
    text: 'Você entra em qualquer lugar fazendo barulho e sai de lá com amigos novos. Pode até não ter um plano, mas tem uma teimosia que convence todo mundo a tentar mais uma vez.',
    strength: 'Transformar rival em amigo', weakness: 'Ler as instruções antes de começar'
  },
  sasuke: {
    name: 'Sasuke Uchiha', emoji: '⚡', color: '#8f9bff', title: 'O talento de poucas palavras',
    text: 'Você tem objetivos claros, padrões altos e zero paciência para conversa fiada. Quem vê de fora acha frieza; quem conhece sabe que você se importa muito mais do que admite.',
    strength: 'Foco absoluto', weakness: 'Pedir ajuda'
  },
  sakura: {
    name: 'Sakura Haruno', emoji: '🌸', color: '#ff8fb8', title: 'A força que pegou todo mundo de surpresa',
    text: 'Você estuda, se organiza e evolui sem fazer alarde, até o dia em que todos percebem do que você é capaz. Cuida de quem ama, mas ninguém abusa da sua boa vontade duas vezes.',
    strength: 'Aprender qualquer coisa', weakness: 'Pavio curto com gente folgada'
  },
  kakashi: {
    name: 'Kakashi Hatake', emoji: '📖', color: '#b9c4d0', title: 'A calma em pessoa (e em atraso)',
    text: 'Você parece estar sempre distraído, mas percebe tudo. Resolve problemas complicados com tranquilidade, guarda suas histórias para si e tem uma desculpa criativa para cada atraso.',
    strength: 'Manter a calma no caos', weakness: 'Chegar na hora'
  },
  shikamaru: {
    name: 'Shikamaru Nara', emoji: '☁️', color: '#9ccc83', title: 'O gênio que preferia estar dormindo',
    text: 'Você acha quase tudo um saco, e é por isso que encontra sempre o caminho mais inteligente. Quando a situação aperta, já pensou em dez jogadas enquanto os outros discutem a primeira.',
    strength: 'Estratégia', weakness: 'Levantar do sofá'
  },
  hinata: {
    name: 'Hinata Hyuga', emoji: '🪻', color: '#c0a6f5', title: 'A coragem silenciosa',
    text: 'Você é gentileza pura, observa mais do que fala e às vezes duvida do próprio valor. Só que, quando alguém que você ama precisa, sua coragem aparece e não recua.',
    strength: 'Lealdade', weakness: 'Dizer o que sente de primeira'
  },
  gaara: {
    name: 'Gaara', emoji: '🏜️', color: '#e08a68', title: 'De muralha a porto seguro',
    text: 'Você demora a confiar e nem sempre sabe mostrar afeto, mas aprendeu muito com o que viveu. Quem conquista um lugar no seu mundo ganha proteção para a vida toda.',
    strength: 'Proteger os seus', weakness: 'Conversa de elevador'
  },
  lee: {
    name: 'Rock Lee', emoji: '🥋', color: '#5fcf80', title: 'O fogo da juventude',
    text: 'Você troca atalho por esforço e ainda sorri no processo. Sua empolgação é contagiante, suas metas são absurdas e, de algum jeito, você cumpre quase todas.',
    strength: 'Disciplina', weakness: 'Conhecer a palavra "descanso"'
  },
  itachi: {
    name: 'Itachi Uchiha', emoji: '🐦‍⬛', color: '#f0626b', title: 'O peso do mundo, em silêncio',
    text: 'Você pensa muito à frente e carrega preocupações que ninguém imagina. Prefere ser mal interpretado a ver alguém querido sofrer. Um lembrete: você também pode dividir o peso.',
    strength: 'Enxergar o quadro completo', weakness: 'Contar o que está acontecendo'
  },
  pain: {
    name: 'Pain', emoji: '🌀', color: '#ffb05c', title: 'O visionário intenso',
    text: 'Você não quer melhorar um detalhe, quer mudar tudo. Sente as injustiças de um jeito profundo e defende suas ideias com discursos memoráveis. Só cuidado para não achar que existe um único caminho.',
    strength: 'Convicção', weakness: 'Aceitar um "depende"'
  },
  jiraiya: {
    name: 'Jiraiya', emoji: '🐸', color: '#ff7d6b', title: 'O sábio sem juízo',
    text: 'Você coleciona viagens, histórias e vergonhas alheias. As pessoas vêm pela risada e ficam pelos conselhos, porque por trás da bagunça existe alguém que entende muito da vida.',
    strength: 'Inspirar os outros', weakness: 'Ser levado a sério'
  },
  tsunade: {
    name: 'Tsunade', emoji: '💎', color: '#7fdcc0', title: 'A liderança que não leva desaforo',
    text: 'Você resolve, cuida e manda, geralmente ao mesmo tempo. Tem temperamento forte, coração maior ainda e uma confiança que sobrevive até a uma sequência terrível de azar.',
    strength: 'Assumir a responsabilidade', weakness: 'Parar de apostar quando está perdendo'
  }
};

const option = (text, main, second) => ({ text, main, second });

export const questions = [
  { text: 'Sexta à noite, agenda livre. Qual é o plano?', options: [
    option('Juntar todo mundo para comer. Quanto mais gente, melhor', 'naruto', 'sakura'),
    option('Nada. Absolutamente nada', 'shikamaru', 'kakashi'),
    option('Sair sem rumo e voltar com uma história', 'jiraiya', 'tsunade'),
    option('Filme e cobertinha com alguém especial', 'hinata', 'gaara'),
    option('Treinar, ué', 'lee', 'sasuke'),
    option('Um tempo a sós, pensando na vida', 'itachi', 'pain')
  ] },
  { text: 'Alguém próximo pisou na bola com você. E agora?', options: [
    option('Corto contato e sigo em frente', 'sasuke', 'itachi'),
    option('Dou uma bronca e depois ajudo a consertar', 'sakura', 'naruto'),
    option('Finjo que não vi, mas anotei mentalmente', 'kakashi', 'shikamaru'),
    option('Fico na minha, sem deixar de estar por perto', 'gaara', 'hinata'),
    option('Reflito sobre por que as pessoas se machucam', 'pain', 'jiraiya'),
    option('Explodo e, cinco minutos depois, já passou', 'tsunade', 'lee')
  ] },
  { text: 'Trabalho em grupo. Qual é o seu papel?', options: [
    option('Animo a equipe, mesmo sem ter entendido o tema', 'naruto', 'lee'),
    option('Faço a minha parte por conta própria', 'sasuke', 'gaara'),
    option('Organizo tudo e cuido dos prazos', 'sakura', 'hinata'),
    option('Descubro o jeito que dá menos trabalho', 'shikamaru', 'kakashi'),
    option('Assumo o comando, porque já sei o que precisa ser feito', 'pain', 'tsunade'),
    option('Apareço no final com a ideia que ninguém teve', 'jiraiya', 'itachi')
  ] },
  { text: 'Com sinceridade: qual é o seu maior defeito?', options: [
    option('Atraso, sempre com uma ótima desculpa', 'kakashi', 'shikamaru'),
    option('Guardo o que sinto', 'hinata', 'sakura'),
    option('Pareço estar com raiva quando só estou em silêncio', 'gaara', 'sasuke'),
    option('Não sei a hora de parar', 'lee', 'naruto'),
    option('Escondo os problemas para não preocupar ninguém', 'itachi', 'pain'),
    option('Gasto e arrisco mais do que deveria', 'tsunade', 'jiraiya')
  ] },
  { text: 'Escolha uma refeição:', options: [
    option('Lámen, a qualquer hora do dia', 'naruto', 'hinata'),
    option('Algo simples, comido antes que alguém perceba', 'kakashi', 'itachi'),
    option('Algo salgado. Doce, não, obrigado', 'gaara', 'sasuke'),
    option('Um prato desconhecido no meio de uma viagem', 'jiraiya', 'pain'),
    option('O mais apimentado do cardápio, como desafio', 'lee', 'sakura'),
    option('Um jantar caprichado, com brinde no fim do dia', 'tsunade', 'shikamaru')
  ] },
  { text: 'O que mais move você?', options: [
    option('Provar que superei tudo o que passei', 'sasuke', 'gaara'),
    option('Evoluir até ninguém mais duvidar de mim', 'sakura', 'lee'),
    option('Uma vida tranquila, sem dor de cabeça', 'shikamaru', 'kakashi'),
    option('Ter coragem por quem eu amo', 'hinata', 'naruto'),
    option('Proteger os meus, mesmo sem receber crédito', 'itachi', 'tsunade'),
    option('Mudar o mundo de um jeito definitivo', 'pain', 'jiraiya')
  ] },
  { text: 'Um amigo em crise pede a sua ajuda. Você…', options: [
    option('Vai direto ao ponto: "para de reclamar e resolve"', 'sasuke', 'tsunade'),
    option('Dá um conselho que só vai fazer sentido daqui a três dias', 'kakashi', 'itachi'),
    option('Analisa as opções e monta um plano', 'shikamaru', 'sakura'),
    option('Grita "VOCÊ CONSEGUE!" e chama para correr', 'lee', 'naruto'),
    option('Conta uma história da sua vida, um pouco exagerada', 'jiraiya', 'pain'),
    option('Fica ao lado dele, mesmo que em silêncio', 'hinata', 'gaara')
  ] },
  { text: 'Escolha um poder:', options: [
    option('Me multiplicar para dar conta de tudo', 'naruto', 'lee'),
    option('Uma força absurda que ninguém espera', 'sakura', 'hinata'),
    option('Um escudo que me defende sem eu precisar me mexer', 'gaara', 'shikamaru'),
    option('Criar ilusões perfeitas', 'itachi', 'kakashi'),
    option('Controlar a gravidade', 'pain', 'sasuke'),
    option('Curar qualquer ferida e nunca envelhecer', 'tsunade', 'jiraiya')
  ] },
  { text: 'Você perdeu algo que queria muito ganhar. Qual é a reação?', options: [
    option('Levanto e aviso que da próxima vez é meu', 'naruto', 'lee'),
    option('Fico remoendo até virar combustível', 'sasuke', 'pain'),
    option('Choro um pouco e volto mais forte', 'hinata', 'sakura'),
    option('Me fecho por um tempo para entender o que houve', 'gaara', 'kakashi'),
    option('Aceito. Eu já tinha previsto esse cenário', 'itachi', 'shikamaru'),
    option('Revanche agora, valendo o dobro', 'tsunade', 'jiraiya')
  ] },
  { text: 'Como seus amigos descrevem você?', options: [
    option('Inteligente, e é melhor não provocar', 'sakura', 'tsunade'),
    option('Um mistério, com mais talento do que aparenta', 'kakashi', 'itachi'),
    option('Genial, mas sem paciência para quase nada', 'shikamaru', 'sasuke'),
    option('Pura intensidade, dedicação e um coração enorme', 'lee', 'hinata'),
    option('Uma pessoa séria, de opiniões fortes', 'pain', 'gaara'),
    option('Sem noção, mas com conselhos surpreendentemente bons', 'jiraiya', 'naruto')
  ] }
];

// answers: one option index per question. Ties go to whoever was a main match most
// recently, so the same answers always give the same result.
export function rank(answers) {
  const board = Object.fromEntries(Object.keys(characters).map((id) => [id, { id, points: 0, last: -1 }]));
  answers.forEach((choice, i) => {
    const { main, second } = questions[i].options[choice];
    board[main].points += 2;
    board[main].last = i;
    board[second].points += 1;
  });
  return Object.values(board).sort((a, b) => b.points - a.points || b.last - a.last);
}

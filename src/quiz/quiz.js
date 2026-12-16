import { characters, questions, rank } from './data.js';

const root = document.getElementById('quiz');
let answers = [];

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name === 'className') node.className = value;
    else if (name === 'text') node.textContent = value;
    else if (name === 'onclick') node.addEventListener('click', value);
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

function button(className, text, onclick, props = {}) {
  return el('button', { type: 'button', className, text, onclick, ...props });
}

function show(nodes, focus = true) {
  root.replaceChildren(...nodes);
  window.scrollTo(0, 0);
  if (focus) root.querySelector('h1, h2').focus();
}

function emoji(text) {
  return el('div', { className: 'big-emoji', 'aria-hidden': 'true', text });
}

function showIntro(focus) {
  answers = [];
  show(
    [
      el('section', { className: 'card intro' }, [
        emoji('🍥'),
        el('h1', { tabindex: '-1', text: 'Qual personagem de Naruto você é?' }),
        el('p', {
          text: `${questions.length} perguntas, ${Object.keys(characters).length} resultados possíveis e nenhuma base científica. Responda com a primeira coisa que vier à cabeça.`
        }),
        button('btn-primary', 'Começar o teste', () => showQuestion(0))
      ])
    ],
    focus
  );
}

function showQuestion(index) {
  const question = questions[index];
  show([
    el('div', { className: 'step' }, [
      el('span', { text: `Pergunta ${index + 1} de ${questions.length}` }),
      button('btn-dark', '← Voltar', () => (index ? showQuestion(index - 1) : showIntro()))
    ]),
    el('progress', { max: questions.length, value: index, 'aria-label': 'Progresso do teste' }),
    el('h2', { tabindex: '-1', text: question.text }),
    el(
      'div',
      { className: 'options' },
      question.options.map(({ text }, choice) =>
        button(
          'option',
          text,
          () => {
            answers[index] = choice;
            if (index + 1 < questions.length) showQuestion(index + 1);
            else showResult();
          },
          { 'aria-pressed': String(answers[index] === choice) }
        )
      )
    )
  ]);
}

function trait(label, value) {
  return el('div', {}, [el('dt', { text: label }), el('dd', { text: value })]);
}

function showResult() {
  const [first, second] = rank(answers).map(({ id }) => characters[id]);
  const copied = el('p', { className: 'copied', role: 'status' });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${first.emoji} Fiz o teste "Qual personagem de Naruto você é?" e deu ${first.name}: ${first.title}!`
      );
      copied.textContent = 'Resultado copiado!';
    } catch {
      copied.textContent = 'Não deu para copiar. Tente de novo.';
    }
  };
  const card = el('section', { className: 'card result' }, [
    emoji(first.emoji),
    el('p', { className: 'kicker', text: 'Seu resultado é' }),
    el('h2', { tabindex: '-1', text: first.name }),
    el('p', { className: 'subtitle', text: first.title }),
    el('p', { className: 'description', text: first.text }),
    el('dl', { className: 'traits' }, [
      trait('Ponto forte', first.strength),
      trait('Ponto fraco', first.weakness),
      trait('Com uma pitada de', `${second.emoji} ${second.name}`)
    ]),
    el('div', { className: 'actions' }, [
      button('btn-primary', 'Copiar resultado', copy),
      button('btn-secondary', 'Refazer o teste', () => showIntro())
    ]),
    copied
  ]);
  card.style.setProperty('--accent', first.color);
  show([card]);
}

showIntro(false);

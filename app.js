(() => {
  'use strict';

  const dataset = window.CNEXAMS_DATASET;
  if (!dataset || !Array.isArray(dataset.questions)) {
    throw new Error('CNExams dataset is not loaded.');
  }

  const datasetBase = 'data/gaokao/2026/guangdong/chemistry/';
  const questions = dataset.questions.slice().sort((a, b) => a.number - b.number);
  const state = {
    filtered: questions,
    currentNumber: questions[0]?.number ?? 1,
    view: 'question',
  };

  const elements = {
    questionCount: document.getElementById('questionCount'),
    figureCount: document.getElementById('figureCount'),
    visibleCount: document.getElementById('visibleCount'),
    searchInput: document.getElementById('searchInput'),
    questionList: document.getElementById('questionList'),
    questionType: document.getElementById('questionType'),
    questionPages: document.getElementById('questionPages'),
    questionTitle: document.getElementById('questionTitle'),
    questionText: document.getElementById('questionText'),
    questionFigures: document.getElementById('questionFigures'),
    questionPageFigure: document.getElementById('questionPageFigure'),
    questionPageImage: document.getElementById('questionPageImage'),
    answerText: document.getElementById('answerText'),
    explanationText: document.getElementById('explanationText'),
    answerFigures: document.getElementById('answerFigures'),
    answerPageFigure: document.getElementById('answerPageFigure'),
    answerPageImage: document.getElementById('answerPageImage'),
    compareQuestionPage: document.getElementById('compareQuestionPage'),
    compareAnswerPage: document.getElementById('compareAnswerPage'),
    compareQuestionImage: document.getElementById('compareQuestionImage'),
    compareAnswerImage: document.getElementById('compareAnswerImage'),
    pageIndicator: document.getElementById('pageIndicator'),
    prevButton: document.getElementById('prevButton'),
    nextButton: document.getElementById('nextButton'),
    blankPaperLink: document.getElementById('blankPaperLink'),
    solutionPaperLink: document.getElementById('solutionPaperLink'),
  };

  function assetUrl(path) {
    return new URL(path, new URL(datasetBase, window.location.href)).href;
  }

  function currentQuestion() {
    return questions.find((question) => question.number === state.currentNumber) ?? questions[0];
  }

  function plainText(value) {
    return String(value ?? '').replace(/\s+/g, ' ').trim();
  }

  function renderList() {
    elements.questionList.replaceChildren();
    elements.visibleCount.textContent = String(state.filtered.length);

    if (!state.filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = '没有匹配的题目';
      elements.questionList.append(empty);
      return;
    }

    for (const question of state.filtered) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'question-item' + (question.number === state.currentNumber ? ' active' : '');
      button.dataset.number = String(question.number);
      button.setAttribute('aria-current', question.number === state.currentNumber ? 'true' : 'false');

      const number = document.createElement('span');
      number.className = 'question-number';
      number.textContent = String(question.number).padStart(2, '0');

      const summary = document.createElement('span');
      summary.className = 'question-summary';
      const title = document.createElement('strong');
      title.textContent = `第 ${question.number} 题 · ${question.type}`;
      const preview = document.createElement('small');
      preview.textContent = plainText(question.question).slice(0, 42);
      summary.append(title, preview);
      button.append(number, summary);
      button.addEventListener('click', () => selectQuestion(question.number));
      elements.questionList.append(button);
    }
  }

  function renderFigures(container, figures) {
    container.replaceChildren();
    for (const figure of figures ?? []) {
      const card = document.createElement('figure');
      card.className = 'figure-card';
      const image = document.createElement('img');
      image.src = assetUrl(figure.src);
      image.alt = figure.label || '试题配图';
      image.loading = 'lazy';
      const caption = document.createElement('figcaption');
      caption.textContent = figure.label || '试题配图';
      card.append(image, caption);
      container.append(card);
    }
  }

  function setView(view) {
    state.view = view;
    for (const tab of document.querySelectorAll('.tab')) {
      const active = tab.dataset.view === view;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    }
    for (const pane of document.querySelectorAll('.pane')) {
      pane.hidden = pane.id !== `pane-${view}`;
    }
  }

  function renderQuestion() {
    const question = currentQuestion();
    if (!question) return;

    elements.questionType.textContent = question.type;
    elements.questionPages.textContent = `题目第 ${question.question_page} 页 · 解析第 ${question.answer_page} 页`;
    elements.questionTitle.textContent = `第 ${question.number} 题`;
    elements.questionText.textContent = question.question;
    elements.answerText.textContent = question.answer || '暂无答案';
    elements.explanationText.textContent = question.explanation || '暂无解析';

    renderFigures(elements.questionFigures, question.figures);
    renderFigures(elements.answerFigures, question.answer_figures);

    elements.questionPageImage.src = assetUrl(question.question_image);
    elements.questionPageImage.alt = `第 ${question.number} 题原卷题目页`;
    elements.answerPageImage.src = assetUrl(question.answer_image);
    elements.answerPageImage.alt = `第 ${question.number} 题原卷解析页`;
    elements.questionPageFigure.hidden = false;
    elements.answerPageFigure.hidden = false;

    elements.compareQuestionPage.textContent = String(question.question_page);
    elements.compareAnswerPage.textContent = String(question.answer_page);
    elements.compareQuestionImage.src = assetUrl(question.question_image);
    elements.compareAnswerImage.src = assetUrl(question.answer_image);

    const index = questions.findIndex((item) => item.number === question.number);
    elements.pageIndicator.textContent = `${index + 1} / ${questions.length}`;
    elements.prevButton.disabled = index <= 0;
    elements.nextButton.disabled = index >= questions.length - 1;

    renderList();
  }

  function selectQuestion(number, updateHash = true) {
    state.currentNumber = number;
    renderQuestion();
    if (updateHash) {
      try {
        history.replaceState(null, '', `#q${number}`);
      } catch (_) {
        // Some file:// browsers restrict History API updates.
      }
    }
  }

  function move(delta) {
    const index = questions.findIndex((question) => question.number === state.currentNumber);
    const next = questions[index + delta];
    if (next) selectQuestion(next.number);
  }

  function filterQuestions() {
    const query = elements.searchInput.value.trim().toLowerCase();
    state.filtered = questions.filter((question) => {
      if (!query) return true;
      return [question.number, question.type, question.question, question.answer, question.explanation]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
    renderList();
  }

  function initLinks() {
    for (const original of dataset.paper.originals ?? []) {
      const link = original.format === 'pdf' && original.title === '空白卷'
        ? elements.blankPaperLink
        : original.format === 'pdf' && original.title === '解析卷'
          ? elements.solutionPaperLink
          : null;
      if (link) link.href = assetUrl(original.path);
    }
  }

  function initHash() {
    const match = window.location.hash.match(/^#q(\d+)$/);
    if (match) {
      const number = Number(match[1]);
      if (questions.some((question) => question.number === number)) {
        state.currentNumber = number;
      }
    }
  }

  elements.questionCount.textContent = String(questions.length);
  elements.figureCount.textContent = String(questions.reduce(
    (total, question) => total + (question.figures?.length ?? 0) + (question.answer_figures?.length ?? 0),
    0,
  ));
  elements.searchInput.addEventListener('input', filterQuestions);
  elements.prevButton.addEventListener('click', () => move(-1));
  elements.nextButton.addEventListener('click', () => move(1));

  for (const tab of document.querySelectorAll('.tab')) {
    tab.addEventListener('click', () => setView(tab.dataset.view));
  }

  document.addEventListener('keydown', (event) => {
    if (event.target.matches('input, textarea, select')) return;
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });

  initLinks();
  initHash();
  renderQuestion();
  setView('question');
})();

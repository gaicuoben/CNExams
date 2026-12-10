(() => {
  'use strict';

  const catalog = window.CNEXAMS_CATALOG;
  if (!catalog || !Array.isArray(catalog.datasets) || !catalog.datasets.length) {
    throw new Error('CNExams catalog is not loaded.');
  }

  const state = {
    entry: null,
    dataset: null,
    questions: [],
    filtered: [],
    currentNumber: 1,
    view: 'question',
  };

  const elements = {
    datasetSelect: document.getElementById('datasetSelect'),
    datasetEyebrow: document.getElementById('datasetEyebrow'),
    datasetTitle: document.getElementById('datasetTitle'),
    datasetDescription: document.getElementById('datasetDescription'),
    questionCount: document.getElementById('questionCount'),
    figureCount: document.getElementById('figureCount'),
    originalCount: document.getElementById('originalCount'),
    footerDataset: document.getElementById('footerDataset'),
    visibleCount: document.getElementById('visibleCount'),
    searchInput: document.getElementById('searchInput'),
    questionList: document.getElementById('questionList'),
    questionType: document.getElementById('questionType'),
    questionPages: document.getElementById('questionPages'),
    questionTitle: document.getElementById('questionTitle'),
    questionText: document.getElementById('questionText'),
    questionOptions: document.getElementById('questionOptions'),
    questionFigures: document.getElementById('questionFigures'),
    questionPageFigure: document.getElementById('questionPageFigure'),
    questionPageImage: document.getElementById('questionPageImage'),
    answerText: document.getElementById('answerText'),
    explanationText: document.getElementById('explanationText'),
    answerFigures: document.getElementById('answerFigures'),
    answerPageFigure: document.getElementById('answerPageFigure'),
    answerPageImage: document.getElementById('answerPageImage'),
    compareGrid: document.getElementById('compareGrid'),
    compareFallback: document.getElementById('compareFallback'),
    compareQuestionPage: document.getElementById('compareQuestionPage'),
    compareAnswerPage: document.getElementById('compareAnswerPage'),
    compareQuestionImage: document.getElementById('compareQuestionImage'),
    compareAnswerImage: document.getElementById('compareAnswerImage'),
    compareBlankLink: document.getElementById('compareBlankLink'),
    compareSolutionLink: document.getElementById('compareSolutionLink'),
    pageIndicator: document.getElementById('pageIndicator'),
    prevButton: document.getElementById('prevButton'),
    nextButton: document.getElementById('nextButton'),
    blankPaperLink: document.getElementById('blankPaperLink'),
    solutionPaperLink: document.getElementById('solutionPaperLink'),
  };

  function datasetBase() {
    return `data/${state.entry.path}/`;
  }

  function assetUrl(path) {
    return new URL(path, new URL(datasetBase(), window.location.href)).href;
  }

  function currentQuestion() {
    return state.questions.find((question) => question.number === state.currentNumber) ?? state.questions[0];
  }

  function plainText(value) {
    return String(value ?? '').replace(/\s+/g, ' ').trim();
  }

  function typesetMath() {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      window.MathJax.typesetPromise([
        elements.questionText,
        elements.questionOptions,
        elements.answerText,
        elements.explanationText,
      ]).catch(() => {});
    }
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => {
        script.remove();
        resolve();
      };
      script.onerror = () => {
        script.remove();
        reject(new Error(`Failed to load ${src}`));
      };
      document.body.append(script);
    });
  }

  function renderDatasetHeader() {
    const { paper, questions } = state.dataset;
    const figureCount = questions.reduce(
      (total, question) => total + (question.figures?.length ?? 0) + (question.answer_figures?.length ?? 0),
      0,
    );
    const originalCount = paper.originals?.length ?? 0;

    elements.datasetEyebrow.textContent = `${paper.year} ${paper.exam.toUpperCase()} · ${paper.province.toUpperCase()} · ${paper.subject.toUpperCase()}`;
    elements.datasetTitle.textContent = paper.title;
    elements.datasetDescription.textContent = `完整收录 ${questions.length} 道题的结构化题干、参考答案、逐题解析、题目配图与原卷文件。所有资源均使用站内相对路径，可直接静态部署。`;
    elements.questionCount.textContent = String(questions.length);
    elements.figureCount.textContent = String(figureCount);
    elements.originalCount.textContent = String(originalCount);
    elements.footerDataset.textContent = `${paper.title} · ${questions.length} 题 · 静态前端`;
    document.title = `CNExams · ${paper.title}`;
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

  function renderOptions(options) {
    elements.questionOptions.replaceChildren();
    const items = options ?? [];
    elements.questionOptions.hidden = items.length === 0;
    for (const option of items) {
      const row = document.createElement('div');
      row.className = 'option-item';
      const key = document.createElement('span');
      key.className = 'option-key';
      key.textContent = option.key;
      const content = document.createElement('span');
      content.className = 'option-content';
      content.textContent = option.content_md;
      row.append(key, content);
      elements.questionOptions.append(row);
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

    const pageParts = [];
    if (question.question_page) pageParts.push(`题目第 ${question.question_page} 页`);
    if (question.answer_page) pageParts.push(`解析第 ${question.answer_page} 页`);
    if (question.score !== null && question.score !== undefined) pageParts.push(`${question.score} 分`);

    elements.questionType.textContent = question.type;
    elements.questionPages.textContent = pageParts.join(' · ');
    elements.questionTitle.textContent = `第 ${question.number} 题`;
    elements.questionText.textContent = question.question;
    renderOptions(question.options);
    elements.answerText.textContent = question.answer || '暂无答案';
    elements.explanationText.textContent = question.explanation || '暂无解析';

    renderFigures(elements.questionFigures, question.figures);
    renderFigures(elements.answerFigures, question.answer_figures);

    const hasQuestionPage = Boolean(question.question_image);
    const hasAnswerPage = Boolean(question.answer_image);
    elements.questionPageFigure.hidden = !hasQuestionPage;
    elements.answerPageFigure.hidden = !hasAnswerPage;
    if (hasQuestionPage) {
      elements.questionPageImage.src = assetUrl(question.question_image);
      elements.questionPageImage.alt = `第 ${question.number} 题原卷题目页`;
    }
    if (hasAnswerPage) {
      elements.answerPageImage.src = assetUrl(question.answer_image);
      elements.answerPageImage.alt = `第 ${question.number} 题原卷解析页`;
    }

    const hasComparePages = hasQuestionPage && hasAnswerPage;
    elements.compareGrid.hidden = !hasComparePages;
    elements.compareFallback.hidden = hasComparePages;
    if (hasComparePages) {
      elements.compareQuestionPage.textContent = String(question.question_page);
      elements.compareAnswerPage.textContent = String(question.answer_page);
      elements.compareQuestionImage.src = assetUrl(question.question_image);
      elements.compareAnswerImage.src = assetUrl(question.answer_image);
    }

    const index = state.questions.findIndex((item) => item.number === question.number);
    elements.pageIndicator.textContent = `${index + 1} / ${state.questions.length}`;
    elements.prevButton.disabled = index <= 0;
    elements.nextButton.disabled = index >= state.questions.length - 1;

    renderList();
    setTimeout(typesetMath, 0);
  }

  function updateHash() {
    try {
      const params = new URLSearchParams();
      params.set('dataset', state.entry.id);
      params.set('q', String(state.currentNumber));
      history.replaceState(null, '', `#${params.toString()}`);
    } catch (_) {
      // Some file:// browsers restrict History API updates.
    }
  }

  function selectQuestion(number, updateHash = true) {
    state.currentNumber = number;
    renderQuestion();
    if (updateHash) updateHash();
  }

  function move(delta) {
    const index = state.questions.findIndex((question) => question.number === state.currentNumber);
    const next = state.questions[index + delta];
    if (next) selectQuestion(next.number);
  }

  function filterQuestions() {
    const query = elements.searchInput.value.trim().toLowerCase();
    state.filtered = state.questions.filter((question) => {
      if (!query) return true;
      return [
        question.number,
        question.type,
        question.question,
        question.answer,
        question.explanation,
        ...(question.options ?? []).map((option) => `${option.key} ${option.content_md}`),
      ].join(' ').toLowerCase().includes(query);
    });
    renderList();
  }

  function initLinks() {
    for (const original of state.dataset.paper.originals ?? []) {
      const link = original.title === '空白卷'
        ? elements.blankPaperLink
        : original.title === '解析卷'
          ? elements.solutionPaperLink
          : null;
      if (link) {
        link.href = assetUrl(original.path);
        link.textContent = `下载${original.title} ${original.format.toUpperCase()}`;
      }
    }
    elements.compareBlankLink.href = elements.blankPaperLink.href;
    elements.compareSolutionLink.href = elements.solutionPaperLink.href;
  }

  function parseHash() {
    const hash = window.location.hash.slice(1);
    if (!hash) return {};
    if (/^q\d+$/.test(hash)) return { q: Number(hash.slice(1)) };
    return Object.fromEntries(new URLSearchParams(hash).entries());
  }

  async function loadDataset(id, questionNumber = 1) {
    const entry = catalog.datasets.find((item) => item.id === id) ?? catalog.datasets[0];
    elements.datasetSelect.disabled = true;
    try {
      await loadScript(`data/${entry.path}/data.js`);
      const dataset = window.CNEXAMS_DATASET;
      if (!dataset || !Array.isArray(dataset.questions)) {
        throw new Error(`Invalid dataset: ${entry.id}`);
      }
      state.entry = entry;
      state.dataset = dataset;
      state.questions = dataset.questions.slice().sort((a, b) => a.number - b.number);
      state.filtered = state.questions;
      state.currentNumber = state.questions.some((question) => question.number === questionNumber)
        ? questionNumber
        : state.questions[0]?.number ?? 1;
      elements.datasetSelect.value = entry.id;
      elements.searchInput.value = '';
      renderDatasetHeader();
      initLinks();
      renderQuestion();
      setView('question');
    } finally {
      elements.datasetSelect.disabled = false;
    }
  }

  function initDatasetSelect() {
    for (const entry of catalog.datasets) {
      const option = document.createElement('option');
      option.value = entry.id;
      option.textContent = `${entry.title} · ${entry.question_count} 题`;
      elements.datasetSelect.append(option);
    }
    elements.datasetSelect.addEventListener('change', () => {
      loadDataset(elements.datasetSelect.value, 1);
    });
  }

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

  window.addEventListener('load', typesetMath);

  initDatasetSelect();
  const hash = parseHash();
  loadDataset(hash.dataset ?? catalog.datasets[0].id, Number(hash.q) || 1);
})();

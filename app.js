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
    catalogView: document.getElementById('catalogView'),
    paperView: document.getElementById('paperView'),
    catalogYears: document.getElementById('catalogYears'),
    catalogSummary: document.getElementById('catalogSummary'),
    totalDatasets: document.getElementById('totalDatasets'),
    totalQuestions: document.getElementById('totalQuestions'),
    totalYears: document.getElementById('totalYears'),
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

  function showCatalog() {
    elements.catalogView.hidden = false;
    elements.paperView.hidden = true;
    document.title = 'CNExams · 中高考真题数据集';
    elements.footerDataset.textContent = '按年份与地区浏览中高考真题';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showPaper() {
    elements.catalogView.hidden = true;
    elements.paperView.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCatalog() {
    const datasets = catalog.datasets.slice().sort((a, b) => b.year - a.year || a.province.localeCompare(b.province, 'zh-CN'));
    const years = [...new Set(datasets.map((item) => item.year))];
    const totalQuestions = datasets.reduce((total, item) => total + item.question_count, 0);

    elements.totalDatasets.textContent = String(datasets.length);
    elements.totalQuestions.textContent = String(totalQuestions);
    elements.totalYears.textContent = String(years.length);
    elements.catalogSummary.textContent = `${datasets.length} 套试卷 · ${totalQuestions} 道题 · ${years.length} 个年份`;
    elements.catalogYears.replaceChildren();

    for (const year of years) {
      const yearDatasets = datasets.filter((item) => item.year === year);
      const yearSection = document.createElement('section');
      yearSection.className = 'year-section';

      const yearLabel = document.createElement('div');
      yearLabel.className = 'year-label';
      const yearTitle = document.createElement('strong');
      yearTitle.textContent = String(year);
      const yearCount = document.createElement('span');
      yearCount.textContent = `${yearDatasets.length} 套试卷`;
      yearLabel.append(yearTitle, yearCount);

      const regionList = document.createElement('div');
      regionList.className = 'region-list';
      const regions = [...new Set(yearDatasets.map((item) => item.province))];

      for (const region of regions) {
        const regionDatasets = yearDatasets.filter((item) => item.province === region);
        const regionSection = document.createElement('section');
        regionSection.className = 'region-section';

        const regionName = document.createElement('div');
        regionName.className = 'region-name';
        regionName.textContent = region;

        const paperGrid = document.createElement('div');
        paperGrid.className = 'paper-grid';

        for (const entry of regionDatasets) {
          const card = document.createElement('a');
          card.className = 'paper-card-link';
          card.href = `#dataset=${encodeURIComponent(entry.id)}&q=1`;

          const top = document.createElement('div');
          top.className = 'paper-card-top';
          const subject = document.createElement('span');
          subject.className = 'paper-card-subject';
          subject.textContent = entry.subject;
          const count = document.createElement('span');
          count.className = 'paper-card-count';
          count.textContent = `${entry.question_count} 题`;
          top.append(subject, count);

          const body = document.createElement('div');
          const title = document.createElement('h3');
          title.textContent = entry.title;
          const description = document.createElement('p');
          description.textContent = `${entry.exam} · ${entry.province} · ${entry.subject}`;
          body.append(title, description);

          const action = document.createElement('span');
          action.className = 'paper-card-action';
          action.textContent = '进入逐题浏览 →';
          card.append(top, body, action);
          paperGrid.append(card);
        }

        regionSection.append(regionName, paperGrid);
        regionList.append(regionSection);
      }

      yearSection.append(yearLabel, regionList);
      elements.catalogYears.append(yearSection);
    }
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
      showPaper();
      updateHash();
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
  window.addEventListener('hashchange', () => {
    const hash = parseHash();
    if (hash.dataset) {
      loadDataset(hash.dataset, Number(hash.q) || 1);
    } else {
      showCatalog();
    }
  });

  initDatasetSelect();
  renderCatalog();
  const hash = parseHash();
  if (hash.dataset) {
    loadDataset(hash.dataset, Number(hash.q) || 1);
  } else {
    showCatalog();
  }
})();

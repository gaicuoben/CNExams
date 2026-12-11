(() => {
  'use strict';

  const catalog = window.CNEXAMS_CATALOG;
  if (!catalog || !Array.isArray(catalog.datasets) || !catalog.datasets.length) {
    throw new Error('CNExams catalog is not loaded.');
  }

  const state = {
    activeExam: '高考',
    entry: null,
    dataset: null,
    questions: [],
    filtered: [],
    currentNumber: null,
    drawerOpen: false,
  };

  const elements = {
    catalogView: document.getElementById('catalogView'),
    paperView: document.getElementById('paperView'),
    catalogYears: document.getElementById('catalogYears'),
    catalogSummary: document.getElementById('catalogSummary'),
    totalDatasets: document.getElementById('totalDatasets'),
    totalQuestions: document.getElementById('totalQuestions'),
    totalSubjects: document.getElementById('totalSubjects'),
    totalRegions: document.getElementById('totalRegions'),
    examGaoTab: document.getElementById('examGaoTab'),
    examZhongTab: document.getElementById('examZhongTab'),
    examGaoCount: document.getElementById('examGaoCount'),
    examZhongCount: document.getElementById('examZhongCount'),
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
    questionNav: document.getElementById('questionNav'),
    questionStream: document.getElementById('questionStream'),
    blankPaperLink: document.getElementById('blankPaperLink'),
    solutionPaperLink: document.getElementById('solutionPaperLink'),
    drawerOverlay: document.getElementById('drawerOverlay'),
    questionDrawer: document.getElementById('questionDrawer'),
    drawerClose: document.getElementById('drawerClose'),
    drawerTitle: document.getElementById('drawerTitle'),
    drawerType: document.getElementById('drawerType'),
    drawerPages: document.getElementById('drawerPages'),
    drawerQuestionText: document.getElementById('drawerQuestionText'),
    drawerOptions: document.getElementById('drawerOptions'),
    drawerAnswer: document.getElementById('drawerAnswer'),
    drawerExplanation: document.getElementById('drawerExplanation'),
    drawerKnowledge: document.getElementById('drawerKnowledge'),
    drawerFigures: document.getElementById('drawerFigures'),
    drawerBlankLink: document.getElementById('drawerBlankLink'),
    drawerPrev: document.getElementById('drawerPrev'),
    drawerNext: document.getElementById('drawerNext'),
    drawerIndicator: document.getElementById('drawerIndicator'),
  };

  const regionOrder = ['全国', '北京', '天津', '上海', '广东', '山东', '江苏', '江苏苏州', '安徽', '山西', '河北', '河南', '湖北', '湖南', '浙江', '江西', '云南', '贵州', '四川', '甘肃', '黑吉辽蒙', '陕晋青宁'];
  const regionRank = Object.fromEntries(regionOrder.map((name, index) => [name, index]));

  function datasetBase() {
    return `data/${state.entry.path}/`;
  }

  function assetUrl(path) {
    return new URL(path, new URL(datasetBase(), window.location.href)).href;
  }

  function plainText(value) {
    return String(value ?? '').replace(/\s+/g, ' ').trim();
  }

  function currentQuestion() {
    return state.questions.find((question) => question.number === state.currentNumber) ?? null;
  }

  function typesetMath() {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      window.MathJax.typesetPromise([elements.questionStream, elements.drawerBody || elements.questionDrawer]).catch(() => {});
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
    closeDrawer(false);
    renderCatalog();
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
    for (const [exam, button, count] of [
      ['高考', elements.examGaoTab, elements.examGaoCount],
      ['中考', elements.examZhongTab, elements.examZhongCount],
    ]) {
      const countValue = catalog.datasets.filter((item) => item.exam === exam).length;
      count.textContent = `${countValue} 套`;
      button.classList.toggle('active', exam === state.activeExam);
      button.setAttribute('aria-selected', String(exam === state.activeExam));
    }

    const datasets = catalog.datasets.filter((item) => item.exam === state.activeExam).slice().sort((a, b) =>
      b.year - a.year ||
      (regionRank[a.province] ?? 999) - (regionRank[b.province] ?? 999) ||
      a.subject.localeCompare(b.subject, 'zh-CN') ||
      a.title.localeCompare(b.title, 'zh-CN')
    );
    const years = [...new Set(datasets.map((item) => item.year))];
    const totalQuestions = datasets.reduce((total, item) => total + item.question_count, 0);
    const subjects = new Set(datasets.map((item) => item.subject));
    const regions = new Set(datasets.map((item) => item.province));

    elements.totalDatasets.textContent = String(datasets.length);
    elements.totalQuestions.textContent = String(totalQuestions);
    elements.totalSubjects.textContent = String(subjects.size);
    elements.totalRegions.textContent = String(regions.size);
    elements.catalogSummary.textContent = `${state.activeExam} · ${datasets.length} 套试卷 · ${totalQuestions} 道题 · ${years.length} 个年份`;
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
      const regionsInYear = [...new Set(yearDatasets.map((item) => item.province))];

      for (const region of regionsInYear) {
        const regionDatasets = yearDatasets.filter((item) => item.province === region);
        const regionSection = document.createElement('section');
        regionSection.className = 'region-section';

        const regionName = document.createElement('div');
        regionName.className = 'region-name';
        regionName.textContent = region;

        const rows = document.createElement('div');
        rows.className = 'ledger-rows';
        for (const entry of regionDatasets) {
          const row = document.createElement('a');
          row.className = 'ledger-row';
          row.href = `#dataset=${encodeURIComponent(entry.id)}&q=1`;

          const subject = document.createElement('span');
          subject.className = 'ledger-subject';
          subject.textContent = entry.subject;
          const title = document.createElement('span');
          title.className = 'ledger-title';
          title.textContent = entry.title;
          const count = document.createElement('span');
          count.className = 'ledger-count';
          count.textContent = `${entry.question_count} 题`;
          const arrow = document.createElement('span');
          arrow.className = 'ledger-arrow';
          arrow.textContent = '↗';
          row.append(subject, title, count, arrow);
          rows.append(row);
        }

        regionSection.append(regionName, rows);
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
    elements.datasetEyebrow.textContent = `${paper.year} ${paper.exam} · ${paper.province} · ${paper.subject}`;
    elements.datasetTitle.textContent = paper.title;
    elements.datasetDescription.textContent = `共 ${questions.length} 道题。题目连续展示，点击任意题目可在右侧查看答案、解析与知识点。`;
    elements.questionCount.textContent = String(questions.length);
    elements.figureCount.textContent = String(figureCount);
    elements.originalCount.textContent = String(paper.originals?.length ?? 0);
    elements.footerDataset.textContent = `${paper.title} · ${questions.length} 题`;
    document.title = `CNExams · ${paper.title}`;
  }

  function renderOptions(container, options) {
    container.replaceChildren();
    const items = options ?? [];
    container.hidden = items.length === 0;
    for (const option of items) {
      const row = document.createElement('div');
      row.className = 'option-item';
      const key = document.createElement('span');
      key.className = 'option-key';
      key.textContent = option.key;
      const content = document.createElement('span');
      content.className = 'option-content rich-text';
      content.textContent = option.content_md;
      row.append(key, content);
      container.append(row);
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

  function questionMeta(question) {
    const parts = [];
    if (question.score !== null && question.score !== undefined) parts.push(`${question.score} 分`);
    if (question.question_page) parts.push(`原卷第 ${question.question_page} 页`);
    return parts.join(' · ');
  }

  function createQuestionCard(question) {
    const card = document.createElement('article');
    card.className = 'question-card';
    card.id = `question-${question.number}`;
    card.dataset.number = String(question.number);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `第 ${question.number} 题，查看答案与解析`);

    const head = document.createElement('div');
    head.className = 'question-card-head';
    const number = document.createElement('span');
    number.className = 'question-number';
    number.textContent = `QUESTION ${String(question.number).padStart(2, '0')}`;
    const meta = document.createElement('div');
    meta.className = 'question-meta';
    const type = document.createElement('span');
    type.className = 'pill';
    type.textContent = question.type;
    const pages = document.createElement('span');
    pages.textContent = questionMeta(question);
    meta.append(type, pages);
    head.append(number, meta);

    const text = document.createElement('div');
    text.className = 'rich-text question-text';
    text.textContent = question.question;

    const options = document.createElement('div');
    options.className = 'option-list';
    renderOptions(options, question.options);

    const figures = document.createElement('div');
    figures.className = 'figure-grid';
    renderFigures(figures, question.figures);

    const foot = document.createElement('div');
    foot.className = 'question-card-foot';
    const hint = document.createElement('span');
    hint.className = 'question-hint';
    hint.textContent = '点击题目查看答案、解析与知识点';
    const button = document.createElement('button');
    button.className = 'detail-button';
    button.type = 'button';
    button.textContent = '查看详情 →';
    foot.append(hint, button);

    const open = () => openDrawer(question.number);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });
    card.append(head, text, options, figures, foot);
    return card;
  }

  function renderQuestionNav() {
    elements.questionNav.replaceChildren();
    elements.visibleCount.textContent = String(state.filtered.length);
    if (!state.filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = '没有匹配的题目';
      elements.questionNav.append(empty);
      return;
    }
    for (const question of state.filtered) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'nav-item' + (question.number === state.currentNumber ? ' active' : '');
      button.dataset.number = String(question.number);
      const number = document.createElement('span');
      number.className = 'nav-number';
      number.textContent = String(question.number).padStart(2, '0');
      const summary = document.createElement('span');
      const title = document.createElement('strong');
      title.textContent = `第 ${question.number} 题 · ${question.type}`;
      const preview = document.createElement('small');
      preview.textContent = plainText(question.question).slice(0, 30);
      summary.append(title, preview);
      button.append(number, summary);
      button.addEventListener('click', () => {
        scrollToQuestion(question.number);
        openDrawer(question.number);
      });
      elements.questionNav.append(button);
    }
  }

  function renderQuestionStream() {
    elements.questionStream.replaceChildren();
    if (!state.filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = '没有匹配的题目，请调整搜索关键词。';
      elements.questionStream.append(empty);
      return;
    }
    for (const question of state.filtered) {
      elements.questionStream.append(createQuestionCard(question));
    }
    setTimeout(typesetMath, 0);
  }

  function setActiveQuestion(number) {
    state.currentNumber = number;
    for (const item of elements.questionNav.querySelectorAll('.nav-item')) {
      item.classList.toggle('active', Number(item.dataset.number) === number);
    }
    for (const card of elements.questionStream.querySelectorAll('.question-card')) {
      card.classList.toggle('active', Number(card.dataset.number) === number);
    }
  }

  function scrollToQuestion(number) {
    const card = document.getElementById(`question-${number}`);
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderDrawer() {
    const question = currentQuestion();
    if (!question) return;
    const index = state.questions.findIndex((item) => item.number === question.number);
    elements.drawerTitle.textContent = `第 ${question.number} 题`;
    elements.drawerType.textContent = question.type;
    elements.drawerPages.textContent = questionMeta(question);
    elements.drawerQuestionText.textContent = question.question;
    renderOptions(elements.drawerOptions, question.options);
    elements.drawerAnswer.textContent = question.answer || '暂无答案';
    elements.drawerExplanation.textContent = question.explanation || '暂无解析';
    renderFigures(elements.drawerFigures, question.answer_figures);

    elements.drawerKnowledge.replaceChildren();
    const points = question.knowledge_points ?? question.knowledgePoints ?? [];
    if (Array.isArray(points) && points.length) {
      for (const point of points) {
        const tag = document.createElement('span');
        tag.className = 'knowledge-tag';
        tag.textContent = String(point);
        elements.drawerKnowledge.append(tag);
      }
    } else {
      const subjectTag = document.createElement('span');
      subjectTag.className = 'knowledge-tag';
      subjectTag.textContent = state.dataset.paper.subject;
      const typeTag = document.createElement('span');
      typeTag.className = 'knowledge-tag';
      typeTag.textContent = question.type;
      const note = document.createElement('span');
      note.className = 'knowledge-note';
      note.textContent = '该题尚未标注细分知识点，当前显示学科与题型。';
      elements.drawerKnowledge.append(subjectTag, typeTag, note);
    }

    elements.drawerIndicator.textContent = `${index + 1} / ${state.questions.length}`;
    elements.drawerPrev.disabled = index <= 0;
    elements.drawerNext.disabled = index >= state.questions.length - 1;
    setTimeout(typesetMath, 0);
  }

  function openDrawer(number) {
    if (!state.questions.some((question) => question.number === number)) return;
    state.drawerOpen = true;
    setActiveQuestion(number);
    renderDrawer();
    elements.drawerOverlay.hidden = false;
    elements.questionDrawer.hidden = false;
    document.body.style.overflow = 'hidden';
    updateHash(number);
  }

  function closeDrawer(updateUrl = true) {
    state.drawerOpen = false;
    elements.drawerOverlay.hidden = true;
    elements.questionDrawer.hidden = true;
    document.body.style.overflow = '';
    if (updateUrl && state.entry) updateHash(null);
  }

  function moveDrawer(delta) {
    const index = state.questions.findIndex((question) => question.number === state.currentNumber);
    const next = state.questions[index + delta];
    if (next) {
      setActiveQuestion(next.number);
      renderDrawer();
      updateHash(next.number);
    }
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
    renderQuestionNav();
    renderQuestionStream();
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
        link.textContent = `${original.title} ${original.format.toUpperCase()}`;
      }
    }
    elements.drawerBlankLink.href = elements.blankPaperLink.href;
  }

  function updateHash(number = null) {
    try {
      const params = new URLSearchParams();
      params.set('dataset', state.entry.id);
      if (number !== null) params.set('q', String(number));
      history.replaceState(null, '', `#${params.toString()}`);
    } catch (_) {
      // Some file:// browsers restrict History API updates.
    }
  }

  function parseHash() {
    const hash = window.location.hash.slice(1);
    if (!hash) return {};
    if (/^q\d+$/.test(hash)) return { q: Number(hash.slice(1)) };
    return Object.fromEntries(new URLSearchParams(hash).entries());
  }

  async function loadDataset(id, questionNumber = null) {
    const entry = catalog.datasets.find((item) => item.id === id) ?? catalog.datasets[0];
    elements.datasetSelect.disabled = true;
    try {
      await loadScript(`data/${entry.path}/data.js`);
      const dataset = window.CNEXAMS_DATASET;
      if (!dataset || !Array.isArray(dataset.questions)) throw new Error(`Invalid dataset: ${entry.id}`);
      state.entry = entry;
      state.activeExam = entry.exam;
      renderCatalog();
      state.dataset = dataset;
      state.questions = dataset.questions.slice().sort((a, b) => a.number - b.number);
      state.filtered = state.questions;
      state.currentNumber = null;
      elements.datasetSelect.value = entry.id;
      elements.searchInput.value = '';
      renderDatasetHeader();
      initLinks();
      renderQuestionNav();
      renderQuestionStream();
      showPaper();
      if (questionNumber !== null && state.questions.some((question) => question.number === questionNumber)) {
        openDrawer(questionNumber);
      } else {
        updateHash(null);
      }
    } finally {
      elements.datasetSelect.disabled = false;
    }
  }

  function initDatasetSelect() {
    for (const exam of ['高考', '中考']) {
      const group = document.createElement('optgroup');
      group.label = exam;
      for (const entry of catalog.datasets.filter((item) => item.exam === exam)) {
        const option = document.createElement('option');
        option.value = entry.id;
        option.textContent = `${entry.title} · ${entry.question_count} 题`;
        group.append(option);
      }
      elements.datasetSelect.append(group);
    }
    elements.datasetSelect.addEventListener('change', () => loadDataset(elements.datasetSelect.value, null));
  }

  function switchExam(exam) {
    state.activeExam = exam;
    renderCatalog();
    document.getElementById('catalog-years').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  elements.examGaoTab.addEventListener('click', () => switchExam('高考'));
  elements.examZhongTab.addEventListener('click', () => switchExam('中考'));
  elements.searchInput.addEventListener('input', filterQuestions);
  elements.drawerClose.addEventListener('click', () => closeDrawer());
  elements.drawerOverlay.addEventListener('click', () => closeDrawer());
  elements.drawerPrev.addEventListener('click', () => moveDrawer(-1));
  elements.drawerNext.addEventListener('click', () => moveDrawer(1));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.drawerOpen) closeDrawer();
    if (!state.drawerOpen) return;
    if (event.target.matches('input, textarea, select')) return;
    if (event.key === 'ArrowLeft') moveDrawer(-1);
    if (event.key === 'ArrowRight') moveDrawer(1);
  });

  window.addEventListener('load', typesetMath);
  window.addEventListener('hashchange', () => {
    const hash = parseHash();
    if (hash.dataset) {
      loadDataset(hash.dataset, hash.q ? Number(hash.q) : null);
    } else {
      showCatalog();
    }
  });

  initDatasetSelect();
  renderCatalog();
  const hash = parseHash();
  if (hash.dataset) {
    loadDataset(hash.dataset, hash.q ? Number(hash.q) : null);
  } else {
    showCatalog();
  }
})();

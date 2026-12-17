const status = document.getElementById('catalog-status');
const form = document.getElementById('add-form');
const message = document.getElementById('form-status');
const addPanel = document.getElementById('add-panel');
const addLink = document.querySelector('a[href="#add-panel"]');
const collection = document.getElementById('collection');
const componentList = document.getElementById('components');
const componentSearch = document.getElementById('component-search');
const emptyResults = document.getElementById('catalog-empty');
const aiHandoffDialog = document.getElementById('ai-handoff-dialog');
const aiHandoffText = document.getElementById('ai-handoff-text');
const aiCopyStatus = document.getElementById('ai-copy-status');
const aiSelectionTray = document.getElementById('ai-selection');
const aiSelectionReview = document.getElementById('ai-selection-review');
const aiSelectionCount = document.getElementById('ai-selection-count');
const aiSelectionList = document.getElementById('ai-selection-list');
const aiSelectionCopy = document.getElementById('ai-selection-copy');
const aiSelected = new Map();
let aiCopyReset;
const categoryField = document.getElementById('component-category');
const categoryLabels = new Map();
const catalogComponents = new Map();
const componentSources = new WeakMap();
let catalogLoaded = false;
let galleryPreviews;
let renderedComponentId;
const detailPage = document.getElementById('component-detail');
const detailTitle = document.getElementById('component-detail-title');
const detailCategory = document.getElementById('component-detail-category');
const detailPurpose = document.getElementById('component-detail-purpose');
const detailLayout = document.getElementById('detail-layout');
const detailBack = document.getElementById('detail-back');
const detailDelete = document.getElementById('detail-delete');
const detailPreviewFrame = document.getElementById('detail-preview-frame');
const detailReference = document.getElementById('detail-reference-content');
const deleteDialog = document.getElementById('delete-component-dialog');
const deleteForm = document.getElementById('delete-component-form');
const deleteDescription = document.getElementById('delete-component-description');
const deleteStatus = document.getElementById('delete-component-status');
const cancelDelete = document.getElementById('cancel-component-delete');
const confirmDelete = document.getElementById('confirm-component-delete');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let deletionTarget;

addLink.addEventListener('click', event => {
  if (!plainLinkClick(event)) return;
  if (currentComponentId() !== null && location.protocol !== 'file:') {
    event.preventDefault();
    const url = catalogAddress();
    url.hash = 'add-panel';
    history.pushState(null, '', url);
    renderRoute();
    addPanel.scrollIntoView();
  }
  addPanel.open = true;
  addPanel.querySelector('summary').focus({ preventScroll: true });
});
addPanel.addEventListener('toggle', () => {
  addLink.setAttribute('aria-expanded', String(addPanel.open));
  if (!addPanel.open) {
    if (location.hash === '#add-panel') history.replaceState(history.state, '', location.pathname + location.search);
    addLink.focus();
  }
});
function revealAddPanel() {
  if (currentComponentId() === null && location.hash === '#add-panel') addPanel.open = true;
}
window.addEventListener('hashchange', revealAddPanel);
revealAddPanel();

async function readFile(path) {
  const response = await fetch(path, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${path} を取得できませんでした`);
  return response.text();
}
function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
function aiComponentDetails(component, index) {
  const colorIndex = selectedPreviewColors.get(component.id) ?? 0;
  const [colorName, colorHex] = previewColors[colorIndex];
  const description = [
    ['部品名', component.name], ['部品ID', component.id],
    ['用途', component.purpose], ['使い方', component.usage], ['動作', component.behavior],
    ['配色', colorIndex ? colorName + ' ' + colorHex : '元のソースの配色'],
    ['依存関係', component.dependencies?.join('、')],
    ['利用条件', component.license], ['出典', component.source_url],
    
  ];
  const references = [
    ['部品の詳細', catalogAddress(component.id).href],
    ['HTML', component.html_path], ['CSS', component.css_path],
    ['JavaScript', component.js_path]
  ];
  return [
    `部品 ${index + 1}`,
    ...description.filter(([, value]) => value).map(([label, value]) => `${label}　${value}`),
    ...references.filter(([, path]) => path).map(([label, path]) => `- ${label}　${new URL(path, document.baseURI).href}`)
  ].join('\n');
}
function aiHandoffPrompt(components) {
  const instructions = [
    '選んだUI部品を作成中の画面に組み込んでください。',
    '最初にAI向けの利用方針と部品のコードを読み、既存の画面構成に合わせて使ってください。',
    '部品ごとの配色を確認し、色コードが指定されている場合は部品の主色としてCSSに反映してください。形と動作を保ち、文字や操作状態が見分けられるようにしてください。'
  ];
  return [
    instructions.join('\n'),
    `共通の参照先\n- カタログ　${new URL('catalog.json', document.baseURI).href}\n- AI向けの利用方針　${new URL('AGENTS.md', document.baseURI).href}`,
    ...components.map(aiComponentDetails)
  ].join('\n\n');
}
function renderAiSelection() {
  aiSelectionTray.hidden = aiSelected.size === 0;
  aiSelectionCount.textContent = `${aiSelected.size}件選択中`;
  aiSelectionCopy.textContent = 'AIに渡す';
  clearTimeout(aiCopyReset);
  if (!aiSelected.size) aiSelectionReview.open = false;
  aiSelectionList.replaceChildren(...[...aiSelected.values()].map(({ component, checkbox }, index) => {
    const item = element('li');
    const remove = element('button', '外す');
    remove.type = 'button';
    remove.setAttribute('aria-label', `「${component.name}」を選択から外す`);
    remove.addEventListener('click', () => {
      checkbox.checked = false;
      aiSelected.delete(component.id);
      renderAiSelection();
      const nextRow = aiSelectionList.children[index] ?? aiSelectionList.lastElementChild;
      const nextFocus = nextRow?.querySelector('button')
        ?? (collection.hidden ? detailBack : checkbox.closest('.sample').hidden ? componentSearch : checkbox);
      nextFocus.focus();
    });
    item.append(element('span', component.name), remove);
    return item;
  }));
}
function aiSelectionControl(component) {
  const label = element('label');
  label.className = 'component-ai-selection';
  const checkbox = element('input');
  checkbox.type = 'checkbox';
  checkbox.setAttribute('aria-label', `「${component.name}」を選ぶ`);
  checkbox.addEventListener('change', () => {
    if (checkbox.checked) aiSelected.set(component.id, { component, checkbox });
    else aiSelected.delete(component.id);
    renderAiSelection();
  });
  label.append(checkbox, element('span', '選ぶ'));
  return label;
}
aiSelectionCopy.addEventListener('click', async () => {
  const components = [...aiSelected.values()].map(entry => entry.component);
  if (!components.length) return;
  const prompt = aiHandoffPrompt(components);
  aiCopyStatus.textContent = '';
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(prompt);
      aiCopyStatus.textContent = `${components.length}件の部品をまとめた依頼文をコピーしました。`;
      aiSelectionCopy.textContent = 'コピーしました';
      clearTimeout(aiCopyReset);
      aiCopyReset = setTimeout(() => { aiSelectionCopy.textContent = 'AIに渡す'; }, 2000);
      return;
    } catch {
      // The browser may require manual clipboard access.
    }
  }
  aiHandoffText.value = prompt;
  aiHandoffDialog.showModal();
  aiHandoffText.select();
});
document.getElementById('ai-selection-clear').addEventListener('click', () => {
  for (const { checkbox } of aiSelected.values()) checkbox.checked = false;
  aiSelected.clear();
  renderAiSelection();
  (collection.hidden ? detailBack : componentSearch).focus();
});
function previewDocument(html, css, js) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const base = doc.createElement('base');
  base.href = location.href;
  doc.head.prepend(base);
  const defaults = doc.createElement('style');
  defaults.textContent = 'body{margin:20px;font:16px/1.7 system-ui,sans-serif;color:#25352f}*{box-sizing:border-box}';
  doc.head.prepend(defaults);
  const style = doc.createElement('style');
  style.textContent = css;
  doc.head.append(style);
  const script = doc.createElement('script');
  script.textContent = js;
  doc.body.append(script);
  return '<!doctype html>' + doc.documentElement.outerHTML;
}
function frame(html, css, js, name) {
  const iframe = element('iframe');
  iframe.title = `${name}のプレビュー`;
  iframe.setAttribute('sandbox', 'allow-scripts');
  iframe.referrerPolicy = 'no-referrer';
  iframe.srcdoc = previewDocument(html, css, js);
  return iframe;
}
function sourceDetails(label, source, path) {
  const details = element('details');
  details.append(element('summary', `${label}を見る`));
  const pre = element('pre');
  pre.tabIndex = 0;
  pre.append(element('code', source));
  const link = element('a', 'ファイルを保存');
  link.href = path;
  link.download = '';
  const actions = element('div');
  actions.className = 'component-code-actions';
  if (navigator.clipboard) {
    const copy = element('button', 'コピー');
    copy.type = 'button';
    copy.className = 'component-code-copy';
    copy.setAttribute('aria-label', `${label}をコピー`);
    const copied = element('span');
    copied.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      copied.textContent = '';
      try {
        await navigator.clipboard.writeText(source);
        copied.textContent = 'コピーしました';
      } catch {
        copied.textContent = 'コードを選択してコピーしてください';
      }
    });
    actions.append(copy, link, copied);
  } else {
    actions.append(link);
  }
  details.append(pre, actions);
  return details;
}
function setCategories(categories) {
  for (const { id, label } of categories) categoryLabels.set(id, label);
  categoryLabels.set('uncategorized', '未分類');
  for (const [id, label] of categoryLabels) {
    if (id !== 'uncategorized') categoryField.add(new Option(label, id));
  }
}
function normalizeSearch(value) {
  return value.normalize('NFKC').toLowerCase();
}
function searchTerms() {
  return normalizeSearch(componentSearch.value).split(/\s+/).filter(Boolean);
}
function matchesSearch(section, terms) {
  return terms.every(term => section.dataset.search.includes(term));
}
function categoryTrack(category) {
  const existing = document.getElementById('track-' + category);
  if (existing) return existing;
  const row = element('section');
  row.className = 'catalog-row';
  const header = element('div');
  header.className = 'catalog-row-heading';
  const name = categoryLabels.get(category);
  const title = element('h3', name);
  const count = element('span');
  count.className = 'category-count';
  title.append(count);
  title.id = 'row-title-' + category;
  row.setAttribute('aria-labelledby', title.id);
  const track = element('div');
  track.id = 'track-' + category;
  track.className = 'catalog-track';
  const actions = element('div');
  actions.className = 'catalog-row-actions';
  for (const [direction, symbol, label] of [[-1, '←', '前へ'], [1, '→', '次へ']]) {
    const button = element('button', symbol);
    button.type = 'button';
    button.setAttribute('aria-label', name + 'を' + label);
    button.setAttribute('aria-controls', track.id);
    button.addEventListener('click', () => {
      if (items.length < 2) return;
      const index = items.indexOf(current);
      const next = items[(index + direction + items.length) % items.length];
      center(next, reducedMotion.matches ? 'instant' : 'smooth');
    });
    actions.append(button);
  }

  let items = [];
  let current;
  const offset = card => {
    const rect = card.getBoundingClientRect();
    const bounds = track.getBoundingClientRect();
    return rect.left + rect.width / 2 - bounds.left - bounds.width / 2;
  };
  function center(card, behavior) {
    track.scrollTo({left: track.scrollLeft + offset(card), behavior});
  }
  function highlight(card) {
    if (current === card) return;
    current?.classList.remove('is-centered');
    current = card;
    current?.classList.add('is-centered');
  }
  // Rotate only the visual order so live previews, focus and selections survive.
  function arrange() {
    if (!current || !track.clientWidth) return;
    const count = items.length;
    const before = count > 2 ? Math.floor(count / 2) : 0;
    const start = items.indexOf(current) - before;
    if (count > 2) {
      items.forEach((card, i) => {
        card.style.order = (i - start + count) % count;
      });
    }
    center(current, 'instant');
  }
  function nearest() {
    if (!items.length || !track.clientWidth) return;
    let distance = Infinity;
    let closest;
    for (const card of items) {
      const delta = Math.abs(offset(card));
      if (delta < distance) {
        closest = card;
        distance = delta;
      }
    }
    highlight(closest);
  }
  let timer;
  track.addEventListener('scroll', () => {
    nearest();
    if (!('onscrollend' in track)) {
      clearTimeout(timer);
      timer = setTimeout(arrange, 150);
    }
  }, {passive: true});
  track.addEventListener('scrollend', arrange);
  new ResizeObserver(arrange).observe(track);
  row.addEventListener('refresh-row', () => {
    items = Array.from(track.children).filter(card => !card.hidden);
    count.textContent = `（${items.length}件）`;
    for (const button of actions.children) button.disabled = items.length < 2;
    if (items.length <= 2) items.forEach(card => card.style.removeProperty('order'));
    if (!items.includes(current)) highlight(items[0]);
    arrange();
  });
  header.append(title);
  row.append(header, track, actions);
  componentList.append(row);
  return track;
}

function filterComponents() {
  const terms = searchTerms();
  let visible = 0;
  const cards = componentList.querySelectorAll(".sample");
  for (const section of cards) {
    section.hidden = !matchesSearch(section, terms);
    if (!section.hidden) visible += 1;
  }
  const categoryJump = document.getElementById('category-jump');
  categoryJump.replaceChildren();
  for (const row of componentList.children) {
    row.hidden = !row.querySelector('.sample:not([hidden])');
    row.dispatchEvent(new Event('refresh-row'));
    if (row.hidden) continue;
    const heading = document.getElementById(row.getAttribute('aria-labelledby'));
    const button = element('button', heading.textContent);
    button.type = 'button';
    button.addEventListener('click', () => {
      heading.focus({preventScroll: true});
      row.scrollIntoView({block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    });
    heading.tabIndex = -1;
    categoryJump.append(button);
  }
  categoryJump.hidden = !categoryJump.childElementCount;
  const total = cards.length;
  status.textContent = total
    ? visible === total ? `${total} 件` : `${visible} / ${total} 件`
    : 'カタログに部品がありません。';
  emptyResults.hidden = !total || visible > 0 || !terms.length;
}
function animateFilter() {
  filterComponents();
  if (reducedMotion.matches) return;
  componentList.getAnimations().forEach(animation => animation.cancel());
  componentList.animate(
    [{ opacity: .65, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 190, easing: 'ease-out' }
  );
}
function revealComponent(section, behavior = 'auto') {
  if (section.hidden) {
    if (!matchesSearch(section, searchTerms())) componentSearch.value = '';
    filterComponents();
  }
  section.scrollIntoView({ behavior, block: 'start' });
}
function revealLinkedComponent() {
  if (currentComponentId() !== null) return;
  const section = document.getElementById(location.hash.slice(1));
  if (section?.matches("#components .sample")) revealComponent(section);
}
function currentComponentId() {
  return new URLSearchParams(location.search).get('component');
}
function catalogAddress(id = null) {
  const url = new URL(location.href);
  url.hash = '';
  if (id === null) url.searchParams.delete('component');
  else url.searchParams.set('component', id);
  return url;
}
function plainLinkClick(event) {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
async function renderRoute(focus = false) {
  const id = currentComponentId();
  renderedComponentId = id;
  const showingDetail = id !== null;
  collection.hidden = showingDetail;
  addPanel.hidden = showingDetail;
  detailPage.hidden = !showingDetail;
  addLink.href = showingDetail ? `${catalogAddress().href}#add-panel` : '#add-panel';
  detailBack.href = catalogAddress().href;
  if (showingDetail) {
    const component = catalogComponents.get(id);
    detailTitle.textContent = component?.name ?? (catalogLoaded ? '部品が見つかりません' : '部品を読み込んでいます');
    detailCategory.textContent = component ? categoryLabels.get(component.category) ?? '未分類' : '';
    detailPurpose.textContent = component?.purpose ?? (catalogLoaded ? '一覧に戻って、部品を選び直してください。' : '');
    detailDelete.hidden = detailLayout.hidden = !component;
    document.title = component ? `${component.name} | UI部品カタログ` : 'UI部品カタログ';
    window.scrollTo(0, 0);
    if (focus) detailTitle.focus({ preventScroll: true });
    if (component) showComponentDetail(component);
    return;
  }

  document.title = 'UI部品カタログ';
  detailPreviewFrame.replaceChildren();
  detailReference.replaceChildren();
  revealAddPanel();
  if (!catalogLoaded) return;
  if (!galleryPreviews) {
    galleryPreviews = Promise.all([...catalogComponents.values()].map(showComponent));
    filterComponents();
  }
  const state = history.state;
  if (focus && Number.isFinite(state?.catalogScroll)) {
    window.scrollTo(0, state.catalogScroll);
    document.getElementById(state.focusComponent)?.querySelector('.component-details-link')?.focus({ preventScroll: true });
    return;
  }
  if (focus && !location.hash) {
    window.scrollTo(0, 0);
    componentSearch.focus({ preventScroll: true });
  }
  await galleryPreviews;
  revealLinkedComponent();
}

componentList.addEventListener('click', event => {
  const link = event.target.closest('.component-details-link');
  if (!link || !plainLinkClick(event)) return;
  event.preventDefault();
  history.replaceState({ catalogScroll: window.scrollY, focusComponent: link.closest('.sample').id }, '');
  history.pushState({ fromCatalog: true }, '', link.href);
  renderRoute(true);
});
detailBack.addEventListener('click', event => {
  if (!plainLinkClick(event)) return;
  event.preventDefault();
  if (history.state?.fromCatalog) {
    history.back();
  } else {
    history.pushState(null, '', detailBack.href);
    renderRoute(true);
  }
});
window.addEventListener('popstate', () => {
  if (currentComponentId() !== renderedComponentId) renderRoute(true);
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
componentSearch.addEventListener('input', event => {
  if (!event.isComposing) animateFilter();
});
componentSearch.addEventListener('compositionend', animateFilter);
document.getElementById('clear-catalog-search').addEventListener('click', () => {
  componentSearch.value = '';
  animateFilter();
  componentSearch.focus();
});
window.addEventListener('hashchange', revealLinkedComponent);

detailDelete.addEventListener('click', () => {
  const component = catalogComponents.get(currentComponentId());
  if (!component) return;
  deletionTarget = component.id;
  deleteDescription.textContent = `「${component.name}」をカタログから削除します。`;
  deleteStatus.textContent = '';
  deleteDialog.showModal();
});

deleteDialog.addEventListener('cancel', event => {
  if (confirmDelete.disabled) event.preventDefault();
});
deleteForm.addEventListener('submit', async event => {
  if (event.submitter !== confirmDelete) return;
  event.preventDefault();
  if (confirmDelete.disabled || !deletionTarget) return;
  const id = deletionTarget;
  confirmDelete.disabled = true;
  cancelDelete.disabled = true;
  confirmDelete.textContent = '削除中…';
  deleteStatus.textContent = '';
  try {
    const response = await fetch(`/api/components/${encodeURIComponent(id)}`, {
      method: 'DELETE', signal: AbortSignal.timeout(10_000)
    });
    if (response.status === 501) throw new Error('削除には専用サーバーが必要です。python3 server.pyで起動してください。');
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      throw new Error(result?.error || '部品を削除できませんでした。');
    }
    catalogComponents.delete(id);
    selectedPreviewColors.delete(id);
    if (aiSelected.delete(id)) renderAiSelection();
    document.getElementById(id)?.remove();
    if (galleryPreviews) filterComponents();
    deleteDialog.close();
    if (currentComponentId() === id) {
      if (history.state?.fromCatalog) history.back();
      else {
        history.replaceState(null, '', catalogAddress());
        renderRoute(true);
      }
    }
  } catch (error) {
    deleteStatus.textContent = error.name === 'TimeoutError'
      ? 'サーバーの応答がありませんでした。もう一度お試しください。'
      : error.message;
  } finally {
    cancelDelete.disabled = false;
    confirmDelete.disabled = false;
    confirmDelete.textContent = '削除する';
    if (deleteDialog.open) confirmDelete.focus();
  }
});

function readComponentSources(component) {
  const cached = componentSources.get(component);
  if (cached) return cached;
  const sources = Promise.all([
    readFile(component.html_path), readFile(component.css_path),
    component.js_path ? readFile(component.js_path) : Promise.resolve('')
  ]).catch(error => {
    componentSources.delete(component);
    throw error;
  });
  componentSources.set(component, sources);
  return sources;
}

const previewColors = [
  ['原色', '#e8e3d9', 'none'],
  ['セージ', '#80977f', 'sepia(.55) saturate(1.25) hue-rotate(65deg)'],
  ['テラコッタ', '#b77862', 'sepia(.6) saturate(1.6) hue-rotate(335deg)'],
  ['サンド', '#ba9c72', 'sepia(.68) saturate(1.15)'],
  ['スレートブルー', '#788fa6', 'sepia(.5) saturate(1.4) hue-rotate(165deg)']
];
const selectedPreviewColors = new Map();

function colorPicker(component, panel) {
  panel.dataset.colorPart = component.id;
  const picker = element('div');
  picker.className = 'preview-swatches';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', component.name + 'の色');
  previewColors.forEach(([name, swatch], index) => {
    const button = element('button');
    button.type = 'button';
    button.title = name;
    button.setAttribute('aria-label', name);
    button.style.setProperty('--swatch', swatch);
    button.addEventListener('click', () => {
      selectedPreviewColors.set(component.id, index);
      updateColorPickers(component.id);
    });
    picker.append(button);
  });
  return picker;
}

function updateColorPickers(id) {
  const selected = selectedPreviewColors.get(id) ?? 0;
  for (const panel of document.querySelectorAll('[data-color-part]')) {
    if (panel.dataset.colorPart !== id) continue;
    panel.style.setProperty('--preview-color-filter', previewColors[selected][2]);
    panel.querySelectorAll('.preview-swatches button').forEach((button, index) => {
      button.setAttribute('aria-pressed', String(index === selected));
    });
  }
}

async function showComponent(component) {
  const section = element('section');
  section.className = 'sample';
  section.id = component.id;
  section.dataset.category = categoryLabels.has(component.category) ? component.category : 'uncategorized';
  const categoryText = categoryLabels.get(section.dataset.category);
  section.dataset.search = normalizeSearch([
    component.name, component.purpose, categoryText, component.id
  ].join(' '));
  const header = element('div');
  header.className = 'component-header';
  const title = element('h3', component.name);
  title.id = `title-${component.id}`;
  title.className = 'component-heading';
  section.setAttribute('aria-labelledby', title.id);
  const detailLink = element('a', '詳細');
  detailLink.className = 'component-details-link';
  detailLink.href = catalogAddress(component.id).href;
  detailLink.setAttribute('aria-label', `${component.name}の詳細`);
  const actions = element('div');
  actions.className = 'component-card-actions';
  actions.append(aiSelectionControl(component), detailLink);
  header.append(title, actions);
  const preview = element('div');
  preview.className = 'component-preview';
  const body = element('div');
  body.className = 'component-body';
  body.append(header, colorPicker(component, section));
  section.append(preview, body);
  categoryTrack(section.dataset.category).append(section);
  updateColorPickers(component.id);
  try {
    const [html, css, js] = await readComponentSources(component);
    const example = frame(html, css, js, component.name);
    example.loading = 'lazy';
    preview.append(example);
  } catch (error) {
    preview.append(element('p', error.message));
  }
  return section;
}

async function showComponentDetail(component) {
  const preview = element('div');
  preview.append(element('p', 'プレビューを読み込んでいます。'));
  const reference = element('div');
  detailPreviewFrame.replaceChildren(colorPicker(component, detailPreviewFrame), preview);
  updateColorPickers(component.id);
  detailReference.replaceChildren(reference);
  for (const text of [component.usage, component.behavior]) if (text) reference.append(element('p', text));
  if (component.dependencies?.length) reference.append(element('p', `依存関係　${component.dependencies.join('、')}`));
  if (component.source_url) reference.append(element('p', `出典　${component.source_url}`));
  if (component.license) reference.append(element('p', `利用条件　${component.license}`));
  try {
    const [html, css, js] = await readComponentSources(component);
    if (!preview.isConnected) return;
    preview.replaceChildren(frame(html, css, js, component.name));
    reference.append(sourceDetails('CSS', css, component.css_path));
    reference.append(sourceDetails('HTML', html, component.html_path));
    if (component.js_path) reference.append(sourceDetails('JavaScript', js, component.js_path));
  } catch (error) {
    preview.replaceChildren(element('p', error.message));
  }
}
async function loadCatalog() {
  if (location.protocol === 'file:') {
    const link = element('a', 'カタログを開く');
    link.href = `http://localhost:8765/${location.hash}`;
    status.replaceChildren('部品の表示と保存にはローカルサーバーを使います。', link);
    return;
  }
  if (currentComponentId() !== null) renderRoute();
  try {
    const catalog = JSON.parse(await readFile('catalog.json'));
    setCategories(catalog.categories ?? []);
    for (const component of catalog.components) catalogComponents.set(component.id, component);
    catalogLoaded = true;
    componentSearch.disabled = false;
    await renderRoute();
  } catch (error) {
    status.textContent = error.message;
    if (currentComponentId() !== null) {
      detailTitle.textContent = '部品を読み込めませんでした';
      detailPurpose.textContent = error.message;
    }
  }
}
function values() { return Object.fromEntries(new FormData(form)); }
function updatePreview() {
  const data = values();
  const target = document.getElementById('draft-preview');
  target.replaceChildren(frame(data.html, data.css, data.js, '追加する部品'));
}
document.getElementById('preview-button').addEventListener('click', updatePreview);
document.getElementById('split-button').addEventListener('click', () => {
  const combined = document.getElementById('combined').value;
  if (!combined.trim()) { message.textContent = 'まとめて貼り付ける欄にコードを入力してください。'; return; }
  const doc = new DOMParser().parseFromString(combined, 'text/html');
  const css = [...doc.querySelectorAll('style')].map(node => node.textContent).join('\n');
  const js = [...doc.querySelectorAll('script:not([src])')].filter(node => !node.type || node.type === 'text/javascript').map(node => node.textContent).join('\n');
  doc.querySelectorAll('style,script:not([src])').forEach(node => {
    if (node.tagName === 'STYLE' || !node.type || node.type === 'text/javascript') node.remove();
  });
  form.elements.html.value = doc.documentElement.outerHTML;
  form.elements.css.value = css;
  form.elements.js.value = js;
  message.textContent = 'HTML内のstyleと通常のscriptを分けました。内容を確認してプレビューしてください。';
  updatePreview();
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = document.getElementById('save-button');
  button.disabled = true;
  message.textContent = '保存しています…';
  try {
    const response = await fetch('/api/components', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values())
    });
    if (response.status === 501 || response.status === 404) throw new Error('保存には専用サーバーが必要です。python3 server.pyで起動してください。');
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || '保存できませんでした。');
    catalogComponents.set(result.id, result);
    const preview = showComponent(result);
    filterComponents();
    const section = await preview;
    message.textContent = `「${result.name}」を保存しました。再読み込み後も残ります。`;
    revealComponent(section, reducedMotion.matches ? 'auto' : 'smooth');
    form.reset();
    document.getElementById('draft-preview').replaceChildren();
  } catch (error) { message.textContent = error.message; }
  finally { button.disabled = false; }
});
loadCatalog();

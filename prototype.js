/* MBSE Portal 구성 시안 (예시 데이터)
 * 실제 포털과 같은 스타일을 쓰되, 수집기 없이 열어볼 수 있도록
 * web/prototype-data.js의 샘플 데이터를 사용합니다.
 * 외부 라이브러리를 쓰지 않습니다 (사내망 환경).
 */
"use strict";

(function () {
  const DATA = window.PROTOTYPE_DATA;
  const MAX_RESULTS = 200;
  const $ = (id) => document.getElementById(id);

  const VARIANTS = {
    a: {
      title: "A. 대시보드 우선",
      summary: "요약 숫자와 추적성 지표를 먼저 보여주고, 모델 탐색은 아래에 둡니다.",
      points: [
        "PM·경영진이 현황을 빠르게 파악하기 좋습니다.",
        "모델을 자주 찾아보는 사용자는 아래로 스크롤해야 합니다.",
      ],
      questions: ["첫 화면에서 숫자와 트리 중 무엇이 먼저 보여야 하나요?"],
    },
    b: {
      title: "B. 탐색 우선",
      summary: "모델 트리와 요소 정보를 화면 중심에 크게 두고, 지표는 옆에 보조 배치합니다.",
      points: [
        "모델을 찾아보는 팀장·체계종합 담당자에게 적합합니다.",
        "좁은 화면에서는 지표가 아래로 내려갑니다.",
      ],
      questions: ["지표를 접어 두거나 숨겨도 괜찮나요?"],
    },
    c: {
      title: "C. 탭형",
      summary: "개요·추적성·모델 탐색을 탭으로 분리해 한 번에 한 화면에 집중합니다.",
      points: [
        "정보 밀도가 낮아 처음 보는 사용자에게 쉽습니다.",
        "탭 이동이 필요하고, 두 정보를 동시에 보기 어렵습니다.",
      ],
      questions: ["탭 이름과 순서가 실제 업무 흐름과 맞나요?"],
    },
  };

  const state = {
    variant: "a",
    tab: "overview",
    nodes: {},
    root: null,
    selected: null,
    expanded: new Set(),
    typeFilter: null,
  };

  if (!DATA || !DATA.tree || !DATA.summary) {
    const box = $("source");
    if (box) box.textContent = "예시 데이터를 읽지 못했습니다.";
    return;
  }

  state.nodes = DATA.tree.nodes || {};
  state.root = DATA.tree.root;
  if (state.root) state.expanded.add(state.root);

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) continue;
        if (key === "class") node.className = value;
        else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? "" : value);
      }
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  function formatTime(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function typeClass(type) {
    const t = (type || "").toLowerCase();
    if (t.includes("requirement")) return "req";
    if (t.includes("block")) return "block";
    if (["satisfy", "verify", "derive", "refine", "trace", "copy", "allocate", "abstraction", "dependency"].some((k) => t.includes(k))) return "rel";
    if (t.includes("test")) return "test";
    if (t === "package" || t === "model" || t === "profile") return "pkg";
    return "";
  }

  function nodeName(id) {
    const n = state.nodes[id];
    return n ? n.n || "" : "";
  }

  function pathOf(id) {
    const path = [];
    const guard = new Set();
    let current = state.nodes[id] && state.nodes[id].o;
    while (current && state.nodes[current] && !guard.has(current)) {
      guard.add(current);
      path.unshift(current);
      current = state.nodes[current].o;
    }
    return path;
  }

  function goToNode(id) {
    if (!id || !state.nodes[id]) return;
    if (state.variant === "c") setTab("workspace");
    select(id);
  }

  /* ---------------------------------------------------------------- 상단 */
  function renderSource() {
    const s = DATA.summary;
    const chips = [
      el("span", { class: "chip" }, el("strong", null, s.project_label || s.resource_id)),
      el("span", { class: "chip" }, "버전 ", el("strong", null, String(s.revision))),
      el("span", { class: "chip" }, "수집 ", formatTime(s.collected_at)),
    ];
    if (s.truncated) chips.push(el("span", { class: "chip" }, "일부만 수집됨"));
    $("source").replaceChildren(...chips);
  }

  /* ---------------------------------------------------------------- 개요 */
  function renderCards() {
    const s = DATA.summary;
    const cards = [
      el("div", { class: "card total" },
        el("span", { class: "num" }, (s.element_count || 0).toLocaleString()),
        el("span", { class: "label" }, "전체 요소")),
    ];
    for (const [type, count] of Object.entries(s.type_counts || {})) {
      cards.push(el("button", {
        class: "card" + (state.typeFilter === type ? " active" : ""),
        type: "button",
        onclick: () => setTypeFilter(state.typeFilter === type ? null : type),
      },
      el("span", { class: "num" }, count.toLocaleString()),
      el("span", { class: "label" }, type)));
    }
    $("cards").replaceChildren(...cards);
  }

  /* ---------------------------------------------------------------- 지표 */
  function kpi(value, label, sub) {
    return el("div", { class: "card kpi" },
      el("span", { class: "num" }, value),
      el("span", { class: "label" }, label),
      sub ? el("span", { class: "sub" }, sub) : null);
  }

  function renderMetrics() {
    const metrics = DATA.metrics;
    const req = metrics && metrics.requirements;
    if (!req) {
      $("metric-kpis").replaceChildren();
      $("unlinked").replaceChildren();
      $("tbd").textContent = "";
      return;
    }
    const kpis = [
      kpi((req.total || 0).toLocaleString(), "요구사항"),
      kpi((req.satisfy_coverage || 0).toFixed(1) + "%", "Satisfy 커버리지",
        `${(req.satisfied || 0).toLocaleString()} / ${(req.total || 0).toLocaleString()}`),
      kpi((req.verify_coverage || 0).toFixed(1) + "%", "Verify 커버리지",
        `${(req.verified || 0).toLocaleString()} / ${(req.total || 0).toLocaleString()}`),
      kpi((req.unlinked_count || 0).toLocaleString(), "연결 누락 요구사항"),
    ];
    if (metrics.tbd) {
      kpis.push(kpi((metrics.tbd.count || 0).toLocaleString(), "TBD / TBR"));
    }
    $("metric-kpis").replaceChildren(...kpis);

    const items = req.unlinked || [];
    const rows = items.map((item) => el("tr", null,
      el("td", null, el("a", { onclick: () => goToNode(item.id) }, item.name || item.id)),
      el("td", null, (item.missing || []).map((kind) => el("span", { class: "badge rel" }, kind)))
    ));
    if (!rows.length) {
      rows.push(el("tr", null,
        el("td", { colspan: "2", class: "empty-row" },
          req.total ? "모든 요구사항이 Satisfy/Verify로 연결되었습니다." : "요구사항이 없습니다.")));
    } else if (req.unlinked_count > items.length) {
      rows.push(el("tr", null,
        el("td", { colspan: "2", class: "empty-row" },
          `${req.unlinked_count.toLocaleString()}개 중 ${items.length}개만 표시합니다.`)));
    }
    $("unlinked").replaceChildren(...rows);

    if (metrics.tbd && metrics.tbd.count) {
      $("tbd").textContent = `TBD/TBR ${metrics.tbd.count}건: `
        + (metrics.tbd.items || []).map((item) => item.name).join(", ");
    } else {
      $("tbd").textContent = "TBD/TBR 표시가 없습니다.";
    }
  }

  /* ---------------------------------------------------------------- 트리 */
  function row(id, options) {
    const n = state.nodes[id];
    const hasChildren = n.c && n.c.length > 0;
    const open = state.expanded.has(id);
    const children = [];
    if (options.tree) {
      children.push(el("button", {
        class: "toggle" + (hasChildren ? "" : " leaf"),
        type: "button",
        "aria-label": open ? "접기" : "펼치기",
        onclick: (e) => { e.stopPropagation(); toggle(id); },
      }, open ? "▾" : "▸"));
    }
    children.push(el("span", { class: "badge " + typeClass(n.t) }, n.t || "?"));
    children.push(el("span", { class: "name" + (n.n ? "" : " unnamed") }, n.n || "(이름 없음)"));
    if (options.tree && hasChildren) children.push(el("span", { class: "count" }, String(n.c.length)));
    if (options.path) {
      children.push(el("span", { class: "path" }, pathOf(id).map(nodeName).join(" / ") || "-"));
    }
    return el("div", {
      class: "row" + (state.selected === id ? " selected" : ""),
      role: options.tree ? "treeitem" : null,
      "data-id": id,
      onclick: () => select(id),
    }, children);
  }

  function buildTree(id) {
    const li = el("li", null, row(id, { tree: true }));
    const n = state.nodes[id];
    if (state.expanded.has(id) && n.c && n.c.length) {
      li.append(el("ul", { role: "group" }, n.c.filter((c) => state.nodes[c]).map(buildTree)));
    }
    return li;
  }

  function renderTree() {
    $("tree").replaceChildren(buildTree(state.root));
  }

  function toggle(id) {
    if (state.expanded.has(id)) state.expanded.delete(id);
    else state.expanded.add(id);
    renderTree();
  }

  function reveal(id) {
    for (const ancestor of pathOf(id)) state.expanded.add(ancestor);
    renderTree();
    const target = $("tree").querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (target) target.scrollIntoView({ block: "nearest" });
  }

  /* ---------------------------------------------------------------- 상세 */
  function select(id) {
    state.selected = id;
    reveal(id);
    renderResults();
    renderDetail();
  }

  function renderDetail() {
    const id = state.selected;
    const n = state.nodes[id];
    const box = $("detail");
    if (!n) {
      box.replaceChildren(el("p", { class: "empty" }, "트리에서 요소를 선택하세요."));
      return;
    }
    const crumbs = [];
    for (const ancestor of pathOf(id)) {
      if (crumbs.length) crumbs.push(" / ");
      crumbs.push(el("a", { onclick: () => select(ancestor) }, nodeName(ancestor) || "(이름 없음)"));
    }
    const kids = (n.c || []).filter((c) => state.nodes[c]);
    box.replaceChildren(el("div", { class: "detail" },
      el("h3", null, n.n || "(이름 없음)"),
      el("div", { class: "crumbs" }, crumbs.length ? crumbs : "맨 위 요소"),
      el("dl", { class: "props" },
        el("dt", null, "표시 유형"), el("dd", null, n.t || "-"),
        el("dt", null, "UML 유형"), el("dd", null, n.u || "-"),
        el("dt", null, "스테레오타입"), el("dd", null, (n.s && n.s.length) ? n.s.join(", ") : "-"),
        el("dt", null, "하위 요소"), el("dd", null, String(kids.length)),
        el("dt", null, "요소 ID"), el("dd", { class: "mono" }, id)
      ),
      kids.length ? el("p", { class: "children-title" }, "하위 요소") : null,
      kids.length ? el("ul", { class: "results" }, kids.map((c) => el("li", null, row(c, {})))) : null
    ));
  }

  /* ---------------------------------------------------------------- 검색 */
  function setTypeFilter(type) {
    state.typeFilter = type;
    renderCards();
    renderResults();
    if (state.variant === "c" && type) setTab("workspace");
  }

  function renderResults() {
    const query = $("search").value.trim().toLowerCase();
    const list = $("results");
    const filterBox = $("filter");
    $("clear").hidden = !query && !state.typeFilter;

    if (state.typeFilter) {
      filterBox.hidden = false;
      filterBox.replaceChildren("유형: ", el("span", { class: "badge " + typeClass(state.typeFilter) }, state.typeFilter));
    } else {
      filterBox.hidden = true;
    }

    if (!query && !state.typeFilter) {
      list.hidden = true;
      list.replaceChildren();
      return;
    }
    const matches = [];
    let total = 0;
    for (const [id, n] of Object.entries(state.nodes)) {
      if (state.typeFilter && n.t !== state.typeFilter) continue;
      if (query && !(n.n || "").toLowerCase().includes(query)) continue;
      total += 1;
      if (matches.length < MAX_RESULTS) matches.push(id);
    }
    const items = matches.map((id) => el("li", null, row(id, { path: true })));
    const note = total === 0 ? "찾은 요소가 없습니다."
      : total > MAX_RESULTS ? `${total.toLocaleString()}개 중 ${MAX_RESULTS}개만 표시합니다.`
      : `${total.toLocaleString()}개를 찾았습니다.`;
    list.replaceChildren(el("li", { class: "results-note" }, note), ...items);
    list.hidden = false;
  }

  /* ---------------------------------------------------------------- 시안 전환 */
  const variantButtons = Array.from(document.querySelectorAll("[data-variant-btn]"));
  const tabButtons = Array.from(document.querySelectorAll("[data-tab-btn]"));

  function renderNote() {
    const variant = VARIANTS[state.variant];
    $("proto-note").replaceChildren(
      el("h2", null, variant.title),
      el("p", null, variant.summary),
      el("ul", null, variant.points.map((point) => el("li", null, point))),
      el("p", { class: "proto-question" }, "협의 질문: " + variant.questions.join(" "))
    );
  }

  function hashState() {
    const parts = window.location.hash.replace(/^#/, "").split("-");
    const variant = ["a", "b", "c"].includes(parts[0]) ? parts[0] : "a";
    const tab = ["overview", "traceability", "workspace"].includes(parts[1]) ? parts[1] : "overview";
    return { variant, tab };
  }

  function syncHash() {
    if (!window.history || !window.history.replaceState) return;
    const value = state.variant === "c" ? `#c-${state.tab}` : `#${state.variant}`;
    try {
      window.history.replaceState(null, "", value);
    } catch (_error) {
      /* file:// 등에서 막히면 주소만 그대로 둡니다. */
    }
  }

  function applyHash() {
    const next = hashState();
    state.tab = next.tab;
    setVariant(next.variant);
  }

  function setVariant(variant) {
    state.variant = variant;
    document.body.dataset.variant = variant;
    variantButtons.forEach((btn) => {
      const active = btn.dataset.variantBtn === variant;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const tabs = $("tabs");
    if (tabs) tabs.hidden = variant !== "c";
    if (variant === "c") setTab(state.tab);
    else document.body.dataset.tab = "";
    renderNote();
    syncHash();
  }

  function setTab(tab) {
    state.tab = tab;
    document.body.dataset.tab = tab;
    tabButtons.forEach((btn) => {
      const active = btn.dataset.tabBtn === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (state.variant === "c") syncHash();
  }

  variantButtons.forEach((btn) => {
    btn.addEventListener("click", () => setVariant(btn.dataset.variantBtn));
  });
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => setTab(btn.dataset.tabBtn));
  });
  window.addEventListener("hashchange", applyHash);

  /* ---------------------------------------------------------------- 시작 */
  renderSource();
  renderCards();
  renderMetrics();
  renderTree();
  applyHash();

  let timer = null;
  $("search").addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(renderResults, 150);
  });
  $("clear").addEventListener("click", () => {
    $("search").value = "";
    setTypeFilter(null);
  });
})();

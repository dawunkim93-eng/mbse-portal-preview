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
      title: "A. Tabler 대시보드",
      summary: "Tabler 메인 Dashboard처럼 페이지 헤더와 카드 그리드로 MBSE 현황을 배치한 구성입니다.",
      points: [
        "Welcome·통계·차트·표 카드가 한 화면에 모여 현황을 빠르게 파악합니다.",
        "카드 수가 많아 우선순위가 낮은 지표는 접거나 분리할 수 있습니다.",
      ],
      questions: ["첫 화면에서 어떤 카드가 가장 중요한가요? 카드 순서/구성을 조정할까요?"],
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

  const NAV_ITEMS = [
    { id: "sec-dashboard", label: "대시보드", icon: "grid" },
    { id: "sec-charts", label: "추적성", icon: "link" },
    { id: "sec-model", label: "모델 맵", icon: "map" },
    { id: "sec-requirements", label: "요구사항", icon: "list" },
    { id: "sec-workspace", label: "모델 트리", icon: "tree" },
  ];

  const ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    map: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 12h5l5-6M12 12l5 6"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    blocks: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M11 7h4a2 2 0 0 1 2 2v4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
    tree: '<path d="M6 4v16M6 8h6M6 16h6"/><rect x="12" y="5" width="8" height="6" rx="1"/><rect x="12" y="13" width="8" height="6" rx="1"/>',
    check: '<path d="M5 12l4 4L19 6"/>',
    alert: '<path d="M12 3l9 17H3z"/><path d="M12 9v4"/><path d="M12 16v.5"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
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

  function nodesOfType(type) {
    return Object.entries(state.nodes)
      .filter(([, node]) => node.t === type)
      .map(([id, node]) => ({ ...node, id }))
      .sort((a, b) => (a.n || "").localeCompare(b.n || "", "ko"));
  }

  function portsOf(block) {
    return (block.c || [])
      .map((id) => state.nodes[id])
      .filter((node) => node && node.t === "Port");
  }

  function statusSets() {
    const metrics = DATA.metrics || {};
    const req = metrics.requirements || {};
    return {
      unsatisfied: new Set((req.unsatisfied || []).map((item) => item.id)),
      unverified: new Set((req.unverified || []).map((item) => item.id)),
      tbd: new Set(((metrics.tbd || {}).items || []).map((item) => item.id)),
    };
  }

  function statusChip(label, kind) {
    return el("span", { class: "status-chip " + kind }, label);
  }

  function navIcon(name) {
    const span = el("span", { class: "nav-icon", "aria-hidden": "true" });
    span.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" '
      + 'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
      + 'stroke-linejoin="round">' + (ICONS[name] || "") + "</svg>";
    return span;
  }

  function goToNode(id) {
    if (!id || !state.nodes[id]) return;
    if (state.variant === "c") setTab("workspace");
    select(id);
    if (state.variant !== "c") {
      const workspace = $("sec-workspace");
      if (workspace) workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    }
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

  /* ---------------------------------------------------------------- Tabler 대시보드 */
  const WELCOME_ART = `
    <svg viewBox="0 0 220 150" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M38 75h44M104 48l38-20M104 48l38 54M104 48v54M142 28h36M142 102h36" opacity=".5"/>
      <circle cx="30" cy="75" r="9"/>
      <circle cx="104" cy="48" r="9"/>
      <circle cx="104" cy="102" r="9"/>
      <circle cx="150" cy="28" r="9"/>
      <circle cx="150" cy="102" r="9"/>
      <rect x="184" y="18" width="20" height="20" rx="4"/>
      <rect x="184" y="92" width="20" height="20" rx="4"/>
      <circle cx="104" cy="75" r="5" opacity=".6"/>
    </svg>`;

  function progressRow(label, value, count, total, tone) {
    const pct = Math.max(0, Math.min(100, Number(value) || 0));
    return el("div", { class: "progress-row" },
      el("div", { class: "progress-head" },
        el("span", null, label),
        el("span", null, `${count} / ${total} · ${pct.toFixed(1)}%`)),
      el("div", { class: "progress" },
        el("div", { class: `progress-bar ${tone || ""}`, style: `width:${pct}%` }))
    );
  }

  function welcomeStat(value, label) {
    return el("div", null,
      el("span", { class: "welcome-stat-value" }, String(value)),
      el("span", { class: "welcome-stat-label" }, label));
  }

  function renderPageHeader() {
    const s = DATA.summary;
    const desc = $("page-desc");
    if (desc) {
      desc.textContent = `${s.project_label || s.resource_id} · 버전 ${s.revision} · ${formatTime(s.collected_at)} 수집`;
    }
  }

  function renderWelcome() {
    const s = DATA.summary;
    const req = (DATA.metrics && DATA.metrics.requirements) || {};
    const requirements = nodesOfType("Requirement");
    const blocks = nodesOfType("Block");
    const tests = nodesOfType("TestCase");
    const portCount = blocks.reduce((sum, block) => sum + portsOf(block).length, 0);
    const art = el("div", { class: "welcome-art", "aria-hidden": "true" });
    art.innerHTML = WELCOME_ART;
    $("welcome-card").replaceChildren(el("div", { class: "welcome-inner" },
      el("div", { class: "welcome-main" },
        el("div", { class: "page-pretitle" }, "Project overview"),
        el("h2", { class: "welcome-title" }, s.project_label || s.resource_id),
        el("p", { class: "welcome-sub" }, `버전 ${s.revision} · ${formatTime(s.collected_at)} 수집`),
        el("div", { class: "welcome-stats" },
          welcomeStat(requirements.length, "Requirements"),
          welcomeStat(blocks.length, "Blocks"),
          welcomeStat(portCount, "Ports"),
          welcomeStat(tests.length, "Tests")),
        el("div", { class: "welcome-progress" },
          progressRow("Satisfy", req.satisfy_coverage, req.satisfied || 0, req.total || 0, "satisfy"),
          progressRow("Verify", req.verify_coverage, req.verified || 0, req.total || 0, "verify")),
        el("div", { class: "welcome-actions" },
          el("button", { type: "button", class: "btn btn-primary", onclick: () => scrollToSection("sec-requirements") }, "요구사항 보기"),
          el("button", { type: "button", class: "btn", onclick: () => scrollToSection("sec-workspace") }, "모델 트리 열기"))
      ),
      art
    ));
  }

  function statCard(options) {
    return el("div", {
      class: "dash-card stat-card",
      onclick: options.scroll ? () => scrollToSection(options.scroll) : null,
    },
      el("div", { class: "stat-body" },
        el("span", { class: `avatar ${options.color}` }, navIcon(options.icon)),
        el("div", { class: "stat-content" },
          el("span", { class: "subheader" }, options.label),
          el("span", { class: "stat-value" }, String(options.value)),
          el("span", { class: "stat-meta" }, options.meta)),
        el("span", { class: `badge ${options.tone} stat-badge` }, options.badge))
    );
  }

  function renderStatCards() {
    const s = DATA.summary;
    const req = (DATA.metrics && DATA.metrics.requirements) || {};
    const tbd = (DATA.metrics && DATA.metrics.tbd) || {};
    const types = Object.keys(s.type_counts || {}).length;
    const satisfy = Number(req.satisfy_coverage || 0);
    const verify = Number(req.verify_coverage || 0);
    const unlinked = Number(req.unlinked_count || 0);
    const tbdCount = Number(tbd.count || 0);
    $("dash-stats").replaceChildren(
      statCard({ icon: "grid", color: "primary", label: "전체 요소", value: s.element_count || 0, meta: `${types}개 유형`, badge: "수집 완료", tone: "ok", scroll: "sec-workspace" }),
      statCard({ icon: "list", color: "azure", label: "요구사항", value: req.total || 0, meta: `Satisfy ${req.satisfied || 0} · Verify ${req.verified || 0}`, badge: "정의됨", tone: "ok", scroll: "sec-requirements" }),
      statCard({ icon: "link", color: "green", label: "Satisfy 커버리지", value: `${satisfy.toFixed(1)}%`, meta: `${req.satisfied || 0} / ${req.total || 0}`, badge: satisfy >= 100 ? "정상" : "주의", tone: satisfy >= 100 ? "ok" : "warn", scroll: "sec-charts" }),
      statCard({ icon: "check", color: "purple", label: "Verify 커버리지", value: `${verify.toFixed(1)}%`, meta: `${req.verified || 0} / ${req.total || 0}`, badge: verify >= 100 ? "정상" : "주의", tone: verify >= 100 ? "ok" : "warn", scroll: "sec-charts" }),
      statCard({ icon: "alert", color: "red", label: "연결 누락", value: unlinked, meta: "Satisfy/Verify 누락", badge: unlinked ? "확인" : "정상", tone: unlinked ? "danger" : "ok", scroll: "sec-model" }),
      statCard({ icon: "flag", color: "yellow", label: "TBD / TBR", value: tbdCount, meta: "요구사항 표시", badge: tbdCount ? "확인" : "정상", tone: tbdCount ? "warn" : "ok", scroll: "sec-model" })
    );
  }

  function donutItem(label, value, ratio, tone) {
    const pct = Math.max(0, Math.min(100, Number(value) || 0));
    return el("div", { class: "donut-item" },
      el("div", { class: `donut ${tone}`, style: `--value:${pct}%` },
        el("span", { class: "donut-center" }, `${pct.toFixed(1)}%`)),
      el("span", { class: "donut-label" }, label),
      el("span", { class: "donut-meta" }, ratio));
  }

  function renderCharts() {
    const metrics = DATA.metrics || {};
    const req = metrics.requirements || {};
    $("coverage-body").replaceChildren(
      el("div", { class: "donut-wrap" },
        donutItem("Satisfy", req.satisfy_coverage, `${req.satisfied || 0} / ${req.total || 0}`, "green"),
        donutItem("Verify", req.verify_coverage, `${req.verified || 0} / ${req.total || 0}`, "azure")),
      el("p", { class: "chart-note" }, `요구사항 ${req.total || 0}개 · 미연결 ${req.unlinked_count || 0}개`)
    );

    const counts = Object.entries(DATA.summary.type_counts || {}).sort((a, b) => b[1] - a[1]);
    const max = counts.length ? counts[0][1] : 1;
    const rows = counts.map(([type, count]) => el("div", {
      class: "bar-row",
      role: "button",
      tabindex: "0",
      onclick: () => setTypeFilter(type),
      onkeydown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setTypeFilter(type);
        }
      },
    },
      el("span", { class: "bar-label" }, type),
      el("div", { class: "bar-track" },
        el("div", { class: `bar-fill ${typeClass(type)}`, style: `width:${Math.max(2, count / max * 100).toFixed(1)}%` })),
      el("span", { class: "bar-count" }, count.toLocaleString())
    ));
    $("composition-body").replaceChildren(
      counts.length ? el("div", { class: "bar-list" }, rows) : el("p", { class: "empty" }, "데이터가 없습니다.")
    );
  }

  function renderAttention() {
    const metrics = DATA.metrics || {};
    const req = metrics.requirements || {};
    const tbd = metrics.tbd || {};
    const relations = metrics.relations || {};
    const byId = new Map();
    const add = (item, reason, tone) => {
      const entry = byId.get(item.id) || { id: item.id, name: item.name || item.id, reasons: new Set(), tone };
      entry.reasons.add(reason);
      if (tone === "danger") entry.tone = "danger";
      byId.set(item.id, entry);
    };
    (req.unlinked || []).forEach((item) => {
      (item.missing || []).forEach((kind) => {
        add(item, kind === "satisfy" ? "Satisfy 누락" : "Verify 누락", "danger");
      });
    });
    (tbd.items || []).forEach((item) => add(item, "TBD/TBR", "warn"));
    const items = Array.from(byId.values());
    if (relations.unresolved_count) {
      items.push({ id: null, name: "미해석 관계", reasons: new Set([`${relations.unresolved_count}건`]), tone: "warn" });
    }
    const nodes = items.map((item) => el("div", {
      class: "divide-item",
      onclick: item.id && state.nodes[item.id] ? () => goToNode(item.id) : null,
    },
      el("span", { class: `avatar avatar-sm ${item.tone === "danger" ? "red" : "yellow"}` },
        navIcon(item.tone === "danger" ? "alert" : "flag")),
      el("div", { class: "divide-content" },
        el("div", { class: "divide-title" }, item.name),
        el("div", { class: "divide-meta" }, Array.from(item.reasons).join(" · "))),
      el("span", { class: `badge ${item.tone} divide-badge` }, item.tone === "danger" ? "누락" : "TBD")
    ));
    $("attention-list").replaceChildren(
      nodes.length ? el("div", { class: "divide-list" }, nodes) : el("p", { class: "empty" }, "주의가 필요한 항목이 없습니다.")
    );
  }

  function setupPageActions() {
    document.querySelectorAll(".page-actions [data-scroll], .card-actions [data-scroll]").forEach((btn) => {
      btn.addEventListener("click", () => scrollToSection(btn.dataset.scroll));
    });
  }

  /* ---------------------------------------------------------------- 모델 맵 */
  function mapItem(text, sub) {
    return el("li", { class: "map-item" }, text, sub ? el("small", null, sub) : null);
  }

  function renderModelMap() {
    const requirements = nodesOfType("Requirement");
    const blocks = nodesOfType("Block");
    const tests = nodesOfType("TestCase");
    const metrics = DATA.metrics || {};
    const byKind = (metrics.relations && metrics.relations.by_kind) || {};
    const { tbd } = statusSets();
    const portCount = blocks.reduce((sum, block) => sum + portsOf(block).length, 0);

    const reqItems = requirements.map((req) => mapItem(
      req.n || req.id,
      tbd.has(req.id) ? "TBD/TBR 표시" : null
    ));
    const blockItems = blocks.map((block) => {
      const ports = portsOf(block);
      return el("li", { class: "map-item" },
        block.n || block.id,
        ports.length
          ? el("div", { class: "map-ports" },
            ports.map((port) => el("span", { class: "map-port" }, port.n || "Port")))
          : el("small", null, "Port 없음")
      );
    });
    const testItems = tests.map((test) => mapItem(test.n || test.id));

    $("model-map").replaceChildren(
      el("div", { class: "map-col" },
        el("div", { class: "map-col-head" },
          el("span", { class: "map-col-title" }, "요구사항"),
          el("span", { class: "map-col-count" }, String(requirements.length))),
        el("ul", { class: "map-list" },
          reqItems.length ? reqItems : el("li", { class: "map-empty" }, "없음"))),
      el("div", { class: "map-link" },
        el("span", { class: "arrow" }, "→"),
        el("span", { class: "label" }, `Satisfy ${byKind.satisfy || 0}`)),
      el("div", { class: "map-col" },
        el("div", { class: "map-col-head" },
          el("span", { class: "map-col-title" }, "아키텍처"),
          el("span", { class: "map-col-count" }, `${blocks.length} Block · ${portCount} Port`)),
        el("ul", { class: "map-list" },
          blockItems.length ? blockItems : el("li", { class: "map-empty" }, "없음"))),
      el("div", { class: "map-link" },
        el("span", { class: "arrow" }, "←"),
        el("span", { class: "label" }, `Verify ${byKind.verify || 0}`)),
      el("div", { class: "map-col" },
        el("div", { class: "map-col-head" },
          el("span", { class: "map-col-title" }, "검증"),
          el("span", { class: "map-col-count" }, String(tests.length))),
        el("ul", { class: "map-list" },
          testItems.length ? testItems : el("li", { class: "map-empty" }, "없음")))
    );
  }

  /* ---------------------------------------------------------------- 요구사항 표 */
  function renderRequirements() {
    const { unsatisfied, unverified, tbd } = statusSets();
    const requirements = nodesOfType("Requirement");
    const rows = requirements.map((req) => el("tr", {
      class: "clickable",
      onclick: () => goToNode(req.id),
    },
      el("td", null, el("span", { class: "badge req" }, "Req"), " ", req.n || req.id),
      el("td", null, unsatisfied.has(req.id) ? statusChip("누락", "miss") : statusChip("연결", "ok")),
      el("td", null, unverified.has(req.id) ? statusChip("누락", "miss") : statusChip("연결", "ok")),
      el("td", null, tbd.has(req.id) ? statusChip("TBD", "tbd") : statusChip("-", "none"))
    ));
    $("requirements-body").replaceChildren(
      ...(rows.length ? rows : [
        el("tr", null, el("td", { colspan: "4", class: "empty-row" }, "요구사항이 없습니다.")),
      ])
    );
  }

  /* ---------------------------------------------------------------- 아키텍처 */
  function renderArchitecture() {
    const blocks = nodesOfType("Block");
    const cards = blocks.map((block) => {
      const ports = portsOf(block);
      return el("div", { class: "arch-card", onclick: () => goToNode(block.id) },
        el("div", { class: "arch-head" },
          el("span", { class: "badge block" }, "Block"),
          el("strong", null, block.n || block.id)),
        ports.length
          ? el("div", { class: "arch-ports" },
            ports.map((port) => el("span", { class: "map-port" }, port.n || "Port")))
          : el("p", { class: "arch-empty" }, "Port 없음")
      );
    });
    $("architecture").replaceChildren(
      ...(cards.length ? cards : [el("p", { class: "arch-empty" }, "Block이 없습니다.")])
    );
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
    if (state.variant === "a" && type) {
      const workspace = $("sec-workspace");
      if (workspace) workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    }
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

  /* ---------------------------------------------------------------- 사이드바 */
  let navLockUntil = 0;

  function renderSidebar() {
    const nav = $("sidebar-nav");
    if (!nav) return;
    nav.replaceChildren(...NAV_ITEMS.map((item, index) => el("button", {
      type: "button",
      class: "sidebar-link" + (index === 0 ? " active" : ""),
      "data-scroll": item.id,
      onclick: () => scrollToSection(item.id),
    }, navIcon(item.icon), el("span", null, item.label))));
    const revision = $("sidebar-revision");
    if (revision) revision.textContent = "v" + (DATA.summary.revision || "-");
  }

  function setActiveNav(id) {
    document.querySelectorAll(".sidebar-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.scroll === id);
    });
  }

  function scrollToSection(id) {
    const target = $(id);
    if (!target) return;
    navLockUntil = Date.now() + 1200;
    setActiveNav(id);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    closeSidebar();
  }

  function openSidebar() {
    document.body.classList.add("sidebar-open");
    const toggle = $("sidebar-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    const backdrop = $("sidebar-backdrop");
    if (backdrop) backdrop.hidden = false;
  }

  function closeSidebar() {
    document.body.classList.remove("sidebar-open");
    const toggle = $("sidebar-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    const backdrop = $("sidebar-backdrop");
    if (backdrop) backdrop.hidden = true;
  }

  function setupSidebar() {
    const toggle = $("sidebar-toggle");
    const backdrop = $("sidebar-backdrop");
    if (toggle) {
      toggle.addEventListener("click", () => {
        if (document.body.classList.contains("sidebar-open")) closeSidebar();
        else openSidebar();
      });
    }
    if (backdrop) backdrop.addEventListener("click", closeSidebar);
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeSidebar();
    });
  }

  function setupScrollSpy() {
    if (!("IntersectionObserver" in window)) return;
    const sections = NAV_ITEMS.map((item) => $(item.id)).filter(Boolean);
    if (!sections.length) return;
    const observer = new IntersectionObserver((entries) => {
      if (state.variant !== "a" || Date.now() < navLockUntil) return;
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveNav(visible.target.id);
    }, { rootMargin: "-18% 0px -80% 0px", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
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
    if (variant !== "a") closeSidebar();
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
  renderPageHeader();
  renderWelcome();
  renderStatCards();
  renderCharts();
  renderAttention();
  renderModelMap();
  renderRequirements();
  renderArchitecture();
  renderTree();
  renderSidebar();
  setupSidebar();
  setupPageActions();
  setupScrollSpy();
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

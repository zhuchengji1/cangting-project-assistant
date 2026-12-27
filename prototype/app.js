(() => {
  "use strict";

  const DATA = window.APP_DATA;
  const { brand, categories, projects, sources, boundaries, reminders, briefPriority } = DATA;

  const categoryById = Object.fromEntries(categories.map((item) => [item.id, item]));
  const sourceById = Object.fromEntries(sources.map((item) => [item.id, item]));
  const projectById = Object.fromEntries(projects.map((item) => [item.id, item]));
  const reminderById = Object.fromEntries(reminders.map((item) => [item.id, item]));

  const STORAGE_KEY = "next-step-completed-v1";
  const state = {
    view: "home",
    projectId: projects[0]?.id || null,
    filter: "all",
    completedOpen: false,
    focusId: null,
    drawer: null
  };

  let completedIds = loadCompleted();

  const els = {
    sidebar: document.getElementById("sidebar"),
    main: document.getElementById("main"),
    drawer: document.getElementById("drawer-root")
  };

  const ICONS = {
    "arrow-left": '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-up": '<path d="m18 15-6-6-6 6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    "check-circle": '<circle cx="12" cy="12" r="9"/><path d="m8.3 12.3 2.4 2.4 4.9-5.1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    hourglass: '<path d="M6 3h12M6 21h12"/><path d="M7 3v4a5 5 0 0 0 10 0V3M7 21v-4a5 5 0 0 1 10 0v4"/>',
    route: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h4a4 4 0 0 1 4 4v4a4 4 0 0 0 4 4"/>',
    alert: '<path d="M12 3 2.8 19a1 1 0 0 0 .9 1.5h16.6a1 1 0 0 0 .9-1.5L12 3Z"/><path d="M12 9v4.5"/><path d="M12 17h.01"/>',
    "file-text": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
    audio: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    note: '<path d="M5 3h9l5 5v13H5Z"/><path d="M14 3v5h5"/><path d="M8 13h8M8 17h6"/>',
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
    brief: '<path d="M8 3h8"/><path d="M6 5h12v16H6Z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
    sparkles: '<path d="m12 3 1.7 5.1L19 10l-5.3 1.9L12 17l-1.7-5.1L5 10l5.3-1.9L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2a5 5 0 0 0 7.1 7.1l1.2-1.2"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
    "arrow-up-right": '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    "rotate-ccw": '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
  };

  function icon(name, className = "") {
    return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function loadCompleted() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return new Set(
        Array.isArray(value) ? value.filter((id) => reminderById[id]) : []
      );
    } catch (error) {
      return new Set();
    }
  }

  function saveCompleted() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(completedIds)));
    } catch (error) {
      // 演示环境可能禁用本地存储；本次会话内仍可操作。
    }
  }

  function isDone(reminder) {
    return completedIds.has(reminder.id);
  }

  function pendingAll() {
    return reminders.filter((item) => !isDone(item));
  }

  function pendingFor(projectId) {
    return reminders.filter((item) => item.projectId === projectId && !isDone(item));
  }

  function doneAll() {
    return reminders.filter((item) => isDone(item));
  }

  function doneFor(projectId) {
    return reminders.filter((item) => item.projectId === projectId && isDone(item));
  }

  function currentProject() {
    return projectById[state.projectId] || projects[0];
  }

  function countByCategory(items) {
    return Object.fromEntries(
      categories.map((category) => [
        category.id,
        items.filter((item) => item.category === category.id).length
      ])
    );
  }

  function sortedForDisplay(items) {
    return [...items].sort((a, b) => {
      const orderA = categories.findIndex((category) => category.id === a.category);
      const orderB = categories.findIndex((category) => category.id === b.category);
      if (orderA !== orderB) return orderA - orderB;
      return a.id.localeCompare(b.id, undefined, { numeric: true });
    });
  }

  function projectForReminder(reminder) {
    return projectById[reminder.projectId] || null;
  }

  function uniqueSourceIds(reminder) {
    return Array.from(new Set(reminder.evidence.map((item) => item.sourceId)));
  }

  function evidenceForReminder(reminder) {
    return reminder.evidence
      .filter((item) => sourceById[item.sourceId])
      .map((item) => ({ ...item, source: sourceById[item.sourceId] }));
  }

  function evidenceForSource(sourceId) {
    const seen = new Set();
    const items = [];

    reminders.forEach((reminder) => {
      reminder.evidence
        .filter((item) => item.sourceId === sourceId)
        .forEach((item) => {
          const key = `${item.sourceId}|${item.quote}`;
          if (!seen.has(key)) {
            seen.add(key);
            items.push({ ...item, source: sourceById[item.sourceId] });
          }
        });
    });

    boundaries.forEach((boundary) => {
      boundary.evidence
        .filter((item) => item.sourceId === sourceId)
        .forEach((item) => {
          const key = `${item.sourceId}|${item.quote}`;
          if (!seen.has(key)) {
            seen.add(key);
            items.push({ ...item, source: sourceById[item.sourceId] });
          }
        });
    });

    return items;
  }

  function sourceReferenceCount(sourceId) {
    return evidenceForSource(sourceId).length;
  }

  function renderSidebar() {
    const totalPending = pendingAll().length;
    const isHome = state.view === "home";

    const projectItems = projects
      .map((project) => {
        const pending = pendingFor(project.id).length;
        const active = state.view === "project" && state.projectId === project.id;
        return `
          <button
            type="button"
            class="project-card ${active ? "is-active" : ""}"
            data-action="open-project"
            data-project-id="${escapeHtml(project.id)}"
            aria-current="${active ? "page" : "false"}"
          >
            <span class="project-card-icon">${icon("layers")}</span>
            <span class="project-card-copy">
              <span class="project-card-name">${escapeHtml(project.name)}</span>
              <span class="project-card-meta">${escapeHtml(project.stage)} · ${escapeHtml(project.stageHint)}</span>
            </span>
            <span class="project-card-count" aria-label="${pending} 项未闭环">${pending}</span>
          </button>
        `;
      })
      .join("");

    els.sidebar.innerHTML = `
      <div class="sidebar-top">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">${icon("arrow-up-right")}</span>
          <span class="brand-copy">
            <span class="brand-name">${escapeHtml(brand.name)}</span>
            <span class="brand-sub">${escapeHtml(brand.product)}</span>
          </span>
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="工作台">
        <button
          type="button"
          class="nav-item ${isHome ? "is-active" : ""}"
          data-action="go-home"
          aria-current="${isHome ? "page" : "false"}"
        >
          <span class="nav-icon">${icon("sparkles")}</span>
          <span class="nav-label">提醒中心</span>
          <span class="nav-count">${totalPending}</span>
        </button>
      </nav>

      <section class="sidebar-section" aria-label="客户项目">
        <div class="sidebar-section-head">
          <span>客户项目</span>
          <span class="sidebar-section-count">${projects.length}</span>
        </div>
        <div class="project-list">${projectItems}</div>
      </section>

      <div class="sidebar-foot">
        <div class="user-chip">
          <span class="avatar">${escapeHtml(brand.user.initial)}</span>
          <span class="user-copy">
            <span class="user-name">${escapeHtml(brand.user.name)}</span>
            <span class="user-role">${escapeHtml(brand.user.role)}</span>
          </span>
        </div>
        <div class="internal-note">${icon("lock")}<span>仅用于销售内部准备</span></div>
      </div>
    `;
  }

  function renderFilterBar(pending) {
    const counts = countByCategory(pending);
    const filters = [
      { id: "all", label: "全部", count: pending.length },
      ...categories.map((category) => ({
        id: category.id,
        label: category.label,
        count: counts[category.id] || 0,
        category
      }))
    ];

    return `
      <div class="filter-bar" role="group" aria-label="按提醒类型筛选">
        ${filters
          .map(
            (filter) => `
              <button
                type="button"
                class="filter-chip ${state.filter === filter.id ? "is-active" : ""}"
                data-action="filter"
                data-filter="${escapeHtml(filter.id)}"
                aria-pressed="${state.filter === filter.id}"
                ${filter.id !== "all" ? `data-cat="${filter.id}"` : ""}
              >
                <span class="filter-label">${escapeHtml(filter.label)}</span>
                <span class="filter-count">${filter.count}</span>
              </button>
            `
          )
          .join("")}
      </div>
    `;
  }

  function renderEmptyState(message) {
    return `
      <div class="empty-panel">
        <span class="empty-icon">${icon("sparkles")}</span>
        <strong>这里暂时没有要处理的事项</strong>
        <p>${escapeHtml(message)}</p>
      </div>
    `;
  }

  function renderGroups(items, { context = "home" } = {}) {
    if (!items.length) {
      const filterLabel =
        state.filter === "all"
          ? null
          : categoryById[state.filter]?.label || "该分类";
      return renderEmptyState(
        context === "project"
          ? "这个项目的未闭环事项已处理完。"
          : filterLabel
            ? `「${filterLabel}」里暂无待处理。`
            : "当前没有未闭环事项。"
      );
    }

    return categories
      .map((category) => {
        const groupItems = items.filter((item) => item.category === category.id);
        if (!groupItems.length) return "";
        return `
          <section class="group" data-cat="${category.id}" aria-labelledby="group-${category.id}">
            <div class="group-head">
              <span class="group-icon">${icon(category.icon)}</span>
              <span class="group-copy">
                <span class="group-title-line">
                  <h2 class="group-title" id="group-${category.id}">${escapeHtml(category.label)}</h2>
                  <span class="group-count">${groupItems.length}</span>
                </span>
                <span class="group-hint">${escapeHtml(category.hint)}</span>
              </span>
            </div>
            <div class="reminder-list">
              ${groupItems
                .map((reminder) => renderReminderCard(reminder, { context }))
                .join("")}
            </div>
          </section>
        `;
      })
      .join("");
  }

  function renderSourceChips(reminder) {
    return uniqueSourceIds(reminder)
      .map((sourceId) => {
        const source = sourceById[sourceId];
        if (!source) return "";
        return `<span class="source-chip">${icon(source.icon, "source-chip-icon")}<span>${escapeHtml(source.type)}</span></span>`;
      })
      .join("");
  }

  function renderReminderCard(reminder, { context = "home" } = {}) {
    const category = categoryById[reminder.category];
    const project = projectForReminder(reminder);
    const sourceCount = uniqueSourceIds(reminder).length;
    const titleMarkup =
      context === "home"
        ? `<button type="button" class="reminder-title-button" data-action="open-project" data-project-id="${escapeHtml(reminder.projectId)}" data-reminder-id="${escapeHtml(reminder.id)}" title="查看项目">${escapeHtml(reminder.title)}</button>`
        : `<div class="reminder-title">${escapeHtml(reminder.title)}</div>`;

    return `
      <article class="reminder-card ${state.focusId === reminder.id ? "is-focused" : ""}" data-cat="${category.id}" data-reminder-card="${escapeHtml(reminder.id)}">
        <button
          type="button"
          class="check-button"
          data-action="toggle-reminder"
          data-reminder-id="${escapeHtml(reminder.id)}"
          aria-pressed="false"
          aria-label="标记为已处理：${escapeHtml(reminder.title)}"
        >${icon("check")}</button>

        <div class="reminder-body">
          ${titleMarkup}
          <div class="reminder-meta">
            ${
              context === "home" && project
                ? `<span class="meta-item meta-project">${icon("layers")}<span>${escapeHtml(project.name)}</span></span>`
                : ""
            }
            <span class="meta-item">等待 <strong>${escapeHtml(reminder.wait)}</strong></span>
            ${
              reminder.time !== "未给时间"
                ? `<span class="meta-item meta-time">${icon("clock")}<span>${escapeHtml(reminder.time)}</span></span>`
                : ""
            }
          </div>
          <div class="source-chips">${renderSourceChips(reminder)}</div>
          ${
            context === "project"
              ? `<div class="next-line"><span class="next-label">下一步</span><span>${escapeHtml(reminder.next)}</span></div>`
              : ""
          }
        </div>

        <div class="reminder-aside">
          <button
            type="button"
            class="source-button"
            data-action="reminder-evidence"
            data-reminder-id="${escapeHtml(reminder.id)}"
            title="查看 ${sourceCount} 条来源"
          >
            ${icon("link")}<span>来源</span>
          </button>
        </div>
      </article>
    `;
  }

  function renderCompletedSection(items, { context = "home" } = {}) {
    if (!items.length) return "";
    const title = state.completedOpen ? "收起已处理" : "查看已处理";

    return `
      <section class="completed-wrap" aria-label="已处理事项">
        <div class="completed-head">
          <button
            type="button"
            class="completed-toggle"
            data-action="toggle-completed"
            aria-expanded="${state.completedOpen}"
          >
            <span class="completed-toggle-label">${icon("check-circle")}<span>已处理</span></span>
            <span class="completed-count">${items.length}</span>
            ${icon(state.completedOpen ? "chevron-up" : "chevron-down")}
            <span class="visually-hidden">${title}</span>
          </button>
        </div>
        ${
          state.completedOpen
            ? `<div class="completed-list">${items
                .map((reminder) => renderCompletedItem(reminder, { context }))
                .join("")}</div>`
            : ""
        }
      </section>
    `;
  }

  function renderCompletedItem(reminder, { context = "home" } = {}) {
    const category = categoryById[reminder.category];
    const project = projectForReminder(reminder);
    const projectName = project ? project.name : "";
    const sourceCount = uniqueSourceIds(reminder).length;

    return `
      <article class="reminder-card completed-card" data-cat="${category.id}" data-reminder-card="${escapeHtml(reminder.id)}">
        <button
          type="button"
          class="check-button is-checked"
          data-action="toggle-reminder"
          data-reminder-id="${escapeHtml(reminder.id)}"
          aria-pressed="true"
          aria-label="恢复为待处理：${escapeHtml(reminder.title)}"
        >${icon("check")}</button>

        <div class="reminder-body">
          <div class="reminder-title">${escapeHtml(reminder.title)}</div>
          <div class="reminder-meta">
            <span class="meta-item">${escapeHtml(category.label)}</span>
            ${
              context === "home" && project
                ? `<span class="meta-item meta-project">${icon("layers")}<span>${escapeHtml(projectName)}</span></span>`
                : ""
            }
          </div>
        </div>

        <div class="reminder-aside">
          <button
            type="button"
            class="source-button"
            data-action="reminder-evidence"
            data-reminder-id="${escapeHtml(reminder.id)}"
            title="查看 ${sourceCount} 条来源"
          >
            ${icon("link")}<span>来源</span>
          </button>
        </div>
      </article>
    `;
  }

  function renderHome() {
    const pending = pendingAll();
    const counts = countByCategory(pending);
    const filteredPending =
      state.filter === "all"
        ? pending
        : pending.filter((reminder) => reminder.category === state.filter);
    const filteredDone =
      state.filter === "all"
        ? doneAll()
        : doneAll().filter((reminder) => reminder.category === state.filter);
    const sourceTotal = projects.reduce(
      (total, project) => total + project.sources.length,
      0
    );

    return `
      <div class="content">
        <header class="page-head">
          <div class="page-head-copy">
            <div class="eyebrow">所有客户项目</div>
            <h1 class="page-title">提醒中心</h1>
            <p class="page-lede">项目卡、录音转写、销售随记和微信聊天里，还有哪些事没有闭环？</p>
          </div>
          <div class="head-metric" aria-label="未闭环总计">
            <span class="metric-label">未闭环事项</span>
            <strong class="metric-number">${pending.length}</strong>
            <span class="metric-sub">${projects.length} 个客户项目 · ${sourceTotal} 份来源</span>
          </div>
        </header>

        ${renderFilterBar(pending)}
        ${renderGroups(filteredPending, { context: "home" })}
        ${renderCompletedSection(filteredDone, { context: "home" })}

        <footer class="page-foot">
          <span class="page-foot-icon">${icon("sparkles")}</span>
          <span>AI 归纳自 ${sourceTotal} 份来源 · 每条判断都可以回到原文</span>
        </footer>
      </div>
    `;
  }

  function renderBoundaryCard(boundary) {
    return `
      <article class="boundary-card">
        <div class="boundary-top">
          <span class="boundary-label">${escapeHtml(boundary.label)}</span>
          <button
            type="button"
            class="quiet-link"
            data-action="boundary-evidence"
            data-boundary-id="${escapeHtml(boundary.id)}"
          >
            ${icon("link")}<span>依据</span>
          </button>
        </div>
        <h3 class="boundary-title">${escapeHtml(boundary.title)}</h3>
        <p class="boundary-text">${escapeHtml(boundary.text)}</p>
      </article>
    `;
  }

  function renderSourceCard(source) {
    const count = sourceReferenceCount(source.id);
    return `
      <button
        type="button"
        class="source-card"
        data-action="source-evidence"
        data-source-id="${escapeHtml(source.id)}"
        aria-label="查看${escapeHtml(source.type)}来源：${escapeHtml(source.name)}"
      >
        <span class="source-card-icon">${icon(source.icon)}</span>
        <span class="source-card-copy">
          <span class="source-card-type">${escapeHtml(source.type)}</span>
          <span class="source-card-name">${escapeHtml(source.name)}</span>
          <span class="source-card-meta">${escapeHtml(source.meta)}</span>
        </span>
        <span class="source-card-count">${count}<small>处引用</small></span>
      </button>
    `;
  }

  function renderProject() {
    const project = currentProject();
    if (!project) return renderHome();

    const pending = pendingFor(project.id);
    const done = doneFor(project.id);
    const boundaryCards = boundaries.map(renderBoundaryCard).join("");
    const projectSources = project.sources
      .map((sourceId) => sourceById[sourceId])
      .filter(Boolean)
      .map(renderSourceCard)
      .join("");

    return `
      <div class="content content--project">
        <button type="button" class="back-link" data-action="go-home">
          ${icon("arrow-left")}<span>提醒中心</span>
        </button>

        <header class="project-head">
          <div class="project-head-main">
            <div class="eyebrow">客户项目</div>
            <h1 class="project-title">${escapeHtml(project.name)}</h1>
            <div class="project-tags">
              <span class="project-code">${escapeHtml(project.code)}</span>
              <span class="project-tag">${escapeHtml(project.stage)}</span>
              <span class="project-tag project-tag-muted">${escapeHtml(project.stageHint)}</span>
            </div>
          </div>
          <div class="project-head-side">
            <span class="project-head-stat">${pending.length}<small>个未闭环</small></span>
          </div>
        </header>

        <div class="project-summary-row">
          <p class="project-lede">${escapeHtml(project.summary)}</p>
          <span class="ai-tag">${icon("sparkles")} AI 归纳</span>
        </div>

        <div class="project-meta-grid">
          <div class="meta-block">
            <span class="meta-label">业主</span>
            <strong class="meta-value">${escapeHtml(project.owner)}</strong>
            <span class="meta-sub">${escapeHtml(project.ownerContact)}</span>
          </div>
          <div class="meta-block">
            <span class="meta-label">代理</span>
            <strong class="meta-value">${escapeHtml(project.agent)}</strong>
            <span class="meta-sub">${escapeHtml(project.agentContact)}</span>
          </div>
          <div class="meta-block">
            <span class="meta-label">最近互动</span>
            <strong class="meta-value">${escapeHtml(project.visitedAt)}</strong>
            <span class="meta-sub">现场拜访</span>
          </div>
          <div class="meta-block">
            <span class="meta-label">下一节点</span>
            <strong class="meta-value">${escapeHtml(project.nextMilestone)}</strong>
            <span class="meta-sub">${escapeHtml(project.nextContact)}</span>
          </div>
        </div>

        <button type="button" class="brief-banner" data-action="open-brief">
          <span class="brief-banner-icon">${icon("brief")}</span>
          <span class="brief-banner-copy">
            <span class="brief-banner-title">下次联系准备单</span>
            <span class="brief-banner-sub">一页看清：对方在等什么、我已承诺什么、还有什么不能承诺。</span>
          </span>
          <span class="brief-banner-arrow">${icon("arrow-right")}</span>
        </button>

        <div class="project-layout">
          <div class="project-main">
            <div class="section-head">
              <div>
                <span class="section-kicker">需要你处理</span>
                <h2 class="section-title">未闭环事项</h2>
              </div>
              <span class="section-count">${pending.length} 项</span>
            </div>
            ${renderGroups(pending, { context: "project" })}
            ${renderCompletedSection(done, { context: "project" })}
          </div>

          <aside class="project-aside">
            <section class="aside-block">
              <div class="section-head section-head--compact">
                <div>
                  <span class="section-kicker">已经确认</span>
                  <h2 class="section-title">关键边界</h2>
                </div>
              </div>
              <div class="boundary-list">${boundaryCards}</div>
            </section>

            <section class="aside-block">
              <div class="section-head section-head--compact">
                <div>
                  <span class="section-kicker">项目上下文</span>
                  <h2 class="section-title">来源材料</h2>
                </div>
                <span class="section-count">${project.sources.length} 份</span>
              </div>
              <div class="source-list">${projectSources}</div>
            </section>
          </aside>
        </div>
      </div>
    `;
  }

  function renderMain() {
    const focusId = state.focusId;
    els.main.innerHTML = state.view === "home" ? renderHome() : renderProject();
    document.title =
      state.view === "home"
        ? "提醒中心 · 下一步"
        : `${currentProject()?.name || "项目"} · 下一步`;

    if (focusId) {
      state.focusId = null;
      requestAnimationFrame(() => {
        const card = els.main.querySelector(`[data-reminder-card="${focusId}"]`);
        if (!card) return;
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => card.classList.remove("is-focused"), 4200);
      });
    }
  }

  function renderAll({ preserveScroll = false, resetScroll = false } = {}) {
    const previousScroll = els.main.scrollTop;
    renderSidebar();
    renderMain();
    if (preserveScroll) {
      els.main.scrollTop = previousScroll;
    } else if (resetScroll) {
      els.main.scrollTop = 0;
    }
  }

  function renderEvidenceItems(items) {
    if (!items.length) {
      return `<p class="drawer-empty">这份来源暂时没有可展示的摘录。</p>`;
    }
    return `
      <div class="evidence-list">
        ${items
          .map(
            (item) => `
              <article class="evidence-card">
                <div class="evidence-top">
                  <span class="evidence-source">
                    ${icon(item.source.icon)}
                    <span>${escapeHtml(item.source.type)}</span>
                  </span>
                  <span class="evidence-meta">${escapeHtml(item.meta)}</span>
                </div>
                <blockquote class="evidence-quote">${escapeHtml(item.quote)}</blockquote>
              </article>
            `
          )
          .join("")}
      </div>
    `;
  }

  function renderEvidenceDrawer(drawer) {
    return `
      <button
        type="button"
        class="drawer-backdrop"
        data-action="close-drawer"
        aria-label="关闭来源抽屉"
      ></button>
      <aside
        class="drawer drawer--evidence"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">${escapeHtml(drawer.kicker)}</div>
            <h2 class="drawer-title" id="drawer-title">${escapeHtml(drawer.title)}</h2>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <div class="drawer-body">
          <div class="drawer-context">
            <strong>${escapeHtml(drawer.context)}</strong>
            ${drawer.meta ? `<span>${escapeHtml(drawer.meta)}</span>` : ""}
          </div>
          ${renderEvidenceItems(drawer.items)}
        </div>
        <footer class="drawer-foot">
          ${icon("link")}
          <span>原文摘录，未改写；建议对照原始材料</span>
        </footer>
      </aside>
    `;
  }

  function renderBriefList(items) {
    if (!items.length) {
      return `<p class="brief-empty">暂无</p>`;
    }
    return `
      <ul class="brief-list">
        ${items
          .map(
            (item) => `
              <li class="brief-list-item">
                <span class="brief-bullet" aria-hidden="true"></span>
                <span>${escapeHtml(item.title)}</span>
              </li>
            `
          )
          .join("")}
      </ul>
    `;
  }

  function renderBriefDrawer(drawer) {
    const project = projectById[drawer.projectId] || currentProject();
    if (!project) return "";
    const pending = pendingFor(project.id);
    const byCategory = (categoryId) =>
      pending.filter((item) => item.category === categoryId);
    const waiting = byCategory("waiting");
    const promise = byCategory("promise");
    const internal = byCategory("internal");
    const confirm = byCategory("confirm");
    const pendingIds = new Set(pending.map((item) => item.id));
    let priority = briefPriority
      .map((id) => reminderById[id])
      .filter((item) => item && pendingIds.has(item.id));

    if (!priority.length) {
      priority = pending.slice(0, 5);
    } else if (priority.length < 3) {
      pending.forEach((item) => {
        if (priority.length < 5 && !priority.some((existing) => existing.id === item.id)) {
          priority.push(item);
        }
      });
    }

    const priorityHtml = priority.length
      ? `<ol class="brief-steps">${priority
          .map(
            (item, index) => `
              <li class="brief-step">
                <span class="brief-step-number">${index + 1}</span>
                <span class="brief-step-copy">
                  <strong>${escapeHtml(item.next)}</strong>
                  <span>${escapeHtml(item.title)}</span>
                </span>
              </li>
            `
          )
          .join("")}</ol>`
      : `<p class="brief-empty">当前没有待处理的下一步。</p>`;

    const boundaryHtml = boundaries
      .slice(0, 3)
      .map(
        (boundary) => `
          <li class="brief-redline">
            <span class="brief-redline-label">${escapeHtml(boundary.title)}</span>
            <span class="brief-redline-text">${escapeHtml(boundary.text)}</span>
          </li>
        `
      )
      .join("");

    const sourceButtons = project.sources
      .map((sourceId) => sourceById[sourceId])
      .filter(Boolean)
      .map(
        (source) => `
          <button
            type="button"
            class="brief-source-link"
            data-action="source-evidence"
            data-source-id="${escapeHtml(source.id)}"
          >
            ${icon(source.icon)}
            <span>${escapeHtml(source.type)}</span>
          </button>
        `
      )
      .join("");

    return `
      <button
        type="button"
        class="drawer-backdrop"
        data-action="close-drawer"
        aria-label="关闭准备单"
      ></button>
      <aside
        class="drawer drawer--brief"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">内部使用 · AI 归纳</div>
            <h2 class="drawer-title" id="drawer-title">下次联系准备单</h2>
            <div class="brief-project-line">
              <span>${escapeHtml(project.name)}</span>
              <span class="brief-project-code">${escapeHtml(project.code)}</span>
            </div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>

        <div class="drawer-body brief-body">
          <section class="brief-section">
            <h3 class="brief-section-title">当前状态</h3>
            <p class="brief-summary">${escapeHtml(project.summary)}</p>
          </section>

          <section class="brief-section" data-cat="waiting">
            <h3 class="brief-section-title">对方在等</h3>
            ${renderBriefList(waiting)}
          </section>

          <section class="brief-section" data-cat="promise">
            <h3 class="brief-section-title">我已承诺</h3>
            ${renderBriefList(promise)}
          </section>

          <section class="brief-section" data-cat="internal">
            <h3 class="brief-section-title">还需内部确认</h3>
            ${renderBriefList(internal)}
          </section>

          <section class="brief-section" data-cat="confirm">
            <h3 class="brief-section-title">目前不能承诺 / 待确认</h3>
            ${renderBriefList(confirm)}
            ${boundaryHtml ? `<ul class="brief-redlines">${boundaryHtml}</ul>` : ""}
          </section>

          <section class="brief-section">
            <h3 class="brief-section-title">建议下一步</h3>
            ${priorityHtml}
          </section>

          <div class="brief-sources">
            <div class="brief-sources-label">
              ${icon("sparkles")}
              <span>依据 ${project.sources.length} 份来源整理</span>
            </div>
            <div class="brief-source-links">${sourceButtons}</div>
          </div>
        </div>

        <footer class="drawer-foot">
          ${icon("lock")}
          <span>内部使用，不自动发送；AI 归纳请以原文为准</span>
        </footer>
      </aside>
    `;
  }

  function renderDrawer() {
    if (!state.drawer) {
      els.drawer.innerHTML = "";
      return;
    }
    els.drawer.innerHTML =
      state.drawer.kind === "brief"
        ? renderBriefDrawer(state.drawer)
        : renderEvidenceDrawer(state.drawer);
  }

  function openReminderEvidence(reminderId) {
    const reminder = reminderById[reminderId];
    if (!reminder) return;
    state.drawer = {
      kind: "evidence",
      kicker: "来源核对",
      title: "这条提醒来自哪里",
      context: reminder.title,
      meta: `等待 ${reminder.wait} · ${reminder.time}`,
      items: evidenceForReminder(reminder)
    };
    renderDrawer();
  }

  function openSourceEvidence(sourceId) {
    const source = sourceById[sourceId];
    if (!source) return;
    state.drawer = {
      kind: "evidence",
      kicker: "来源材料",
      title: source.type,
      context: source.name,
      meta: source.meta,
      items: evidenceForSource(sourceId)
    };
    renderDrawer();
  }

  function openBoundaryEvidence(boundaryId) {
    const boundary = boundaries.find((item) => item.id === boundaryId);
    if (!boundary) return;
    state.drawer = {
      kind: "evidence",
      kicker: "关键边界",
      title: "边界依据",
      context: boundary.title,
      meta: boundary.label,
      items: boundary.evidence
        .filter((item) => sourceById[item.sourceId])
        .map((item) => ({ ...item, source: sourceById[item.sourceId] }))
    };
    renderDrawer();
  }

  function openBrief() {
    if (!state.projectId) return;
    state.drawer = { kind: "brief", projectId: state.projectId };
    renderDrawer();
  }

  function closeDrawer() {
    state.drawer = null;
    renderDrawer();
  }

  function toggleReminder(reminderId) {
    if (!reminderById[reminderId]) return;
    if (completedIds.has(reminderId)) {
      completedIds.delete(reminderId);
    } else {
      completedIds.add(reminderId);
    }
    saveCompleted();
    renderAll({ preserveScroll: true });
  }

  function openProject(projectId, focusId = null) {
    const project = projectById[projectId] || projects[0];
    if (!project) return;
    state.view = "project";
    state.projectId = project.id;
    state.focusId = focusId;
    state.drawer = null;
    renderDrawer();
    renderAll({ resetScroll: true });
  }

  function handleAction(target) {
    const action = target.dataset.action;
    switch (action) {
      case "go-home":
        state.view = "home";
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      case "open-project": {
        const projectId =
          target.dataset.projectId ||
          (target.dataset.reminderId
            ? reminderById[target.dataset.reminderId]?.projectId
            : null) ||
          state.projectId;
        openProject(projectId, target.dataset.reminderId || null);
        break;
      }
      case "filter":
        state.filter = target.dataset.filter || "all";
        renderAll({ preserveScroll: true });
        break;
      case "toggle-reminder":
        toggleReminder(target.dataset.reminderId);
        break;
      case "toggle-completed":
        state.completedOpen = !state.completedOpen;
        renderAll({ preserveScroll: true });
        break;
      case "reminder-evidence":
        openReminderEvidence(target.dataset.reminderId);
        break;
      case "source-evidence":
        openSourceEvidence(target.dataset.sourceId);
        break;
      case "boundary-evidence":
        openBoundaryEvidence(target.dataset.boundaryId);
        break;
      case "open-brief":
        openBrief();
        break;
      case "close-drawer":
        closeDrawer();
        break;
      default:
        break;
    }
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action]");
      if (!target) return;
      handleAction(target);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.drawer) {
        closeDrawer();
      }
    });
  }

  function init() {
    if (!DATA || !els.sidebar || !els.main || !els.drawer) return;
    bindEvents();
    renderSidebar();
    renderMain();
    renderDrawer();
  }

  init();
})();

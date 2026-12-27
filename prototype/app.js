(() => {
  "use strict";

  const DATA = window.APP_DATA;
  const { brand, categories, boundaries, briefPriority } = DATA;
  const fileJobs = DATA.fileJobs || {};
  const productCards = DATA.products || [];
  const projectProductContexts = DATA.projectProducts || {};

  const STORAGE_KEY = "next-step-completed-v1";
  const CUSTOM_KEY = "next-step-custom-v1";

  const categoryById = Object.fromEntries(categories.map((item) => [item.id, item]));
  const SOURCE_TYPE_META = {
    "项目卡": { icon: "file-text", hint: "手动补充的项目信息" },
    "录音转写": { icon: "audio", hint: "手动补充的现场转写" },
    "销售随记": { icon: "note", hint: "手动补充的销售随记" },
    "微信聊天": { icon: "chat", hint: "手动补充的聊天消息" },
    "文档": { icon: "file-text", hint: "导入的文档或表格" },
    "产品说明": { icon: "file-text", hint: "内部产品资料" },
    "手动记录": { icon: "note", hint: "林可手动补充的来源" }
  };

  const INGEST_CHANNELS = [
    { type: "项目卡", title: "项目卡", hint: "销售系统 / 表格", icon: "file-text" },
    { type: "录音转写", title: "录音转写", hint: "录音 / 会议转写", icon: "audio" },
    { type: "销售随记", title: "销售随记", hint: "便签 / 文本", icon: "note" },
    { type: "微信聊天", title: "微信聊天", hint: "微信 / 企微", icon: "chat" },
    { type: "文档", title: "文档 / 表格", hint: "PDF / Word / Excel", icon: "file-text" }
  ];

  const AUTO_SYNC_CONNECTORS = [
    { name: "销售系统", mode: "API", status: "待接", icon: "layers" },
    { name: "录音 / 会议", mode: "接口", status: "待接", icon: "audio" },
    { name: "飞书 / 企微", mode: "授权", status: "待接", icon: "chat" },
    { name: "邮箱 / 网盘", mode: "附件", status: "待接", icon: "file-text" }
  ];

  const TEXT_FILE_EXTENSIONS = ["txt", "md", "csv", "json", "html"];

  const ASSIST_KEY = "next-step-assist-v1";
  const UI_KEY = "next-step-ui-v1";

  const ASSIST_DRAFTS = {
    R1: {
      outputLabel: "一页样例",
      summary: "已准备一页样例模板和跟进说明；模板暂用占位素材。",
      sample: true,
      draft:
        "贺工，先发望桐桥一页样例草稿（占位素材，已标「样例」，非实拍）。7／8 号墩和侧别请再确认。周一 5 点前发终版，麻烦转袁工。",
      missing: ["替换占位素材", "确认 7／8 号墩、侧别、日期", "按小表最终字段调整"]
    },
    R2: {
      outputLabel: "机器报价",
      summary: "已准备标准包与选配分开的报价说明；价格待补，不能默认包含声呐等选配。",
      draft:
        "贺工，机器价格单独发你，抬头沅砺，不进袁工版。\n标准包：主机、控制端、照明、可见光相机\n标准能力：录像、拍照、回看\n选配：图像声呐、特定相机、定位附件、定制工具（按项目，不默认包含）\n机器价：【待确认】\n标准包 / 选配价格：【待确认】",
      missing: ["机器价", "标准包与选配价格", "抬头信息"]
    },
    R3: {
      outputLabel: "7 号表补列",
      summary: "已准备补列后的发送说明；AI 已补回最右列并导出 PDF（模拟），请核对。",
      draft:
        "贺工，望桐 7 号墩表补回最右列，PDF 发你；如仍缺列我再调。",
      missing: ["确认 AI 补回的最右列", "核对 7／8 号墩、侧别", "发送前检查附件"]
    },
    R4: {
      outputLabel: "单桥报价",
      summary: "已把两座、单座和差旅口径整理成一条询问。",
      draft:
        "闫姐，6.8 万是望桐、南渡两座的口头估算，差旅未算。现在只谈望桐，单桥怎么算？差旅是否单计？",
      missing: ["单桥价", "差旅口径", "同步贺旭"]
    },
    R5: {
      outputLabel: "确认 7／8 号墩",
      summary: "已整理成向贺旭、袁工核对 7 号、8 号墩位置的说明。",
      draft:
        "贺工、袁工，许工表里填的「7号」具体指哪页、哪个墩？17 是页码，不是 17 号墩。确认后我再做一页样例。",
      missing: ["许工小表字段", "7／8 号墩对应"]
    },
    R6: {
      outputLabel: "确认版本",
      summary: "已准备向贺旭确认当前有效版本和 17 页含义的消息。",
      draft:
        "贺工，「最终确认版二」是当前有效版本吗？17 是页码。我按这版核对样例。",
      missing: ["当前版本", "最终确认版二"]
    },
    R7: {
      outputLabel: "确认南渡",
      summary: "已准备向袁工确认望桐、南渡范围的消息。",
      draft:
        "袁工，项目卡写了望桐、南渡两座，现场只确认望桐。南渡是否进本期？只报望桐的话，我就按单桥准备。",
      missing: ["南渡是否进本期", "报价口径"]
    },
    R8: {
      outputLabel: "确认公司名",
      summary: "已准备向贺旭确认「公司名先别放」具体范围的消息。",
      draft:
        "贺工，「公司名先别放」具体指哪家、哪些内容？发袁工版前我按你的口径去掉。",
      missing: ["公司名", "出现位置"]
    },
    R9: {
      outputLabel: "确认配件",
      summary: "配件名称待确认；先问清是标准包内还是按项目选配。",
      draft:
        "贺工，上次提的配件具体是什么？是标准包内的，还是图像声呐、特定相机、定位附件这类选配？会影响配置和报价。",
      missing: ["配件名称", "标准包 / 选配归属", "是否影响报价"]
    },
    R10: {
      outputLabel: "照片跳视频",
      summary: "产品说明只明确录像、拍照、回看；照片跳视频秒数需按接口清单和研发确认。",
      draft:
        "袁工，照片跳视频秒数的需求我记下了。标准说明里是录像、拍照、回看；这个功能我先按接口清单找研发确认，再回复，暂不作承诺。",
      missing: ["是否支持照片跳视频", "接口清单配置", "研发确认"]
    },
    R11: {
      outputLabel: "画质说明",
      summary: "已按标准包与选配整理画质说明；像素和画质参数仍需按实际配置确认。",
      draft:
        "袁工，汐眼 S2 标准包是主机、控制端、照明和可见光相机，支持录像、拍照、回看；图像声呐、特定相机和定位附件按项目选配。像素和画质参数我按实际配置再和研发确认后发你。",
      missing: ["实际相机配置", "分辨率 / 画质参数", "样片或演示"]
    }
  };

  let customData = loadCustomData();
  let assistData = loadAssistData();
  let projects = [];
  let sources = [];
  let reminders = [];
  let projectById = {};
  let sourceById = {};
  let reminderById = {};
  let completedIds = new Set();

  const state = {
    view: "home",
    projectId: null,
    workflowId: null,
    taskId: null,
    filter: "all",
    completedOpen: false,
    focusId: null,
    drawer: null,
    chatThreads: {},
    collapsedHomeProjects: new Set(),
    collapsedAssistantProjects: new Set(),
    pinnedProjects: new Set(),
    pinnedConversations: new Set()
  };

  const els = {
    sidebar: document.getElementById("sidebar"),
    desktopTopbar: document.getElementById("desktop-topbar"),
    main: document.getElementById("main"),
    drawer: document.getElementById("drawer-root"),
    mobileTopbar: document.getElementById("mobile-topbar"),
    mobileTabs: document.getElementById("mobile-tabbar"),
    toast: document.getElementById("toast-root")
  };

  const ICONS = {
    "arrow-left": '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-up": '<path d="m18 15-6-6-6 6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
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
    pin: '<path d="M9 3h6"/><path d="m8 3 1 6-3 3v2h12v-2l-3-3 1-6"/><path d="M12 14v7"/>',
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

  function emptyCustomData() {
    return { projects: [], sources: [], reminders: [], links: [] };
  }

  function loadCustomData() {
    try {
      const value = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "null");
      if (!value || typeof value !== "object") return emptyCustomData();
      return {
        projects: Array.isArray(value.projects) ? value.projects : [],
        sources: Array.isArray(value.sources) ? value.sources : [],
        reminders: Array.isArray(value.reminders) ? value.reminders : [],
        links: Array.isArray(value.links) ? value.links : []
      };
    } catch (error) {
      return emptyCustomData();
    }
  }

  function saveCustomData() {
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(customData));
    } catch (error) {
      // 演示环境可能禁用本地存储；本次会话内仍可操作。
    }
  }

  function loadAssistData() {
    try {
      const value = JSON.parse(localStorage.getItem(ASSIST_KEY) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (error) {
      return {};
    }
  }

  function saveAssistData() {
    try {
      localStorage.setItem(ASSIST_KEY, JSON.stringify(assistData));
    } catch (error) {
      // 演示环境可能禁用本地存储；本次会话内仍可操作。
    }
  }

  function assistContentFor(reminder) {
    if (ASSIST_DRAFTS[reminder.id]) return ASSIST_DRAFTS[reminder.id];
    return {
      outputLabel: "跟进草稿",
      summary: "根据这条提醒准备了一条沟通草稿。",
      draft: `${
        reminder.wait && !reminder.wait.includes("内部")
          ? `${reminder.wait}，你好。`
          : "你好，"
      }关于「${reminder.title}」，我这边想同步一下：${reminder.next}。如需要确认的地方，请告诉我。`,
      missing: []
    };
  }

  function isAssistReviewed(reminderId) {
    return Boolean(assistData[reminderId]?.reviewed);
  }

  function rebuildData() {
    sources = [...DATA.sources, ...customData.sources];
    reminders = [...DATA.reminders, ...customData.reminders];

    projects = [...DATA.projects, ...customData.projects].map((project) => {
      const linkedSourceIds = customData.links
        .filter((link) => link.projectId === project.id)
        .map((link) => link.sourceId);
      return {
        ...project,
        sources: Array.from(new Set([...(project.sources || []), ...linkedSourceIds]))
      };
    });

    sourceById = Object.fromEntries(sources.map((item) => [item.id, item]));
    projectById = Object.fromEntries(projects.map((item) => [item.id, item]));
    reminderById = Object.fromEntries(reminders.map((item) => [item.id, item]));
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

  function loadUiState() {
    try {
      const value = JSON.parse(localStorage.getItem(UI_KEY) || "{}");
      state.collapsedHomeProjects = new Set(
        (Array.isArray(value.collapsedHomeProjects) ? value.collapsedHomeProjects : []).filter(
          (id) => projectById[id]
        )
      );
      state.collapsedAssistantProjects = new Set(
        (Array.isArray(value.collapsedAssistantProjects) ? value.collapsedAssistantProjects : []).filter(
          (id) => projectById[id]
        )
      );
      state.pinnedProjects = new Set(
        (Array.isArray(value.pinnedProjects) ? value.pinnedProjects : []).filter(
          (id) => projectById[id]
        )
      );
      state.pinnedConversations = new Set(
        Array.isArray(value.pinnedConversations) ? value.pinnedConversations : []
      );
    } catch (error) {
      // 演示环境可能禁用本地存储；本次会话内仍可操作。
    }
  }

  function saveUiState() {
    try {
      localStorage.setItem(
        UI_KEY,
        JSON.stringify({
          collapsedHomeProjects: Array.from(state.collapsedHomeProjects),
          collapsedAssistantProjects: Array.from(state.collapsedAssistantProjects),
          pinnedProjects: Array.from(state.pinnedProjects),
          pinnedConversations: Array.from(state.pinnedConversations)
        })
      );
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

    const source = sourceById[sourceId];
    if (source?.rawText) {
      const key = `${sourceId}|${source.rawText}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push({
          sourceId,
          meta: source.meta,
          quote: source.rawText,
          source
        });
      }
    }

    return items;
  }

  function sourceReferenceCount(sourceId) {
    return evidenceForSource(sourceId).length;
  }

  function renderDesktopTopbar() {
    if (!els.desktopTopbar) return;
    const activeWorkflows = activeWorkflowCount();
    const isHome = state.view === "home" || state.view === "workflow" || state.view === "task";
    const isAssistant = state.view === "assistant" || state.view === "conversation";
    const isProjects = state.view === "projects" || state.view === "project";
    const isIngest = state.view === "ingest";

    const navItem = (action, iconName, label, active, count = null, extra = "") => `
      <button
        type="button"
        class="desktop-nav-item ${active ? "is-active" : ""} ${extra}"
        data-action="${action}"
        aria-current="${active ? "page" : "false"}"
      >
        ${icon(iconName)}
        <span>${label}</span>
        ${count === null ? "" : `<span class="desktop-nav-count">${count}</span>`}
      </button>
    `;

    els.desktopTopbar.innerHTML = `
      <div class="desktop-topbar-inner">
        <button type="button" class="desktop-brand" data-action="go-home" aria-label="沧汀项目助手首页">
          <span class="brand-mark" aria-hidden="true">沧</span>
          <span class="brand-copy">
            <span class="brand-name">${escapeHtml(brand.name)}</span>
            <span class="brand-sub">${escapeHtml(brand.product)}</span>
          </span>
        </button>
        <nav class="desktop-nav" aria-label="主导航">
          ${navItem("go-home", "route", "流程", isHome, activeWorkflows)}
          ${navItem("go-assistant", "sparkles", "助手", isAssistant)}
          ${navItem("go-projects", "layers", "项目", isProjects, projects.length)}
          ${navItem("go-ingest", "link", "接入", isIngest)}
        </nav>
        <span class="desktop-topbar-spacer"></span>
        <button
          type="button"
          class="desktop-product-link"
          data-action="open-product"
          title="汐眼 S2 产品资料"
        >
          ${icon("file-text")}<span>产品</span>
        </button>
        <span class="desktop-user">
          <span class="avatar">${escapeHtml(brand.user.initial)}</span>
          <span>${escapeHtml(brand.user.name)}</span>
        </span>
      </div>
    `;
  }

  function renderSidebar() {
    const activeWorkflows = activeWorkflowCount();
    const isHome = state.view === "home" || state.view === "workflow" || state.view === "task";
    const isAssistant = state.view === "assistant" || state.view === "conversation";
    const isIngest = state.view === "ingest";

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
              <span class="project-card-meta">${escapeHtml(project.stage)}</span>
            </span>
            <span class="project-card-count" aria-label="${pending} 项待处理">${pending}</span>
          </button>
        `;
      })
      .join("");

    els.sidebar.innerHTML = `
      <div class="sidebar-top">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">沧</span>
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
          <span class="nav-icon">${icon("route")}</span>
          <span class="nav-label">流程</span>
          <span class="nav-count">${activeWorkflows}</span>
        </button>
        <button
          type="button"
          class="nav-item ${isAssistant ? "is-active" : ""}"
          data-action="go-assistant"
          aria-current="${isAssistant ? "page" : "false"}"
        >
          <span class="nav-icon">${icon("sparkles")}</span>
          <span class="nav-label">助手</span>
        </button>
        <button
          type="button"
          class="nav-item ${isIngest ? "is-active" : ""}"
          data-action="go-ingest"
          aria-current="${isIngest ? "page" : "false"}"
        >
          <span class="nav-icon">${icon("link")}</span>
          <span class="nav-label">接入</span>
        </button>
      </nav>

      <section class="sidebar-section" aria-label="你所负责的项目">
        <div class="sidebar-section-head">
          <span>你所负责的项目</span>
          <span class="sidebar-section-count">${projects.length}</span>
        </div>
        <div class="project-list">${projectItems}</div>
        <button type="button" class="side-add" data-action="new-project">
          ${icon("plus")}<span>新建</span>
        </button>
      </section>

      <div class="sidebar-foot">
        <div class="user-chip">
          <span class="avatar">${escapeHtml(brand.user.initial)}</span>
          <span class="user-copy">
            <span class="user-name">${escapeHtml(brand.user.name)}</span>
            <span class="user-role">${escapeHtml(brand.user.role)}</span>
          </span>
        </div>
        <div class="internal-note">${icon("lock")}<span>内部使用</span></div>
      </div>
    `;
  }

  function renderMobileChrome() {
    if (!els.mobileTopbar || !els.mobileTabs) return;
    const activeWorkflows = activeWorkflowCount();
    const isHome = state.view === "home" || state.view === "workflow" || state.view === "task";
    const isAssistant = state.view === "assistant" || state.view === "conversation";
    const isProjects = state.view === "projects" || state.view === "project";
    const isIngest = state.view === "ingest";

    els.mobileTopbar.innerHTML = `
      <span class="brand-mark brand-mark--mobile" aria-hidden="true">沧</span>
      <span class="mobile-brand">
        <span class="brand-name">${escapeHtml(brand.name)}</span>
      </span>
      <button
        type="button"
        class="mobile-product-button"
        data-action="open-product"
        aria-label="汐眼 S2 产品资料"
      >
        ${icon("file-text")}
      </button>
      <span class="avatar avatar--mobile">${escapeHtml(brand.user.initial)}</span>
    `;

    els.mobileTabs.innerHTML = `
      <button
        type="button"
        class="tab-item ${isHome ? "is-active" : ""}"
        data-action="go-home"
        aria-current="${isHome ? "page" : "false"}"
      >
        ${icon("route")}
        <span>流程</span>
        <span class="tab-badge">${activeWorkflows}</span>
      </button>
      <button
        type="button"
        class="tab-item ${isAssistant ? "is-active" : ""}"
        data-action="go-assistant"
        aria-current="${isAssistant ? "page" : "false"}"
      >
        ${icon("sparkles")}
        <span>助手</span>
      </button>
      <button
        type="button"
        class="tab-item ${isProjects ? "is-active" : ""}"
        data-action="go-projects"
        aria-current="${isProjects ? "page" : "false"}"
      >
        ${icon("layers")}
        <span>项目</span>
        <span class="tab-badge">${projects.length}</span>
      </button>
      <button
        type="button"
        class="tab-item ${isIngest ? "is-active" : ""}"
        data-action="go-ingest"
        aria-current="${isIngest ? "page" : "false"}"
      >
        ${icon("link")}
        <span>接入</span>
      </button>
    `;
  }

  function renderFilterBar(pending) {
    const counts = countByCategory(pending);
    const shortLabels = {
      all: "全部",
      promise: "承诺",
      waiting: "客户等",
      internal: "内部",
      confirm: "待定"
    };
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
                aria-label="${escapeHtml(filter.label)}，${filter.count} 项"
                ${filter.id !== "all" ? `data-cat="${filter.id}"` : ""}
              >
                <span class="filter-label">${escapeHtml(shortLabels[filter.id] || filter.label)}</span>
                <span class="filter-count">${filter.count}</span>
              </button>
            `
          )
          .join("")}
      </div>
    `;
  }

  function renderEmptyState() {
    return `
      <div class="empty-panel">
        <span class="empty-icon">${icon("sparkles")}</span>
        <strong>暂无事项</strong>
      </div>
    `;
  }

  function renderGroups(items, { context = "home" } = {}) {
    if (!items.length) {
      return renderEmptyState();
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
              context === "home" && project && projects.length > 1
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
          ${
            context === "project"
              ? `<div class="next-line"><span class="next-label">下一步</span><span>${escapeHtml(reminder.next)}</span></div>`
              : ""
          }
        </div>

        <div class="reminder-aside">
          <button
            type="button"
            class="assist-button ${isAssistReviewed(reminder.id) ? "is-reviewed" : ""}"
            data-action="open-assist"
            data-reminder-id="${escapeHtml(reminder.id)}"
            title="帮办：${escapeHtml(reminder.title)}"
          >
            ${icon("sparkles")}<span>${isAssistReviewed(reminder.id) ? "已审核" : "帮办"}</span>
          </button>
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
              context === "home" && project && projects.length > 1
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
    const workflows = allWorkflows();
    const groups = projects
      .map((project) => {
        const projectWorkflows = workflows.filter(
          (workflow) => workflow.project.id === project.id
        );
        if (!projectWorkflows.length) return "";
        const collapsed = state.collapsedHomeProjects.has(project.id);
        return `
          <section class="home-project ${collapsed ? "is-collapsed" : ""}">
            <div class="home-project-head">
              <button
                type="button"
                class="home-project-toggle"
                data-action="toggle-home-project"
                data-project-id="${escapeHtml(project.id)}"
                aria-expanded="${collapsed ? "false" : "true"}"
              >
                <span class="home-project-chevron">${icon(collapsed ? "chevron-right" : "chevron-down")}</span>
                <span class="home-project-name">${escapeHtml(project.name)}</span>
                <span class="home-project-count">${projectWorkflows.length} 条</span>
              </button>
              <button
                type="button"
                class="home-project-judgment"
                data-action="open-judgment"
                data-project-id="${escapeHtml(project.id)}"
                title="查看项目判断：${escapeHtml(project.name)}"
              >
                ${icon("brief")}<span>判断</span>
              </button>
              <button
                type="button"
                class="home-project-product"
                data-action="open-project-products"
                data-project-id="${escapeHtml(project.id)}"
                title="查看项目产品与设备：${escapeHtml(project.name)}"
              >
                ${icon("layers")}<span>产品</span>
              </button>
            </div>
            ${
              collapsed
                ? ""
                : `<div class="home-project-body">
                    <div class="workflow-grid">
                      ${projectWorkflows.map(renderWorkflowCard).join("")}
                    </div>
                  </div>`
            }
          </section>
        `;
      })
      .join("");

    return `
      <div class="content content--home">
        ${groups}
        ${renderCompletedSection(doneAll(), { context: "home" })}
      </div>
    `;
  }

  function renderWorkflow() {
    const workflow = allWorkflows().find((item) => item.id === state.workflowId);
    if (!workflow) return renderHome();
    const due = workflow.complete ? null : workflow.due;

    return `
      <div class="content content--workflow">
        <button type="button" class="back-link" data-action="go-home">
          ${icon("arrow-left")}<span>流程</span>
        </button>

        <header class="workflow-head">
          <div class="workflow-head-main">
            <h1 class="workflow-title">${escapeHtml(workflow.title)}</h1>
            <span class="project-name-line">
              <span class="workflow-project">${escapeHtml(workflow.project.name)}</span>
              <button
                type="button"
                class="inline-judgment-button"
                data-action="open-judgment"
                data-project-id="${escapeHtml(workflow.project.id)}"
              >
                ${icon("brief")}<span>判断</span>
              </button>
              <button
                type="button"
                class="inline-product-button"
                data-action="open-project-products"
                data-project-id="${escapeHtml(workflow.project.id)}"
              >
                ${icon("layers")}<span>产品</span>
              </button>
            </span>
          </div>
          <div class="workflow-head-meta">
            ${due ? renderDueBadge(due) : ""}
            <span class="workflow-head-progress">${workflow.doneStages}/${workflow.totalStages}</span>
          </div>
        </header>

        ${renderWorkflowGraph(workflow, { detail: true })}

        <section class="workflow-task-panel">
          <div class="workflow-task-panel-head">
            <span>子任务</span>
            <span>${workflow.ids.length}</span>
          </div>
          ${workflow.stages
            .map(
              (stage, index) => `
                <div class="workflow-task-group is-${stage.status}">
                  <div class="workflow-task-group-head">
                    <span class="workflow-task-group-title">
                      <span class="workflow-task-group-no">${index + 1}</span>
                      <span>${escapeHtml(stage.title)}</span>
                    </span>
                    <span class="workflow-task-group-state">${WORKFLOW_STATUS[stage.status]}</span>
                  </div>
                  <div class="workflow-task-list">
                    ${stage.ids.map((id) => renderWorkflowTask(reminderById[id])).join("")}
                  </div>
                </div>
              `
            )
            .join("")}
        </section>
      </div>
    `;
  }

  function fileJobFor(reminderId) {
    return fileJobs[reminderId] || null;
  }

  function renderFileFlow(job) {
    const parts = job.nodes
      .map((node, index) => {
        const edge = job.edges.find((item) => item.from === node.id);
        return `
          <article class="file-flow-node is-${node.kind}">
            <span class="file-node-icon">${icon(node.icon)}</span>
            <div class="file-node-copy">
              <strong>${escapeHtml(node.label)}</strong>
              <span>${escapeHtml(node.meta)}</span>
            </div>
          </article>
          ${
            edge
              ? `<div class="file-flow-edge" aria-hidden="true">
                  <span>${escapeHtml(edge.label)}</span>
                  <span class="file-edge-arrow">${icon("arrow-right")}</span>
                </div>`
              : ""
          }
        `;
      })
      .join("");

    return `<div class="file-flow">${parts}</div>`;
  }

  function renderFileSources(job) {
    return `
      <div class="file-source-panel">
        <div class="file-block-head">
          <span>文件来源</span>
          <span>${job.inputs.length}</span>
        </div>
        <div class="file-source-list">
          ${job.inputs
            .map(
              (input) => `
                <div class="file-source-row">
                  <span class="file-kind-chip">${escapeHtml(input.kind)}</span>
                  <div class="file-source-copy">
                    <strong>${escapeHtml(input.name)}</strong>
                    <span>${escapeHtml(input.from)}</span>
                    <small>${escapeHtml(input.detail)}</small>
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderFileOutput(job) {
    const preview = job.output.preview === "sample" ? buildSampleTemplateHtml() : null;
    return `
      <section class="file-output-panel">
        <div class="file-block-head">
          <span>AI 生成文件</span>
          <span class="file-output-status">${escapeHtml(job.output.status)}</span>
        </div>
        <div class="file-output-card">
          <span class="file-output-icon">${icon("file-text")}</span>
          <div class="file-output-copy">
            <strong>${escapeHtml(job.output.name)}</strong>
            <span>${escapeHtml(job.output.kind)} · ${escapeHtml(job.output.meta)}</span>
          </div>
        </div>
        ${
          preview
            ? `<iframe
                class="file-preview-frame"
                title="${escapeHtml(job.output.name)} 预览"
                sandbox
                srcdoc="${escapeHtml(preview)}"
              ></iframe>`
            : ""
        }
      </section>
    `;
  }

  function renderComparisonTable(file, highlightColumn = null) {
    return `
      <div class="file-table-wrap">
        <table class="file-table">
          <thead>
            <tr>
              ${file.columns
                .map(
                  (column, index) =>
                    `<th class="${highlightColumn === index ? "is-changed" : ""}">${escapeHtml(column)}</th>`
                )
                .join("")}
            </tr>
          </thead>
          <tbody>
            ${file.rows
              .map(
                (row) => `
                  <tr>
                    ${row
                      .map(
                        (cell, index) =>
                          `<td class="${highlightColumn === index ? "is-changed" : ""}">${escapeHtml(cell)}</td>`
                      )
                      .join("")}
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderFileComparisonCard(file, label, highlightColumn = null) {
    return `
      <article class="file-compare-card">
        <div class="file-compare-card-head">
          <span class="file-compare-label">${label}</span>
          <strong>${escapeHtml(file.name)}</strong>
        </div>
        ${renderComparisonTable(file, highlightColumn)}
      </article>
    `;
  }

  function renderFileComparison(job) {
    const comparison = job.comparison;
    return `
      <section class="file-compare-panel">
        <div class="file-block-head">
          <span>修改前后对比</span>
          <span class="file-compare-summary">${escapeHtml(comparison.summary)}</span>
        </div>
        <div class="file-compare-grid">
          ${renderFileComparisonCard(comparison.before, "修改前")}
          ${renderFileComparisonCard(comparison.after, "修改后", comparison.highlightColumn)}
        </div>
        <p class="file-compare-note">${escapeHtml(comparison.note)}</p>
      </section>
    `;
  }

  function renderTaskPage() {
    const reminder = reminderById[state.taskId];
    const job = fileJobs[state.taskId];
    if (!reminder || !job) return renderHome();
    const workflow =
      allWorkflows().find((item) =>
        item.stages.some((stage) => stage.ids.includes(reminder.id))
      ) || allWorkflows().find((item) => item.id === state.workflowId);
    if (!workflow) return renderHome();
    const isDone = completedIds.has(reminder.id);
    const due = reminder.time !== "未给时间" ? renderDueBadge(reminder.time) : "";

    return `
      <div class="content content--task">
        <button
          type="button"
          class="back-link"
          data-action="open-workflow"
          data-workflow-id="${escapeHtml(workflow.id)}"
        >
          ${icon("arrow-left")}<span>${escapeHtml(workflow.title)}</span>
        </button>

        <header class="task-page-head">
          <div class="task-page-copy">
            <span class="section-kicker">任务子环节 · ${escapeHtml(reminder.projectId === workflow.project.id ? workflow.project.name : "")}</span>
            <h1 class="task-page-title">${escapeHtml(reminder.title)}</h1>
            <div class="task-page-meta">
              <span>${escapeHtml(workflowTaskStageText(workflow, reminder.id))}</span>
              ${due}
              <span>等：${escapeHtml(reminder.wait)}</span>
              ${isDone ? `<span class="task-done-tag">已完成</span>` : ""}
            </div>
            <p class="task-page-next"><span>下一步</span>${escapeHtml(reminder.next)}</p>
          </div>
          <div class="task-page-actions">
            <button
              type="button"
              class="btn-primary task-conversation-button"
              data-action="open-conversation"
              data-workflow-id="${escapeHtml(workflow.id)}"
            >
              ${icon("sparkles")}<span>去对话</span>
            </button>
            <button
              type="button"
              class="btn-ghost task-page-action"
              data-action="open-assist"
              data-reminder-id="${escapeHtml(reminder.id)}"
            >
              ${icon("sparkles")}<span>帮办</span>
            </button>
            <button
              type="button"
              class="btn-ghost task-page-action"
              data-action="reminder-evidence"
              data-reminder-id="${escapeHtml(reminder.id)}"
            >
              ${icon("link")}<span>来源</span>
            </button>
          </div>
        </header>

        <section class="task-file-section">
          <div class="file-section-head">
            <div>
              <span class="section-kicker">文件处理</span>
              <h2>${escapeHtml(job.title)}</h2>
            </div>
            <span class="file-ai-status">${icon("sparkles")}<span>${escapeHtml(job.status)}</span></span>
          </div>
          <p class="file-summary">${escapeHtml(job.summary)}</p>
          ${renderFileFlow(job)}
          ${renderFileSources(job)}
          ${renderFileOutput(job)}
          ${job.comparison ? renderFileComparison(job) : ""}
          <p class="file-note">${escapeHtml(job.note)}</p>
        </section>
      </div>
    `;
  }

  function renderSubconversationItem(workflow, active = false) {
    const stageText = workflowStageText(workflow);
    const ddlText = workflow.complete ? "DDL 已完成" : workflowDueRelative(workflow);
    const dueState = workflow.complete
      ? "is-done"
      : workflow.dueAt && new Date(workflow.dueAt).getTime() < Date.now()
        ? "is-overdue"
        : workflow.dueAt
          ? "is-due"
          : "is-empty";
    const pinned = state.pinnedConversations.has(workflow.id);

    return `
      <div class="assistant-sub-row ${pinned ? "is-pinned" : ""}">
        <button
          type="button"
          class="assistant-subconversation ${active ? "is-active" : ""}"
          data-action="open-conversation"
          data-workflow-id="${escapeHtml(workflow.id)}"
          aria-current="${active ? "page" : "false"}"
        >
          <span class="assistant-sub-title">${escapeHtml(workflow.title)}</span>
          <span class="assistant-sub-stage">${escapeHtml(stageText)}</span>
          <span class="subconversation-ddl ${dueState}">${escapeHtml(ddlText)}</span>
        </button>
        <button
          type="button"
          class="assistant-icon-button assistant-sub-pin ${pinned ? "is-pinned" : ""}"
          data-action="pin-conversation"
          data-workflow-id="${escapeHtml(workflow.id)}"
          title="${pinned ? "取消置顶" : "置顶子对话"}"
          aria-label="${pinned ? "取消置顶" : "置顶子对话"}：${escapeHtml(workflow.title)}"
          aria-pressed="${pinned ? "true" : "false"}"
        >
          ${icon("pin")}
        </button>
      </div>
    `;
  }

  function renderAssistantSidebar() {
    const workflows = allWorkflows();
    const projectsWithWorkflows = projects.filter((project) =>
      workflows.some((workflow) => workflow.project.id === project.id)
    );
    const allCollapsed =
      projectsWithWorkflows.length > 0 &&
      projectsWithWorkflows.every((project) =>
        state.collapsedAssistantProjects.has(project.id)
      );
    const orderedProjects = [...projectsWithWorkflows].sort(
      (a, b) =>
        Number(state.pinnedProjects.has(b.id)) - Number(state.pinnedProjects.has(a.id))
    );
    const groups = orderedProjects
      .map((project) => {
        const projectWorkflows = workflows
          .filter((workflow) => workflow.project.id === project.id)
          .sort(
            (a, b) =>
              Number(state.pinnedConversations.has(b.id)) -
              Number(state.pinnedConversations.has(a.id))
          );
        const collapsed = state.collapsedAssistantProjects.has(project.id);
        const pinnedProject = state.pinnedProjects.has(project.id);
        return `
          <section class="assistant-project ${collapsed ? "is-collapsed" : ""}">
            <div class="assistant-project-head">
              <button
                type="button"
                class="assistant-project-toggle"
                data-action="toggle-project"
                data-project-id="${escapeHtml(project.id)}"
                aria-expanded="${collapsed ? "false" : "true"}"
                title="${collapsed ? "展开" : "折叠"}：${escapeHtml(project.name)}"
              >
                ${icon(collapsed ? "chevron-right" : "chevron-down")}
                <strong>${escapeHtml(project.name)}</strong>
              </button>
              <button
                type="button"
                class="assistant-icon-button assistant-project-judgment"
                data-action="open-judgment"
                data-project-id="${escapeHtml(project.id)}"
                title="项目判断：${escapeHtml(project.name)}"
                aria-label="项目判断：${escapeHtml(project.name)}"
              >
                ${icon("brief")}
              </button>
              <button
                type="button"
                class="assistant-icon-button assistant-project-product"
                data-action="open-project-products"
                data-project-id="${escapeHtml(project.id)}"
                title="项目产品与设备：${escapeHtml(project.name)}"
                aria-label="项目产品与设备：${escapeHtml(project.name)}"
              >
                ${icon("layers")}
              </button>
              <button
                type="button"
                class="assistant-icon-button assistant-project-pin ${pinnedProject ? "is-pinned" : ""}"
                data-action="pin-project"
                data-project-id="${escapeHtml(project.id)}"
                title="${pinnedProject ? "取消置顶项目" : "置顶项目"}"
                aria-label="${pinnedProject ? "取消置顶项目" : "置顶项目"}：${escapeHtml(project.name)}"
                aria-pressed="${pinnedProject ? "true" : "false"}"
              >
                ${icon("pin")}
              </button>
              <span class="assistant-project-count">${projectWorkflows.length}</span>
            </div>
            <div class="assistant-sub-list">
              ${projectWorkflows
                .map((workflow) =>
                  renderSubconversationItem(
                    workflow,
                    state.view === "conversation" && state.workflowId === workflow.id
                  )
                )
                .join("")}
            </div>
          </section>
        `;
      })
      .join("");

    return `
      <aside class="assistant-sidebar">
        <header class="assistant-sidebar-head">
          <span class="assistant-avatar">${icon("sparkles")}</span>
          <div>
            <h1>AI 助手</h1>
            <span>项目对话</span>
          </div>
          ${
            projectsWithWorkflows.length
              ? `<button
                  type="button"
                  class="assistant-icon-button assistant-all-toggle"
                  data-action="toggle-all-projects"
                  title="${allCollapsed ? "展开全部项目" : "折叠全部项目"}"
                  aria-label="${allCollapsed ? "展开全部项目" : "折叠全部项目"}"
                >
                  ${icon(allCollapsed ? "chevron-down" : "chevron-up")}
                </button>`
              : ""
          }
        </header>
        ${groups || `<p class="assistant-sidebar-empty">暂无子对话</p>`}
      </aside>
    `;
  }

  function renderAssistantPage() {
    const workflows = allWorkflows();
    return `
      <div class="content content--assistant">
        <div class="assistant-workspace is-home">
          ${renderAssistantSidebar()}
          <section class="assistant-main assistant-welcome">
            <span class="assistant-avatar assistant-avatar--large">${icon("sparkles")}</span>
            <h2>我是${escapeHtml(brand.name)}的 AI 助手。</h2>
            <p>左侧是你的 ${projects.length} 个项目对话，共 ${workflows.length} 个子对话。点一个，我会按当前阶段陪你推进。</p>
          </section>
        </div>
      </div>
    `;
  }

  function conversationIntro(workflow) {
    const info = workflowStageInfo(workflow);
    if (info.complete) return `「${workflow.title}」已经完成。`;
    return `我在。现在在「${info.title}」，${workflowDueRelative(workflow)}。先处理下面的当前任务，也可以直接问我。`;
  }

  function ensureChatThread(workflow) {
    if (!state.chatThreads[workflow.id]) {
      state.chatThreads[workflow.id] = [
        { role: "assistant", text: conversationIntro(workflow) }
      ];
    }
  }

  function renderChatMessages(workflow) {
    ensureChatThread(workflow);
    return state.chatThreads[workflow.id]
      .map(
        (message) => `
          <div class="chat-message is-${message.role}">
            <span class="chat-avatar chat-avatar--${message.role}">
              ${message.role === "assistant" ? icon("sparkles") : escapeHtml(brand.user.initial)}
            </span>
            <div class="chat-bubble">${escapeHtml(message.text)}</div>
          </div>
        `
      )
      .join("");
  }

  function chatReplyText(workflow, input) {
    if (workflow.complete) return "这条流程已经完成，没有还需要推进的任务。";
    const judgment = projectJudgment(workflow.project);
    const productBrief = projectProductBrief(workflow.project);
    const info = workflowStageInfo(workflow);
    const stage = workflow.stages[info.index];
    const pending = stage.ids
      .map((id) => reminderById[id])
      .filter((reminder) => reminder && !completedIds.has(reminder.id));
    const due = workflowDueRelative(workflow);
    const text = input.toLowerCase();

    if (/ddl|截止|多久|多长时间|逾期|时间/.test(text)) return due;
    if (/下一步|接下来|后面|下一/.test(text)) {
      const next = workflow.stages[info.index + 1];
      return next
        ? `下一步是「${next.title}」。先完成当前阶段，流程会自动推进。`
        : "这是最后一步，完成后这条流程就结束了。";
    }
    if (/帮|草稿|准备|起草|怎么写|怎么回/.test(text)) {
      const task = pending[0] || (stage.ids.length ? reminderById[stage.ids[0]] : null);
      if (!task) return "当前阶段没有待办任务。";
      const draft = assistContentFor(task).draft;
      const person = judgmentPersonFor(task, judgment);
      return `我先参考项目判断（${person.name}：${person.focus}；${person.caution}）和项目产品（${productBrief}）起一版「${task.title}」的草稿：\n${draft}\n你可以点下面任务右侧的「帮办」修改并审核。`;
    }
    if (/现在|做什么|哪一步|哪些|什么任务/.test(text)) {
      return `现在在「${info.title}」，${due}。项目判断：${judgment.headline} ${
        pending.length
          ? `还剩：${pending.map((reminder) => reminder.title).join("；")}。`
          : "当前任务已处理完。"
      }`;
    }
    return `我在。当前在「${info.title}」，${due}。先处理下面的当前任务，或者点「帮办」让我先起草。`;
  }

  function renderConversation() {
    const workflow = allWorkflows().find((item) => item.id === state.workflowId);
    if (!workflow) return renderAssistantPage();
    const judgment = projectJudgment(workflow.project);
    const info = workflowStageInfo(workflow);
    const stage = info.complete ? null : workflow.stages[info.index];
    const stageTasks = stage
      ? stage.ids.map((id) => reminderById[id]).filter(Boolean)
      : [];
    const pendingCount = stageTasks.filter((reminder) => !completedIds.has(reminder.id)).length;
    const ddlText = workflow.complete ? "DDL 已完成" : workflowDueRelative(workflow);
    const dueState = workflow.complete
      ? "is-done"
      : workflow.dueAt && new Date(workflow.dueAt).getTime() < Date.now()
        ? "is-overdue"
        : workflow.dueAt
          ? "is-due"
          : "is-empty";

    return `
      <div class="content content--assistant">
        <div class="assistant-workspace is-chat">
          ${renderAssistantSidebar()}
          <main class="assistant-main assistant-chat-main">
            <button type="button" class="back-link" data-action="go-assistant">
              ${icon("arrow-left")}<span>助手</span>
            </button>

        <header class="conversation-head">
          <div class="conversation-head-main">
            <h1 class="conversation-title">${escapeHtml(workflow.title)}</h1>
            <span class="project-name-line">
              <span class="conversation-project">${escapeHtml(workflow.project.name)}</span>
              <button
                type="button"
                class="inline-judgment-button"
                data-action="open-judgment"
                data-project-id="${escapeHtml(workflow.project.id)}"
              >
                ${icon("brief")}<span>判断</span>
              </button>
              <button
                type="button"
                class="inline-product-button"
                data-action="open-project-products"
                data-project-id="${escapeHtml(workflow.project.id)}"
              >
                ${icon("layers")}<span>产品</span>
              </button>
            </span>
          </div>
          <div class="conversation-meta">
            <span class="conversation-stage">${escapeHtml(workflowStageText(workflow))}</span>
            <span class="subconversation-ddl ${dueState}">${escapeHtml(ddlText)}</span>
          </div>
        </header>

        <div class="chat-judgment-bar">
          <span class="chat-judgment-label">${icon("brief")}<span>AI 已带入项目判断</span></span>
          <p>${escapeHtml(judgment.headline)}</p>
          <button
            type="button"
            class="quiet-link"
            data-action="open-judgment"
            data-project-id="${escapeHtml(workflow.project.id)}"
          >
            查看
          </button>
        </div>
        <div class="chat-product-bar">
          <span class="chat-product-label">${icon("layers")}<span>项目产品</span></span>
          <p>${escapeHtml(projectProductBrief(workflow.project))}</p>
          <button
            type="button"
            class="quiet-link"
            data-action="open-project-products"
            data-project-id="${escapeHtml(workflow.project.id)}"
          >
            产品卡
          </button>
        </div>

        <section class="chat-panel">
          <div class="chat-scroll">
            <div class="chat-thread" aria-live="polite">${renderChatMessages(workflow)}</div>

          ${
            !workflow.complete
              ? `<div class="chat-prompts">
                  ${["现在做什么", "下一步是什么", "DDL 还有多久", "帮我起草"]
                    .map(
                      (text) =>
                        `<button type="button" class="chat-prompt" data-action="chat-quick" data-text="${escapeHtml(text)}">${escapeHtml(text)}</button>`
                    )
                    .join("")}
                </div>`
              : ""
          }

          ${
            stageTasks.length
              ? `<section class="chat-task-panel">
                  <div class="chat-task-head">
                    <span>当前任务</span>
                    <span>${pendingCount}/${stageTasks.length}</span>
                  </div>
                  <div class="workflow-task-list">
                    ${stageTasks.map(renderWorkflowTask).join("")}
                  </div>
                </section>`
              : ""
          }

          </div>
          ${
            !workflow.complete
              ? `<form class="chat-composer" data-form="chat" autocomplete="off">
                  <input class="text-input chat-input" name="message" placeholder="问助手…" aria-label="给助手发消息" />
                  <button type="submit" class="btn-primary chat-send">发送</button>
                </form>`
              : `<div class="chat-done">已完成，没有需要推进的任务。</div>`
          }
        </section>
          </main>
        </div>
      </div>
    `;
  }

  function sendChatText(text) {
    const workflow = allWorkflows().find((item) => item.id === state.workflowId);
    const clean = String(text || "").trim();
    if (!workflow || !clean) return;
    ensureChatThread(workflow);
    state.chatThreads[workflow.id].push({ role: "user", text: clean });
    state.chatThreads[workflow.id].push({
      role: "assistant",
      text: chatReplyText(workflow, clean)
    });
    renderAll({ preserveScroll: true });
    requestAnimationFrame(() => {
      const chatScroll = els.main.querySelector(".chat-scroll");
      if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight;
    });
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
        ${
          source.status
            ? `<span class="source-card-status">${escapeHtml(source.status)}</span>`
            : `<span class="source-card-count">${count}<small>引用</small></span>`
        }
      </button>
    `;
  }

  function renderProjectTile(project) {
    const pending = pendingFor(project.id).length;
    return `
      <button
        type="button"
        class="project-tile"
        data-action="open-project"
        data-project-id="${escapeHtml(project.id)}"
      >
        <span class="project-tile-top">
          <span class="project-tile-count">${pending}<small>待处理</small></span>
        </span>
        <span class="project-tile-name">${escapeHtml(project.name)}</span>
        <span class="project-tile-meta">${escapeHtml(project.owner)} · ${escapeHtml(project.stage)}</span>
        <span class="project-tile-next">${icon("clock")}<span>${escapeHtml(project.nextMilestone)}</span></span>
      </button>
    `;
  }

  function renderProjectsPage() {
    return `
      <div class="content content--projects">
        <header class="page-head">
          <div class="page-head-copy">
            <h1 class="page-title">你所负责的项目</h1>
          </div>
        </header>

        <div class="project-grid">
          ${projects.map(renderProjectTile).join("")}
          <button type="button" class="project-add-tile" data-action="new-project">
            <span class="project-add-icon">${icon("plus")}</span>
            <strong>新建</strong>
          </button>
        </div>
      </div>
    `;
  }

  function renderDeliverableCard(deliverable) {
    return `
      <article class="deliverable-card">
        <div class="deliverable-top">
          <span class="deliverable-status">${escapeHtml(deliverable.status || "待确认")}</span>
        </div>
        <h3 class="deliverable-title">${escapeHtml(deliverable.title)}</h3>
        ${deliverable.note ? `<p class="deliverable-note">${escapeHtml(deliverable.note)}</p>` : ""}
        <ul class="deliverable-list">
          ${(deliverable.requirements || [])
            .map((item) => `<li>${icon("check")}<span>${escapeHtml(item)}</span></li>`)
            .join("")}
        </ul>
      </article>
    `;
  }

  const WORKFLOW_STATUS = { done: "已完成", current: "进行中", blocked: "等前一步" };

  function buildWorkflow(chain, project) {
    const rawStages = (chain.stages || []).map((stage) => {
      const ids = (stage.reminderIds || []).filter((id) => reminderById[id]);
      const doneCount = ids.filter((id) => completedIds.has(id)).length;
      return {
        title: stage.title,
        ids,
        doneCount,
        total: ids.length,
        done: ids.length > 0 && doneCount === ids.length
      };
    });
    let currentAssigned = false;
    const stages = rawStages.map((stage) => {
      let status = "blocked";
      if (stage.done) {
        status = "done";
      } else if (!currentAssigned) {
        currentAssigned = true;
        status = "current";
      }
      return { ...stage, status };
    });
    const ids = [];
    stages.forEach((stage) => stage.ids.forEach((id) => {
      if (!ids.includes(id)) ids.push(id);
    }));
    const pendingIds = ids.filter((id) => !completedIds.has(id));
    const due =
      chain.due ||
      pendingIds
        .map((id) => reminderById[id]?.time)
        .find((time) => time && time !== "未给时间") ||
      null;
    const dueAt =
      chain.dueAt ||
      pendingIds.map((id) => reminderById[id]?.dueAt).find(Boolean) ||
      null;
    const doneStages = stages.filter((stage) => stage.done).length;
    return {
      id: chain.id,
      title: chain.title,
      project,
      stages,
      ids,
      due,
      dueAt,
      doneStages,
      totalStages: stages.length,
      complete: stages.length > 0 && doneStages === stages.length
    };
  }

  function allWorkflows() {
    const explicit = projects.flatMap((project) =>
      (project.chains || []).map((chain) => buildWorkflow(chain, project))
    );
    const coveredIds = new Set(explicit.flatMap((workflow) => workflow.ids));
    const derived = [];

    projects.forEach((project) => {
      reminders
        .filter(
          (reminder) =>
            reminder.projectId === project.id &&
            !completedIds.has(reminder.id) &&
            !coveredIds.has(reminder.id)
        )
        .forEach((reminder) => {
          derived.push(
            buildWorkflow(
              {
                id: `single-${reminder.id}`,
                title: reminder.title,
                stages: [{ title: "当前任务", reminderIds: [reminder.id] }]
              },
              project
            )
          );
        });
    });

    return [...explicit, ...derived];
  }

  function activeWorkflowCount() {
    return allWorkflows().filter((workflow) => !workflow.complete).length;
  }

  function renderDueBadge(due) {
    if (!due) return "";
    return `<span class="due-badge">${icon("clock")}<span>DDL ${escapeHtml(due)}</span></span>`;
  }

  function formatDueRelative(dueAt) {
    if (!dueAt) return "";
    const due = new Date(dueAt).getTime();
    if (Number.isNaN(due)) return "";
    const diff = due - Date.now();
    const minutes = Math.max(1, Math.floor(Math.abs(diff) / 60000));
    let value;
    if (minutes < 60) {
      value = `${minutes} 分钟`;
    } else if (minutes < 1440) {
      value = `${Math.floor(minutes / 60)} 小时`;
    } else {
      const days = Math.floor(minutes / 1440);
      const hours = Math.floor((minutes % 1440) / 60);
      value = hours ? `${days} 天 ${hours} 小时` : `${days} 天`;
    }
    return diff < 0 ? `已逾期 ${value}` : `还有 ${value}`;
  }

  function workflowDueRelative(workflow) {
    if (workflow.dueAt) return `DDL ${formatDueRelative(workflow.dueAt)}`;
    if (workflow.due) return `DDL ${workflow.due}`;
    return "DDL 未设";
  }

  function workflowStageInfo(workflow) {
    const index = workflow.stages.findIndex((stage) => stage.status === "current");
    if (index < 0) {
      return {
        index: workflow.stages.length,
        total: workflow.totalStages,
        title: "已完成",
        complete: true
      };
    }
    return {
      index,
      total: workflow.totalStages,
      title: workflow.stages[index].title,
      complete: false
    };
  }

  function workflowStageText(workflow) {
    const info = workflowStageInfo(workflow);
    if (info.complete) return "已完成";
    return `第 ${info.index + 1}/${info.total} 步 · ${info.title}`;
  }

  function workflowTaskStageText(workflow, taskId) {
    const index = workflow.stages.findIndex((stage) => stage.ids.includes(taskId));
    if (index < 0) return workflowStageText(workflow);
    return `第 ${index + 1}/${workflow.stages.length} 步 · ${workflow.stages[index].title}`;
  }

  function workflowEdgeClass(stage, next) {
    if (!next) return "";
    if (stage.status === "done") {
      if (next.status === "done") return "edge-done";
      if (next.status === "current") return "edge-active";
    }
    return "edge-pending";
  }

  function renderWorkflowGraph(workflow, { detail = false } = {}) {
    return `
      <span class="wf-graph ${detail ? "wf-graph--detail" : ""}">
        ${workflow.stages
          .map((stage, index) => {
            const next = workflow.stages[index + 1];
            return `
              <span class="wf-node is-${stage.status} ${workflowEdgeClass(stage, next)}">
                <span class="wf-node-dot">${index + 1}</span>
                <span class="wf-node-title">${escapeHtml(stage.title)}</span>
                <span class="wf-node-state">${WORKFLOW_STATUS[stage.status]}</span>
              </span>
            `;
          })
          .join("")}
      </span>
    `;
  }

  function renderWorkflowCard(workflow) {
    const due = workflow.complete ? null : workflow.due;
    return `
      <button
        type="button"
        class="workflow-card ${workflow.complete ? "is-complete" : ""}"
        data-action="open-workflow"
        data-workflow-id="${escapeHtml(workflow.id)}"
        data-project-id="${escapeHtml(workflow.project.id)}"
        aria-label="进入流程：${escapeHtml(workflow.title)}"
      >
        <span class="workflow-card-head">
          <span class="workflow-card-title">${escapeHtml(workflow.title)}</span>
          <span class="workflow-card-progress">${workflow.doneStages}/${workflow.totalStages}</span>
        </span>
        <span class="workflow-card-due">${due ? renderDueBadge(due) : ""}</span>
        ${renderWorkflowGraph(workflow)}
        <span class="workflow-card-foot">
          <span>${workflow.ids.length} 项子任务</span>
          <span class="workflow-card-enter">${icon("chevron-right")}</span>
        </span>
      </button>
    `;
  }

  function renderWorkflowTask(reminder) {
    const isDone = completedIds.has(reminder.id);
    const due = !isDone && reminder.time !== "未给时间" ? renderDueBadge(reminder.time) : "";
    const sourceCount = uniqueSourceIds(reminder).length;
    const fileJob = fileJobFor(reminder.id);
    return `
      <article class="workflow-task" data-reminder-card="${escapeHtml(reminder.id)}">
        <button
          type="button"
          class="check-button ${isDone ? "is-checked" : ""}"
          data-action="toggle-reminder"
          data-reminder-id="${escapeHtml(reminder.id)}"
          aria-pressed="${isDone ? "true" : "false"}"
          aria-label="${isDone ? "恢复为待处理" : "标记为完成"}：${escapeHtml(reminder.title)}"
        >${icon("check")}</button>
        <div class="workflow-task-body">
          <span class="workflow-task-title">${escapeHtml(reminder.title)}</span>
          ${due}
        </div>
        <div class="workflow-task-actions">
          <button
            type="button"
            class="assist-button ${isAssistReviewed(reminder.id) ? "is-reviewed" : ""}"
            data-action="open-assist"
            data-reminder-id="${escapeHtml(reminder.id)}"
            title="帮办：${escapeHtml(reminder.title)}"
          >
            ${icon("sparkles")}<span>${isAssistReviewed(reminder.id) ? "已审核" : "帮办"}</span>
          </button>
          ${
            fileJob
              ? `<button
                  type="button"
                  class="source-button file-button"
                  data-action="open-task"
                  data-task-id="${escapeHtml(reminder.id)}"
                  title="查看 AI 文件处理"
                >
                  ${icon("file-text")}<span>文件</span>
                </button>`
              : ""
          }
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

  function renderLooseTask(reminder) {
    const due = reminder.time !== "未给时间" ? renderDueBadge(reminder.time) : "";
    const sourceCount = uniqueSourceIds(reminder).length;
    return `
      <article class="loose-task" data-reminder-card="${escapeHtml(reminder.id)}">
        <button
          type="button"
          class="check-button"
          data-action="toggle-reminder"
          data-reminder-id="${escapeHtml(reminder.id)}"
          aria-pressed="false"
          aria-label="标记为完成：${escapeHtml(reminder.title)}"
        >${icon("check")}</button>
        <div class="loose-task-body">
          <button
            type="button"
            class="loose-task-title"
            data-action="open-project"
            data-project-id="${escapeHtml(reminder.projectId)}"
            data-reminder-id="${escapeHtml(reminder.id)}"
            title="查看项目"
          >${escapeHtml(reminder.title)}</button>
          ${due}
        </div>
        <div class="loose-task-actions">
          <button
            type="button"
            class="assist-button ${isAssistReviewed(reminder.id) ? "is-reviewed" : ""}"
            data-action="open-assist"
            data-reminder-id="${escapeHtml(reminder.id)}"
            title="帮办：${escapeHtml(reminder.title)}"
          >
            ${icon("sparkles")}<span>${isAssistReviewed(reminder.id) ? "已审核" : "帮办"}</span>
          </button>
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

  function renderLooseSection(loose, open) {
    if (!loose.length) return "";
    return `
      <section class="loose-panel ${open ? "is-open" : ""}">
        <button
          type="button"
          class="loose-summary"
          data-action="toggle-loose"
          aria-expanded="${open ? "true" : "false"}"
        >
          <span class="loose-summary-label">独立事项</span>
          <span class="loose-summary-count">${loose.length}</span>
          ${icon("chevron-down")}
        </button>
        ${open ? `<div class="loose-list">${loose.map(renderLooseTask).join("")}</div>` : ""}
      </section>
    `;
  }

  function renderRecentImport(source) {
    const link = customData.links.find((item) => item.sourceId === source.id);
    const project = link ? projectById[link.projectId] : null;
    return `
      <button
        type="button"
        class="recent-source"
        data-action="source-evidence"
        data-source-id="${escapeHtml(source.id)}"
      >
        <span class="recent-source-icon">${icon(source.icon)}</span>
        <span class="recent-source-copy">
          <strong>${escapeHtml(source.name)}</strong>
          <span>${escapeHtml(project?.name || "—")} · ${escapeHtml(source.type)}</span>
        </span>
        <span class="recent-source-status">${escapeHtml(source.status || "已接入")}</span>
      </button>
    `;
  }

  function renderIngestPage() {
    const imported = customData.sources
      .filter((source) => source.origin === "import")
      .sort((a, b) => (b.importedAt || 0) - (a.importedAt || 0))
      .slice(0, 5);

    return `
      <div class="content content--ingest">
        <header class="page-head page-head--ingest">
          <div class="page-head-copy">
            <h1 class="page-title">接入</h1>
          </div>
          <button type="button" class="btn-primary btn-small" data-action="import-source">
            ${icon("plus")}<span>导入</span>
          </button>
        </header>

        ${
          imported.length
            ? `<section class="ingest-section">
                <div class="ingest-section-head">
                  <h2>最近</h2>
                </div>
                <div class="recent-list">${imported.map(renderRecentImport).join("")}</div>
              </section>`
            : ""
        }

        <section class="ingest-section">
          <div class="ingest-section-head">
            <h2>手动</h2>
            <span class="ingest-status">可用</span>
          </div>
          <div class="entry-grid">
            ${INGEST_CHANNELS.map(
              (channel) => `
                <button
                  type="button"
                  class="entry-card"
                  data-action="import-source"
                  data-source-type="${escapeHtml(channel.type)}"
                >
                  <span class="entry-icon">${icon(channel.icon)}</span>
                  <span class="entry-copy">
                    <strong>${escapeHtml(channel.title)}</strong>
                    <span>${escapeHtml(channel.hint)}</span>
                  </span>
                  <span class="entry-plus">${icon("plus")}</span>
                </button>
              `
            ).join("")}
          </div>
        </section>

        <section class="ingest-section">
          <div class="ingest-section-head">
            <h2>自动同步</h2>
            <span class="ingest-status ingest-status--muted">后续</span>
          </div>
          <div class="connector-list">
            ${AUTO_SYNC_CONNECTORS.map(
              (connector) => `
                <div class="connector-row">
                  <span class="connector-icon">${icon(connector.icon)}</span>
                  <span class="connector-copy">
                    <strong>${escapeHtml(connector.name)}</strong>
                    <span>${escapeHtml(connector.mode)}</span>
                  </span>
                  <span class="connector-state">${escapeHtml(connector.status)}</span>
                </div>
              `
            ).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderProject() {
    const project = currentProject();
    if (!project) return renderHome();

    const pending = pendingFor(project.id);
    const done = doneFor(project.id);
    const projectBoundaries = boundaries.filter((item) => item.projectId === project.id);
    const boundaryCards = projectBoundaries.map(renderBoundaryCard).join("");
    const deliverables = project.deliverables || [];
    const deliverableCards = deliverables.map(renderDeliverableCard).join("");
    const projectSources = project.sources
      .map((sourceId) => sourceById[sourceId])
      .filter(Boolean)
      .map(renderSourceCard)
      .join("");

    return `
      <div class="content content--project">
        <button type="button" class="back-link" data-action="go-home">
          ${icon("arrow-left")}<span>流程</span>
        </button>

        <header class="project-head">
          <div class="project-head-main">
            <h1 class="project-title">${escapeHtml(project.name)}</h1>
            <div class="project-tags">
              <span class="project-tag">${escapeHtml(project.stage)}</span>
              <span class="ai-tag">${icon(project.summaryBasis === "手动创建" ? "note" : "sparkles")} ${project.summaryBasis === "手动创建" ? "手动" : "AI"}</span>
            </div>
          </div>
        </header>

        <div class="project-summary-row">
          <p class="project-lede">${escapeHtml(project.summary || "暂无摘要")}</p>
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
            <span class="meta-label">最近</span>
            <strong class="meta-value">${escapeHtml(project.visitedAt || "—")}</strong>
          </div>
          <div class="meta-block">
            <span class="meta-label">下次</span>
            <strong class="meta-value">${escapeHtml(project.nextMilestone)}</strong>
            <span class="meta-sub">${escapeHtml(project.nextContact)}</span>
          </div>
        </div>

        <button type="button" class="brief-banner" data-action="open-brief">
          <span class="brief-banner-icon">${icon("brief")}</span>
          <span class="brief-banner-copy">
            <span class="brief-banner-title">准备单</span>
          </span>
          <span class="brief-banner-arrow">${icon("arrow-right")}</span>
        </button>

        <div class="project-layout">
          <div class="project-main">
            <div class="section-head">
              <div>
                <h2 class="section-title">待处理</h2>
              </div>
              <div class="section-head-actions">
                <button
                  type="button"
                  class="mini-action"
                  data-action="new-reminder"
                  data-project-id="${escapeHtml(project.id)}"
                >
                  ${icon("plus")}<span>添加</span>
                </button>
              </div>
            </div>
            ${renderGroups(pending, { context: "project" })}
            ${renderCompletedSection(done, { context: "project" })}
          </div>

          <aside class="project-aside">
            ${
              deliverables.length
                ? `<section class="aside-block">
                    <div class="section-head section-head--compact">
                      <div>
                        <h2 class="section-title">交付</h2>
                      </div>
                    </div>
                    <div class="deliverable-list">${deliverableCards}</div>
                  </section>`
                : ""
            }

            ${
              projectBoundaries.length
                ? `<section class="aside-block">
                    <div class="section-head section-head--compact">
                      <div>
                        <h2 class="section-title">边界</h2>
                      </div>
                    </div>
                    <div class="boundary-list">${boundaryCards}</div>
                  </section>`
                : ""
            }

            <section class="aside-block">
              <div class="section-head section-head--compact">
                <div>
                  <h2 class="section-title">来源</h2>
                </div>
                <button type="button" class="mini-action" data-action="go-ingest">
                  ${icon("plus")}<span>接入</span>
                </button>
              </div>
              ${
                projectSources
                  ? `<div class="source-list">${projectSources}</div>`
                  : `<p class="source-empty">暂无来源</p>`
              }
            </section>
          </aside>
        </div>
      </div>
    `;
  }

  function renderMain() {
    const focusId = state.focusId;
    const workflow = allWorkflows().find((item) => item.id === state.workflowId);
    els.main.innerHTML =
      state.view === "home"
        ? renderHome()
        : state.view === "workflow"
          ? renderWorkflow()
          : state.view === "task"
            ? renderTaskPage()
            : state.view === "assistant"
            ? renderAssistantPage()
            : state.view === "conversation"
              ? renderConversation()
              : state.view === "projects"
                ? renderProjectsPage()
                : state.view === "ingest"
                  ? renderIngestPage()
                  : renderProject();
    els.main.classList.toggle("is-chat-view", state.view === "conversation");
    document.title =
      state.view === "home"
        ? "流程 · 沧汀"
        : state.view === "workflow"
          ? `${workflow?.title || "流程"} · 沧汀`
          : state.view === "task"
            ? `${reminderById[state.taskId]?.title || "文件处理"} · 沧汀`
            : state.view === "assistant"
            ? "AI 助手 · 沧汀"
            : state.view === "conversation"
              ? `${workflow?.title || "对话"} · 沧汀`
              : state.view === "projects"
                ? "项目 · 沧汀"
                : state.view === "ingest"
                  ? "接入 · 沧汀"
                  : `${currentProject()?.name || "项目"} · 沧汀`;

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
    const previousChatScroll = els.main.querySelector(".chat-scroll")?.scrollTop || 0;
    renderSidebar();
    renderDesktopTopbar();
    renderMain();
    renderMobileChrome();
    if (preserveScroll) {
      els.main.scrollTop = previousScroll;
      const chatScroll = els.main.querySelector(".chat-scroll");
      if (chatScroll) chatScroll.scrollTop = previousChatScroll;
    } else if (resetScroll) {
      els.main.scrollTop = 0;
    }
  }

  function renderEvidenceItems(items, emptyMessage) {
    if (!items.length) {
      return `<p class="drawer-empty">${escapeHtml(emptyMessage || "暂无")}</p>`;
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
          ${renderEvidenceItems(drawer.items, drawer.emptyMessage)}
        </div>
        <footer class="drawer-foot">
          ${icon("link")}
          <span>原文摘录</span>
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
      : `<p class="brief-empty">暂无</p>`;

    const boundaryHtml = boundaries
      .filter((boundary) => boundary.projectId === project.id)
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
        aria-label="关闭"
      ></button>
      <aside
        class="drawer drawer--brief"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">内部</div>
            <h2 class="drawer-title" id="drawer-title">准备单</h2>
            <div class="brief-project-line">
              <span>${escapeHtml(project.name)}</span>
            </div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>

        <div class="drawer-body brief-body">
          <section class="brief-section">
            <h3 class="brief-section-title">现状</h3>
            <p class="brief-summary">${escapeHtml(project.summary)}</p>
          </section>

          <section class="brief-section" data-cat="waiting">
            <h3 class="brief-section-title">对方在等</h3>
            ${renderBriefList(waiting)}
          </section>

          <section class="brief-section" data-cat="promise">
            <h3 class="brief-section-title">我承诺</h3>
            ${renderBriefList(promise)}
          </section>

          <section class="brief-section" data-cat="internal">
            <h3 class="brief-section-title">内部确认</h3>
            ${renderBriefList(internal)}
          </section>

          <section class="brief-section" data-cat="confirm">
            <h3 class="brief-section-title">待确认</h3>
            ${renderBriefList(confirm)}
            ${boundaryHtml ? `<ul class="brief-redlines">${boundaryHtml}</ul>` : ""}
          </section>

          <section class="brief-section">
            <h3 class="brief-section-title">下一步</h3>
            ${priorityHtml}
          </section>

          <div class="brief-sources">
            <div class="brief-sources-label">
              ${icon("sparkles")}
              <span>来源 ${project.sources.length} 份</span>
            </div>
            <div class="brief-source-links">${sourceButtons}</div>
          </div>
        </div>

        <footer class="drawer-foot">
          ${icon("lock")}
          <span>内部使用 · 以原文为准</span>
        </footer>
      </aside>
    `;
  }

  function buildSampleTemplateHtml() {
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>望桐桥巡查影像目录（样例）</title>
<style>
@page { size: A4; margin: 10mm; }
* { box-sizing: border-box; }
body { margin: 0; background: #f5f6f7; color: #1f2329; font-family: "Microsoft YaHei", "PingFang SC", sans-serif; }
.page { width: 210mm; min-height: 297mm; margin: 0 auto; padding: 12mm; background: #ffffff; box-shadow: 0 8px 30px rgba(31, 35, 41, 0.1); }
.screen-note { margin-bottom: 10mm; padding: 9px 12px; border: 1px dashed #bcd2ff; border-radius: 8px; background: #f0f4ff; color: #3370ff; font-size: 12px; line-height: 1.6; }
.top { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding-bottom: 14px; border-bottom: 2px solid #3370ff; }
.brand { color: #3370ff; font-size: 11px; letter-spacing: 0.08em; }
h1 { margin: 7px 0 0; font-size: 25px; line-height: 1.2; }
.stamp { flex: none; padding: 5px 13px; border: 2px solid #d83931; border-radius: 6px; color: #d83931; font-size: 18px; font-weight: 700; transform: rotate(-4deg); }
.meta { display: flex; flex-wrap: wrap; gap: 8px 22px; margin-top: 14px; color: #646a73; font-size: 11px; line-height: 1.6; }
.meta b { color: #1f2329; }
.lead { margin: 16px 0 12px; padding: 10px 12px; border-left: 3px solid #3370ff; background: #f0f4ff; color: #44516a; font-size: 11px; line-height: 1.65; }
table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 10.5px; }
th, td { padding: 9px 8px; border: 1px solid #e5e6eb; text-align: left; vertical-align: top; }
th { background: #f5f6f7; color: #646a73; font-size: 10px; white-space: nowrap; }
td.time { color: #3370ff; font-weight: 700; white-space: nowrap; }
.photos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 15px; }
.photo { display: flex; aspect-ratio: 4 / 3; align-items: flex-end; justify-content: center; padding: 8px; border: 1px dashed #d0d3d6; border-radius: 8px; background: linear-gradient(145deg, #f5f6f7, #ffffff); color: #8f959e; font-size: 10px; text-align: center; }
.footer { display: flex; justify-content: space-between; gap: 20px; margin-top: 18px; padding-top: 10px; border-top: 1px dashed #e5e6eb; color: #8f959e; font-size: 10px; line-height: 1.55; }
@media print { body { background: #fff; } .page { width: auto; min-height: 0; margin: 0; padding: 0; box-shadow: none; } .screen-note { display: none; } }
</style>
</head>
<body>
<div class="page">
  <div class="screen-note">草稿：替换占位素材，核对 7／8 号墩、侧别、日期后导出 PDF。</div>
  <div class="top">
    <div>
      <div class="brand">沧汀 · 样例</div>
      <h1>望桐桥巡查影像目录</h1>
    </div>
    <div class="stamp">样例</div>
  </div>
  <div class="meta">
    <span><b>项目：</b>北洄河跨河桥梁水下巡查</span>
    <span><b>编制：</b>林可 · 销售</span>
    <span><b>版本：</b>一页样例草稿</span>
  </div>
  <div class="lead">按目录找照片、回跳视频。占位素材，非望桐实拍；只做巡查，不含检测。</div>
  <table>
    <thead>
      <tr><th>序号</th><th>桥</th><th>墩</th><th>侧别</th><th>文件名</th><th>拍摄日期</th><th>视频时间码</th></tr>
    </thead>
    <tbody>
      <tr><td>01</td><td>望桐桥</td><td>7 号（待确认）</td><td>上游（待确认）</td><td>sample-7-up-01.jpg</td><td>待确认</td><td class="time">00:03:21</td></tr>
      <tr><td>02</td><td>望桐桥</td><td>7 号（待确认）</td><td>下游（待确认）</td><td>sample-7-down-02.jpg</td><td>待确认</td><td class="time">00:05:12</td></tr>
      <tr><td>03</td><td>望桐桥</td><td>8 号（待确认）</td><td>上游（待确认）</td><td>sample-8-up-01.jpg</td><td>待确认</td><td class="time">00:07:08</td></tr>
    </tbody>
  </table>
  <div class="photos">
    <div class="photo">示例影像位 01<br />sample-7-up-01.jpg</div>
    <div class="photo">示例影像位 02<br />sample-7-down-02.jpg</div>
    <div class="photo">示例影像位 03<br />sample-8-up-01.jpg</div>
  </div>
  <div class="footer">
    <span>仅展示目录结构，需替换真实授权样片。</span>
    <span>沧汀 · 内部</span>
  </div>
</div>
</body>
</html>`;
  }

  function downloadSampleTemplate() {
    const blob = new Blob([buildSampleTemplateHtml()], {
      type: "text/html;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "望桐桥巡查影像目录-样例-草稿.html";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("已下载");
  }

  function renderAssistDrawer(drawer) {
    const reminder = reminderById[drawer.reminderId];
    if (!reminder) return "";
    const project = projectById[reminder.projectId] || currentProject();
    const judgment = projectJudgment(project);
    const judgmentPerson = judgmentPersonFor(reminder, judgment);
    const category = categoryById[reminder.category];
    const assist = assistContentFor(reminder);
    const saved = assistData[reminder.id] || {};
    const text = typeof saved.text === "string" ? saved.text : assist.draft;
    const reviewed = Boolean(saved.reviewed);
    const missing = assist.missing || [];
    const sourceCount = uniqueSourceIds(reminder).length;

    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭"></button>
      <aside class="drawer drawer--assist" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">Agent · ${reviewed ? "已审核" : "待审核"}</div>
            <h2 class="drawer-title" id="drawer-title">${escapeHtml(assist.outputLabel || "草稿")}</h2>
            <div class="drawer-subtitle">${escapeHtml(project?.name || "")}</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>

        <div class="drawer-body assist-body">
          <div class="assist-task">
            <span class="assist-task-label">任务</span>
            <p>${escapeHtml(reminder.title)}</p>
          </div>

          <section class="assist-judgment">
            <div class="assist-judgment-head">
              <span>${icon("brief")}<span>AI 规划参考</span></span>
              <button
                type="button"
                class="quiet-link"
                data-action="open-judgment"
                data-project-id="${escapeHtml(project?.id || reminder.projectId)}"
              >
                项目判断
              </button>
            </div>
            <p>${escapeHtml(judgment.headline)}</p>
            <div class="assist-judgment-meta">
              <span>${escapeHtml(judgmentPerson.name)}：${escapeHtml(judgmentPerson.focus)}</span>
              <span>产品 / 设备：${escapeHtml(projectProductBrief(project))}</span>
              <span>${escapeHtml(judgmentPerson.caution)}</span>
            </div>
          </section>

          <div class="agent-strip" aria-label="Agent 模拟执行">
            <div class="agent-strip-head">
              <span class="agent-dot" aria-hidden="true"></span>
              <strong>Agent</strong>
              <span>模拟</span>
            </div>
            <div class="agent-steps">
              <span class="agent-step is-done">${icon("check")}<span>读取任务与判断</span></span>
              <span class="agent-step is-done">${icon("check")}<span>核对 ${sourceCount} 条来源</span></span>
              <span class="agent-step is-done">${icon("check")}<span>生成${assist.sample ? "模板" : "草稿"}</span></span>
              <span class="agent-step ${reviewed ? "is-done" : "is-current"}">${icon(reviewed ? "check" : "clock")}<span>${reviewed ? "已审核" : "待审核"}</span></span>
            </div>
          </div>

          <label class="field">
            <span class="field-label">${assist.sample ? "说明" : "草稿"}</span>
            <textarea class="text-area assist-text" data-assist-text data-reminder-id="${escapeHtml(reminder.id)}" ${reviewed ? "readonly" : ""}>${escapeHtml(text)}</textarea>
          </label>

          ${
            missing.length
              ? `<section class="assist-missing">
                  <h3>待确认</h3>
                  <ul>${missing.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
                </section>`
              : ""
          }

          <section class="assist-review-box ${reviewed ? "is-reviewed" : ""}">
            ${
              reviewed
                ? `<div class="assist-reviewed">${icon("check-circle")}<span>已审核</span></div>
                   <p>发送后点「完成」。</p>`
                : `<label class="assist-check">
                     <input type="checkbox" data-assist-review />
                     <span>我已核对收件人、内容和附件</span>
                   </label>`
            }
          </section>
        </div>

        <footer class="assist-actions">
          <button type="button" class="btn-ghost" data-action="copy-assist">${icon("link")}<span>复制</span></button>
          ${
            assist.sample
              ? `<button type="button" class="btn-ghost" data-action="download-sample">${icon("file-text")}<span>下载模板</span></button>`
              : ""
          }
          ${
            reviewed
              ? `<button type="button" class="btn-ghost" data-action="reopen-assist">${icon("rotate-ccw")}<span>重审</span></button>
                 <button type="button" class="btn-primary" data-action="complete-assist">${icon("check")}<span>完成</span></button>`
              : `<button type="button" class="btn-primary" data-action="approve-assist">${icon("check")}<span>确认</span></button>`
          }
        </footer>
        <div class="assist-footnote">${icon("lock")}<span>审核后再发送</span></div>
      </aside>
    `;
  }

  function renderProjectForm() {
    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭"></button>
      <aside class="drawer drawer--form" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <h2 class="drawer-title" id="drawer-title">新建项目</h2>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <form class="drawer-form" data-form="new-project" autocomplete="off">
          <div class="drawer-body form-body">
            <label class="field">
              <span class="field-label">项目名</span>
              <input class="text-input" name="name" required placeholder="如 北洄河桥巡查" />
            </label>
            <div class="field-row">
              <label class="field">
                <span class="field-label">客户</span>
                <input class="text-input" name="owner" placeholder="单位" />
              </label>
              <label class="field">
                <span class="field-label">客户联系人</span>
                <input class="text-input" name="ownerContact" placeholder="姓名" />
              </label>
            </div>
            <div class="field-row">
              <label class="field">
                <span class="field-label">代理</span>
                <input class="text-input" name="agent" placeholder="选填" />
              </label>
              <label class="field">
                <span class="field-label">代理联系人</span>
                <input class="text-input" name="agentContact" placeholder="选填" />
              </label>
            </div>
            <div class="field-row">
              <label class="field">
                <span class="field-label">阶段</span>
                <input class="text-input" name="stage" placeholder="如 需求沟通" />
              </label>
              <label class="field">
                <span class="field-label">下一步</span>
                <input class="text-input" name="nextMilestone" placeholder="如 周五前发清单" />
              </label>
            </div>
            <label class="field">
              <span class="field-label">下次联系</span>
              <input class="text-input" name="nextContact" placeholder="如 贺旭 → 袁工" />
            </label>
            <label class="field">
              <span class="field-label">摘要</span>
              <textarea class="text-area" name="summary" rows="3" placeholder="一两句话"></textarea>
            </label>
          </div>
          <footer class="form-actions">
            <button type="button" class="btn-ghost" data-action="close-drawer">取消</button>
            <button type="submit" class="btn-primary">创建</button>
          </footer>
        </form>
      </aside>
    `;
  }

  function renderReminderForm(drawer) {
    const project = projectById[drawer.projectId] || currentProject();
    const preset = drawer.preset || {};
    const value = (name) => escapeHtml(preset[name] || "");
    const options = categories
      .map(
        (category) =>
          `<option value="${escapeHtml(category.id)}" ${category.id === preset.category ? "selected" : ""}>${escapeHtml(category.label)}</option>`
      )
      .join("");
    const sourceOptions = Object.keys(SOURCE_TYPE_META)
      .map(
        (type) =>
          `<option value="${escapeHtml(type)}" ${type === (preset.sourceType || "手动记录") ? "selected" : ""}>${escapeHtml(type)}</option>`
      )
      .join("");

    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭"></button>
      <aside class="drawer drawer--form" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <h2 class="drawer-title" id="drawer-title">添加任务</h2>
            <div class="drawer-subtitle">${escapeHtml(project?.name || "当前项目")}</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <form class="drawer-form" data-form="new-reminder" autocomplete="off">
          <div class="drawer-body form-body">
            <div class="field-row">
              <label class="field">
                <span class="field-label">类型</span>
                <select class="text-input" name="category" required>${options}</select>
              </label>
              <label class="field">
                <span class="field-label">等谁</span>
                <input class="text-input" name="wait" value="${value("wait")}" placeholder="如 贺旭" />
              </label>
            </div>
            <label class="field">
              <span class="field-label">事项</span>
              <input class="text-input" name="title" value="${value("title")}" required placeholder="做什么" />
            </label>
            <div class="field-row">
              <label class="field">
                <span class="field-label">时间</span>
                <input class="text-input" name="time" value="${value("time")}" placeholder="如 周一 5 点前" />
              </label>
              <label class="field">
                <span class="field-label">下一步</span>
                <input class="text-input" name="next" value="${value("next")}" placeholder="动作" />
              </label>
            </div>
            <div class="field-row">
              <label class="field">
                <span class="field-label">来源</span>
                <select class="text-input" name="sourceType">${sourceOptions}</select>
              </label>
              <label class="field">
                <span class="field-label">名称</span>
                <input class="text-input" name="sourceName" value="${value("sourceName")}" placeholder="如 现场补充" />
              </label>
            </div>
            <label class="field">
              <span class="field-label">原文</span>
              <textarea class="text-area" name="sourceQuote" rows="4" required placeholder="粘贴原话">${escapeHtml(preset.sourceQuote || "")}</textarea>
            </label>
          </div>
          <footer class="form-actions">
            <button type="button" class="btn-ghost" data-action="close-drawer">取消</button>
            <button type="submit" class="btn-primary">添加</button>
          </footer>
        </form>
      </aside>
    `;
  }

  function renderImportForm(drawer) {
    const projectOptions = projects
      .map(
        (project) =>
          `<option value="${escapeHtml(project.id)}" ${project.id === drawer.projectId ? "selected" : ""}>${escapeHtml(project.name)}</option>`
      )
      .join("");
    const typeOptions = INGEST_CHANNELS.map(
      (channel) =>
        `<option value="${escapeHtml(channel.type)}" ${channel.type === drawer.sourceType ? "selected" : ""}>${escapeHtml(channel.title)}</option>`
    ).join("");

    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭"></button>
      <aside class="drawer drawer--form" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <h2 class="drawer-title" id="drawer-title">导入</h2>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <form class="drawer-form" data-form="import-source" autocomplete="off">
          <div class="drawer-body form-body">
            <div class="field-row">
              <label class="field">
                <span class="field-label">项目</span>
                <select class="text-input" name="projectId">${projectOptions}</select>
              </label>
              <label class="field">
                <span class="field-label">类型</span>
                <select class="text-input" name="sourceType">${typeOptions}</select>
              </label>
            </div>
            <label class="field">
              <span class="field-label">名称</span>
              <input class="text-input" name="sourceName" placeholder="如 1218 现场转写" />
            </label>
            <label class="field">
              <span class="field-label">粘贴</span>
              <textarea class="text-area" name="content" rows="6" placeholder="粘贴项目卡、转写、随记或聊天"></textarea>
            </label>
            <label class="field">
              <span class="field-label">文件</span>
              <input class="text-input file-input" type="file" name="file" accept=".txt,.md,.csv,.json,.html,.pdf,.doc,.docx,.xls,.xlsx" />
            </label>
            <p class="form-note">${icon("link")} 文本可用；PDF/Word/Excel 仅登记</p>
          </div>
          <footer class="form-actions">
            <button type="button" class="btn-ghost" data-action="close-drawer">取消</button>
            <button type="submit" class="btn-primary">导入</button>
          </footer>
        </form>
      </aside>
    `;
  }

  function renderProductDrawer() {
    const product = productCards[0];
    if (!product) return "";
    const chips = (items) =>
      items.map((item) => `<span class="product-chip">${escapeHtml(item)}</span>`).join("");

    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭产品资料"></button>
      <aside class="drawer drawer--product" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">产品资料</div>
            <h2 class="drawer-title" id="drawer-title">${escapeHtml(product.name)}</h2>
            <div class="drawer-subtitle">${escapeHtml(product.category)}</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <div class="drawer-body product-card-body">
          <section class="product-block">
            <h3>标准包</h3>
            <div class="product-chips">${chips(product.standardPackage)}</div>
            <p>标准能力：${escapeHtml(product.capabilities.join(" / "))}</p>
          </section>
          <section class="product-block">
            <h3>按项目选配</h3>
            <div class="product-chips">${chips(product.options)}</div>
            <p>选配不默认包含；以项目实际配置为准。</p>
          </section>
          <section class="product-block">
            <h3>开发资料</h3>
            <p>${escapeHtml(product.development)}</p>
          </section>
          <section class="product-block product-block--action">
            <h3>借测 / 现场演示</h3>
            <p>${escapeHtml(product.loanDemo)}</p>
            <ol class="product-steps">
              <li>销售登记借测或现场演示需求</li>
              <li>工程团队确认样机和人员排期</li>
              <li>现场借测 / 演示后记录结果</li>
            </ol>
            <button type="button" class="btn-primary product-action-button" data-action="product-loan-task">
              ${icon("plus")}<span>登记借测 / 演示</span>
            </button>
          </section>
          <section class="product-block">
            <h3>定制接口 / 工具</h3>
            <p>${escapeHtml(product.customization)}</p>
          </section>
          <div class="product-source-note">
            ${icon("file-text")}
            <div>
              <strong>${escapeHtml(product.source)}</strong>
              <span>${escapeHtml(product.sourceMeta)}</span>
              <p>${escapeHtml(product.note)}</p>
            </div>
          </div>
        </div>
        <footer class="drawer-foot">${icon("lock")}<span>内部产品口径 · 以研发 / 工程确认为准</span></footer>
      </aside>
    `;
  }

  function projectProductContext(project) {
    return projectProductContexts[project?.id] || { needs: [], owned: [] };
  }

  function productName(productId) {
    return productCards.find((product) => product.id === productId)?.name || "产品";
  }

  function projectProductBrief(project) {
    const context = projectProductContext(project);
    const parts = [
      ...context.needs.map((item) => `${productName(item.productId)}（${item.status}）`),
      ...context.owned.map((item) => `已购：${item.name}（${item.status}）`)
    ];
    return parts.length ? parts.join("；") : "暂无产品 / 设备记录";
  }

  function renderProjectProductCard(item, owned = false) {
    return `
      <article class="project-product-card ${owned ? "is-owned" : ""}">
        <div class="project-product-head">
          <span class="project-product-icon">${icon(owned ? "layers" : "file-text")}</span>
          <strong>${escapeHtml(owned ? item.name : productName(item.productId))}</strong>
          <span class="project-product-status">${escapeHtml(item.status)}</span>
        </div>
        <dl class="project-product-facts">
          <div><dt>配置</dt><dd>${escapeHtml(item.config)}</dd></div>
          <div><dt>数量</dt><dd>${escapeHtml(item.quantity)}</dd></div>
          <div><dt>下一步</dt><dd>${escapeHtml(item.next)}</dd></div>
        </dl>
        <p>${escapeHtml(item.note)}</p>
        ${
          owned
            ? ""
            : `<button type="button" class="quiet-link project-product-link" data-action="open-product">查看 S2 产品资料</button>`
        }
      </article>
    `;
  }

  function renderProjectProductsDrawer(drawer) {
    const project = projectById[drawer?.projectId] || currentProject();
    if (!project) return "";
    const context = projectProductContext(project);
    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭项目产品卡"></button>
      <aside class="drawer drawer--project-products" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">项目产品卡</div>
            <h2 class="drawer-title" id="drawer-title">${escapeHtml(project.name)}</h2>
            <div class="drawer-subtitle">需求产品 ${context.needs.length} · 已购设备 ${context.owned.length}</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <div class="drawer-body project-products-body">
          <div class="project-products-brief">
            ${icon("layers")}
            <span>${escapeHtml(projectProductBrief(project))}</span>
          </div>
          <section class="project-products-section">
            <h3>需求产品</h3>
            ${
              context.needs.length
                ? context.needs.map((item) => renderProjectProductCard(item)).join("")
                : `<div class="project-products-empty">暂无需求产品记录。</div>`
            }
          </section>
          <section class="project-products-section">
            <h3>已购设备</h3>
            ${
              context.owned.length
                ? context.owned.map((item) => renderProjectProductCard(item, true)).join("")
                : `<div class="project-products-empty">暂无已购设备记录；需要时先确认型号、数量和验收状态。</div>`
            }
          </section>
          <div class="judgment-source">
            ${icon("alert")}
            <span>项目产品 / 设备记录来自当前项目字段与阶段判断；型号、配置和采购状态仍需向客户或工程团队确认。</span>
          </div>
        </div>
        <footer class="drawer-foot">${icon("layers")}<span>项目产品与已购设备</span></footer>
      </aside>
    `;
  }

  function projectJudgment(project) {
    if (!project) return null;
    if (project.judgments) return project.judgments;
    return {
      headline: project.summary || "先补齐项目材料，再形成判断。",
      people: [
        {
          name: project.ownerContact || "业主",
          role: "业主 / 对接",
          read: `当前阶段：${project.stage}；${project.stageHint || "待确认下一步"}。`,
          focus: project.nextMilestone || "下一步推进",
          caution: "以现场确认和原文为准。"
        },
        {
          name: project.agentContact || "代理",
          role: "代理 / 对接",
          read: `当前范围：${project.scope}。`,
          focus: project.nextContact || "沟通对象",
          caution: "对外承诺前先确认口径。"
        }
      ],
      business: `当前阶段：${project.stage}。${project.summary}`,
      priorities: project.summary,
      next: project.nextMilestone || "先补齐下一步信息。"
    };
  }

  function judgmentPersonFor(reminder, judgment) {
    if (!reminder || !judgment) return judgment?.people?.[0];
    const text = `${reminder.title || ""} ${reminder.next || ""} ${reminder.wait || ""}`;
    const rules = [
      [/画质|像素|照片|视频|S2|现场效果/, "袁工"],
      [/机器|配件|公司名|代理|抬头/, "贺旭"],
      [/样例|表|墩|版本|页码|索引/, "许工"]
    ];
    for (const [pattern, name] of rules) {
      if (pattern.test(text)) {
        const found = judgment.people.find((person) => person.name === name);
        if (found) return found;
      }
    }
    return (
      judgment.people.find(
        (person) =>
          reminder.wait &&
          (reminder.wait.includes(person.name) || person.name.includes(reminder.wait))
      ) || judgment.people[0]
    );
  }

  function renderJudgmentDrawer(drawer) {
    const project =
      projectById[drawer?.projectId] || currentProject();
    if (!project) return "";
    const judgment = projectJudgment(project);
    const riskChips = boundaries
      .filter((item) => item.projectId === project.id)
      .map((item) => `<span class="judgment-risk-chip">${escapeHtml(item.title)}</span>`)
      .join("");

    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭项目判断"></button>
      <aside class="drawer drawer--judgment" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">项目判断</div>
            <h2 class="drawer-title" id="drawer-title">${escapeHtml(project.name)}</h2>
            <div class="drawer-subtitle">${escapeHtml(project.stage)} · ${escapeHtml(project.stageHint || "待确认下一步")}</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <div class="drawer-body judgment-body">
          <div class="judgment-headline">${escapeHtml(judgment.headline)}</div>

          <section class="judgment-block">
            <h3>关键人判断</h3>
            <div class="judgment-people">
              ${judgment.people
                .map(
                  (person) => `
                    <article class="judgment-person">
                      <div class="judgment-person-top">
                        <strong>${escapeHtml(person.name)}</strong>
                        <span>${escapeHtml(person.role)}</span>
                      </div>
                      <p>${escapeHtml(person.read)}</p>
                      <div class="judgment-person-meta">
                        <span>关注：${escapeHtml(person.focus)}</span>
                        <span>${escapeHtml(person.caution)}</span>
                      </div>
                    </article>
                  `
                )
                .join("")}
            </div>
          </section>

          <section class="judgment-block">
            <h3>商业判断</h3>
            <p>${escapeHtml(judgment.business)}</p>
          </section>

          <section class="judgment-block">
            <h3>需求与优先级</h3>
            <p>${escapeHtml(judgment.priorities)}</p>
          </section>

          ${
            riskChips
              ? `<section class="judgment-block"><h3>风险与边界</h3><div class="judgment-risk-chips">${riskChips}</div></section>`
              : ""
          }

          <section class="judgment-block judgment-block--next">
            <h3>下一步</h3>
            <p>${escapeHtml(judgment.next)}</p>
          </section>

          <div class="judgment-source">
            ${icon("alert")}
            <span>判断基于当前项目材料与 AI 归纳，不等同于客户确认；关键结论请回到原文或向客户核实。</span>
          </div>
        </div>
        <footer class="drawer-foot">${icon("brief")}<span>项目与关键人判断</span></footer>
      </aside>
    `;
  }

  function renderDrawer() {
    document.body.classList.toggle("drawer-open", Boolean(state.drawer));
    if (!state.drawer) {
      els.drawer.innerHTML = "";
      return;
    }
    const drawer = state.drawer;
    if (drawer.kind === "brief") {
      els.drawer.innerHTML = renderBriefDrawer(drawer);
    } else if (drawer.kind === "product") {
      els.drawer.innerHTML = renderProductDrawer(drawer);
    } else if (drawer.kind === "judgment") {
      els.drawer.innerHTML = renderJudgmentDrawer(drawer);
    } else if (drawer.kind === "project-products") {
      els.drawer.innerHTML = renderProjectProductsDrawer(drawer);
    } else if (drawer.kind === "project-form") {
      els.drawer.innerHTML = renderProjectForm();
    } else if (drawer.kind === "reminder-form") {
      els.drawer.innerHTML = renderReminderForm(drawer);
    } else if (drawer.kind === "import-form") {
      els.drawer.innerHTML = renderImportForm(drawer);
    } else if (drawer.kind === "assist") {
      els.drawer.innerHTML = renderAssistDrawer(drawer);
    } else {
      els.drawer.innerHTML = renderEvidenceDrawer(drawer);
    }
  }

  function openReminderEvidence(reminderId) {
    const reminder = reminderById[reminderId];
    if (!reminder) return;
    state.drawer = {
      kind: "evidence",
      kicker: "来源",
      title: "原文",
      context: reminder.title,
      meta: `等 ${reminder.wait} · ${reminder.time}`,
      items: evidenceForReminder(reminder)
    };
    renderDrawer();
  }

  function openSourceEvidence(sourceId) {
    const source = sourceById[sourceId];
    if (!source) return;
    state.drawer = {
      kind: "evidence",
      kicker: "来源",
      title: source.type,
      context: source.name,
      meta: source.meta,
      items: evidenceForSource(sourceId),
      emptyMessage:
        source.status === "待解析" ? "文件已登记，待解析。" : undefined
    };
    renderDrawer();
  }

  function openBoundaryEvidence(boundaryId) {
    const boundary = boundaries.find((item) => item.id === boundaryId);
    if (!boundary) return;
    state.drawer = {
      kind: "evidence",
      kicker: "边界",
      title: "依据",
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

  function openProduct() {
    state.drawer = { kind: "product" };
    renderDrawer();
  }

  function openJudgment(projectId) {
    state.drawer = {
      kind: "judgment",
      projectId: projectId || state.projectId || projects[0]?.id
    };
    renderDrawer();
  }

  function openProjectProducts(projectId) {
    state.drawer = {
      kind: "project-products",
      projectId: projectId || state.projectId || projects[0]?.id
    };
    renderDrawer();
  }

  function openAssist(reminderId) {
    if (!reminderById[reminderId]) return;
    state.drawer = { kind: "assist", reminderId };
    renderDrawer();
  }

  async function copyAssistDraft() {
    const area = els.drawer.querySelector("[data-assist-text]");
    if (!area) return;
    const text = area.value;
    if (!text) {
      showToast("无内容");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast("已复制");
    } catch (error) {
      area.focus();
      area.select();
      const ok = document.execCommand("copy");
      showToast(ok ? "已复制" : "请手动复制");
    }
  }

  function approveAssist() {
    if (!state.drawer || state.drawer.kind !== "assist") return;
    const checkbox = els.drawer.querySelector("[data-assist-review]");
    if (!checkbox?.checked) {
      showToast("请先勾选");
      return;
    }
    const area = els.drawer.querySelector("[data-assist-text]");
    const reminderId = state.drawer.reminderId;
    assistData[reminderId] = {
      ...(assistData[reminderId] || {}),
      text: area ? area.value : "",
      reviewed: true
    };
    saveAssistData();
    renderAll({ preserveScroll: true });
    renderDrawer();
    showToast("已确认");
  }

  function reopenAssist() {
    if (!state.drawer || state.drawer.kind !== "assist") return;
    const reminderId = state.drawer.reminderId;
    assistData[reminderId] = {
      ...(assistData[reminderId] || {}),
      reviewed: false
    };
    saveAssistData();
    renderAll({ preserveScroll: true });
    renderDrawer();
  }

  function completeFromAssist() {
    if (!state.drawer || state.drawer.kind !== "assist") return;
    const reminderId = state.drawer.reminderId;
    if (!isAssistReviewed(reminderId)) {
      showToast("请先审核");
      return;
    }
    completedIds.add(reminderId);
    saveCompleted();
    state.drawer = null;
    renderDrawer();
    renderAll({ preserveScroll: true });
    showToast("已完成");
  }

  function closeDrawer() {
    state.drawer = null;
    renderDrawer();
  }

  function todayStamp() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  }

  function nextReminderId() {
    const max = reminders.reduce((value, reminder) => {
      const match = /^R(\d+)$/.exec(reminder.id);
      return match ? Math.max(value, Number(match[1])) : value;
    }, 0);
    return `R${max + 1}`;
  }

  function nextProjectCode() {
    let index = customData.projects.length + 1;
    let code = `NEW-${String(index).padStart(3, "0")}`;
    while (projects.some((project) => project.code === code)) {
      index += 1;
      code = `NEW-${String(index).padStart(3, "0")}`;
    }
    return code;
  }

  function trimValue(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function addProjectFromForm(form) {
    const values = Object.fromEntries(new FormData(form).entries());
    const id = `custom-project-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const owner = trimValue(values.owner);
    const agent = trimValue(values.agent);
    const project = {
      id,
      name: trimValue(values.name),
      code: nextProjectCode(),
      stage: trimValue(values.stage) || "需求沟通",
      stageHint: "手动创建",
      scope: "待补充",
      owner: owner || "待补充",
      ownerContact: trimValue(values.ownerContact),
      agent: agent || "待补充",
      agentContact: trimValue(values.agentContact),
      visitedAt: "—",
      nextContact: trimValue(values.nextContact) || "待补充",
      nextMilestone: trimValue(values.nextMilestone) || "待补充",
      sources: [],
      summary: trimValue(values.summary) || "手动创建",
      summaryBasis: "手动创建",
      deliverables: []
    };

    customData.projects.push(project);
    saveCustomData();
    rebuildData();
    state.view = "project";
    state.projectId = id;
    state.focusId = null;
    state.filter = "all";
    state.drawer = null;
    renderDrawer();
    renderAll({ resetScroll: true });
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2600);
  }

  function fileExtension(name) {
    const parts = String(name || "").toLowerCase().split(".");
    return parts.length > 1 ? parts.pop() : "";
  }

  async function addImportedSourceFromForm(form) {
    const values = Object.fromEntries(new FormData(form).entries());
    const fileInput = form.querySelector('input[name="file"]');
    const file = fileInput?.files?.[0] || null;
    let content = trimValue(values.content);
    let fileName = "";
    let pendingParse = false;

    if (file) {
      fileName = file.name;
      if (TEXT_FILE_EXTENSIONS.includes(fileExtension(file.name))) {
        try {
          content = await file.text();
        } catch (error) {
          showToast("读取失败");
          return;
        }
      } else {
        pendingParse = true;
      }
    }

    if (!content && !file) {
      showToast("请粘贴或选文件");
      return;
    }

    const projectId =
      trimValue(values.projectId) || state.projectId || projects[0]?.id || null;
    if (!projectId || !projectById[projectId]) {
      showToast("请选项目");
      return;
    }

    const sourceType = trimValue(values.sourceType) || "项目卡";
    const sourceMeta = SOURCE_TYPE_META[sourceType] || SOURCE_TYPE_META["项目卡"];
    const sourceName =
      trimValue(values.sourceName) || fileName || "未命名资料";
    const status = pendingParse ? "待解析" : "待提取";
    const sourceId = `import-source-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const meta = `${file ? "文件" : "粘贴"} · ${todayStamp()}`;
    const source = {
      id: sourceId,
      type: sourceType,
      name: sourceName,
      meta,
      hint: sourceMeta.hint,
      icon: sourceMeta.icon,
      status,
      origin: "import",
      importedAt: Date.now(),
      fileName,
      rawText: pendingParse ? "" : content
    };

    customData.sources.push(source);
    customData.links.push({ projectId, sourceId });
    saveCustomData();
    rebuildData();
    state.view = "ingest";
    state.projectId = projectId;
    state.focusId = null;
    state.drawer = null;
    renderDrawer();
    renderAll({ resetScroll: true });
    showToast(pendingParse ? "已登记，待解析" : "已导入，待提取");
  }

  function addReminderFromForm(form, projectId) {
    const values = Object.fromEntries(new FormData(form).entries());
    const sourceType = trimValue(values.sourceType) || "手动记录";
    const sourceMeta = SOURCE_TYPE_META[sourceType] || SOURCE_TYPE_META["手动记录"];
    const sourceId = `manual-source-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const sourceName = trimValue(values.sourceName) || "手动补充";
    const meta = `手动 · ${todayStamp()}`;
    const source = {
      id: sourceId,
      type: sourceType,
      name: sourceName,
      meta,
      hint: sourceMeta.hint,
      icon: sourceMeta.icon
    };
    const reminder = {
      id: nextReminderId(),
      projectId,
      category: trimValue(values.category) || "confirm",
      title: trimValue(values.title),
      wait: trimValue(values.wait) || "待补充",
      time: trimValue(values.time) || "未给时间",
      next: trimValue(values.next) || trimValue(values.title),
      evidence: [
        {
          sourceId,
          meta,
          quote: trimValue(values.sourceQuote)
        }
      ]
    };

    customData.sources.push(source);
    customData.reminders.push(reminder);
    customData.links.push({ projectId, sourceId });
    saveCustomData();
    rebuildData();
    state.view = "project";
    state.projectId = projectId;
    state.focusId = reminder.id;
    state.drawer = null;
    renderDrawer();
    renderAll({ resetScroll: true });
  }

  function toggleReminder(reminderId) {
    if (!reminderById[reminderId]) return;
    const wasDone = completedIds.has(reminderId);
    const before =
      state.view === "conversation"
        ? allWorkflows().find((item) => item.id === state.workflowId)
        : null;
    const beforeText = before ? workflowStageText(before) : null;

    if (wasDone) {
      completedIds.delete(reminderId);
    } else {
      completedIds.add(reminderId);
    }
    saveCompleted();

    if (state.view === "conversation") {
      const after = allWorkflows().find((item) => item.id === state.workflowId);
      if (after) {
        const afterText = workflowStageText(after);
        if (beforeText !== afterText) {
          ensureChatThread(after);
          const info = workflowStageInfo(after);
          const message = after.complete
            ? `「${after.title}」完成了。`
            : wasDone
              ? `已恢复一项任务，现在回到「${info.title}」。`
              : `这一步完成了，现在进入「${info.title}」。`;
          state.chatThreads[after.id].push({ role: "assistant", text: message });
        }
      }
    }

    renderAll({ preserveScroll: true });
    if (state.view === "conversation") {
      requestAnimationFrame(() => {
        const chatScroll = els.main.querySelector(".chat-scroll");
        if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight;
      });
    }
  }

  function openProject(projectId, focusId = null) {
    const project = projectById[projectId] || projects[0];
    if (!project) return;
    state.view = "project";
    state.workflowId = null;
    state.taskId = null;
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
        state.workflowId = null;
        state.taskId = null;
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      case "go-projects":
        state.view = "projects";
        state.workflowId = null;
        state.taskId = null;
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      case "go-ingest":
        state.view = "ingest";
        state.workflowId = null;
        state.taskId = null;
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      case "go-assistant":
        state.view = "assistant";
        state.workflowId = null;
        state.taskId = null;
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      case "open-conversation": {
        const workflow = allWorkflows().find(
          (item) => item.id === target.dataset.workflowId
        );
        if (!workflow) break;
        state.view = "conversation";
        state.workflowId = workflow.id;
        state.taskId = null;
        state.projectId = workflow.project.id;
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      }
      case "open-workflow": {
        const workflow = allWorkflows().find(
          (item) => item.id === target.dataset.workflowId
        );
        if (!workflow) break;
        state.view = "workflow";
        state.workflowId = workflow.id;
        state.taskId = null;
        state.projectId = workflow.project.id;
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      }
      case "open-task": {
        const reminder = reminderById[target.dataset.taskId];
        if (!reminder || !fileJobs[reminder.id]) break;
        const workflow = allWorkflows().find((item) =>
          item.stages.some((stage) => stage.ids.includes(reminder.id))
        );
        state.view = "task";
        state.taskId = reminder.id;
        state.workflowId = workflow?.id || null;
        state.projectId = reminder.projectId;
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      }
      case "open-product":
        openProduct();
        break;
      case "open-judgment":
        openJudgment(target.dataset.projectId);
        break;
      case "open-project-products":
        openProjectProducts(target.dataset.projectId);
        break;
      case "product-loan-task": {
        const projectId = state.projectId || projects[0]?.id;
        if (!projectId) break;
        state.drawer = {
          kind: "reminder-form",
          projectId,
          preset: {
            category: "internal",
            title: "登记汐眼 S2 借测 / 现场演示需求",
            wait: "工程团队",
            time: "未给时间",
            next: "提交借测 / 演示需求，等工程排期",
            sourceType: "产品说明",
            sourceName: "汐眼 S2 内部产品说明",
            sourceQuote:
              "销售可以登记借测和现场演示的需求；样机和人员由工程团队统一排期，定制接口或工具由研发评估。"
          }
        };
        renderDrawer();
        break;
      }
      case "toggle-home-project": {
        const projectId = target.dataset.projectId;
        if (!projectId) break;
        if (state.collapsedHomeProjects.has(projectId)) {
          state.collapsedHomeProjects.delete(projectId);
        } else {
          state.collapsedHomeProjects.add(projectId);
        }
        saveUiState();
        renderAll({ preserveScroll: true });
        break;
      }
      case "toggle-project": {
        const projectId = target.dataset.projectId;
        if (!projectId) break;
        if (state.collapsedAssistantProjects.has(projectId)) {
          state.collapsedAssistantProjects.delete(projectId);
        } else {
          state.collapsedAssistantProjects.add(projectId);
        }
        saveUiState();
        renderAll({ preserveScroll: true });
        break;
      }
      case "toggle-all-projects": {
        const workflows = allWorkflows();
        const projectIds = projects
          .filter((project) =>
            workflows.some((workflow) => workflow.project.id === project.id)
          )
          .map((project) => project.id);
        const allCollapsed =
          projectIds.length > 0 &&
          projectIds.every((projectId) =>
            state.collapsedAssistantProjects.has(projectId)
          );
        if (allCollapsed) {
          projectIds.forEach((projectId) =>
            state.collapsedAssistantProjects.delete(projectId)
          );
        } else {
          projectIds.forEach((projectId) =>
            state.collapsedAssistantProjects.add(projectId)
          );
        }
        saveUiState();
        renderAll({ preserveScroll: true });
        break;
      }
      case "pin-project": {
        const projectId = target.dataset.projectId;
        if (!projectId) break;
        if (state.pinnedProjects.has(projectId)) {
          state.pinnedProjects.delete(projectId);
        } else {
          state.pinnedProjects.add(projectId);
        }
        saveUiState();
        renderAll({ preserveScroll: true });
        break;
      }
      case "pin-conversation": {
        const workflowId = target.dataset.workflowId;
        if (!workflowId) break;
        if (state.pinnedConversations.has(workflowId)) {
          state.pinnedConversations.delete(workflowId);
        } else {
          state.pinnedConversations.add(workflowId);
        }
        saveUiState();
        renderAll({ preserveScroll: true });
        break;
      }
      case "chat-quick":
        sendChatText(target.dataset.text || "");
        break;
      case "import-source":
        state.drawer = {
          kind: "import-form",
          sourceType: target.dataset.sourceType || "项目卡",
          projectId: state.projectId || projects[0]?.id || null
        };
        renderDrawer();
        break;
      case "new-project":
        state.drawer = { kind: "project-form" };
        renderDrawer();
        break;
      case "new-reminder":
        state.drawer = {
          kind: "reminder-form",
          projectId: target.dataset.projectId || state.projectId
        };
        renderDrawer();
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
      case "open-assist":
        openAssist(target.dataset.reminderId);
        break;
      case "copy-assist":
        copyAssistDraft();
        break;
      case "approve-assist":
        approveAssist();
        break;
      case "reopen-assist":
        reopenAssist();
        break;
      case "complete-assist":
        completeFromAssist();
        break;
      case "download-sample":
        downloadSampleTemplate();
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

    document.addEventListener("submit", async (event) => {
      const form = event.target.closest("form[data-form]");
      if (!form) return;
      event.preventDefault();
      if (form.dataset.form === "new-project") {
        addProjectFromForm(form);
      } else if (form.dataset.form === "new-reminder" && state.drawer?.projectId) {
        addReminderFromForm(form, state.drawer.projectId);
      } else if (form.dataset.form === "import-source") {
        await addImportedSourceFromForm(form);
      } else if (form.dataset.form === "chat") {
        const input = form.querySelector('input[name="message"]');
        const text = input?.value || "";
        if (input) input.value = "";
        sendChatText(text);
      }
    });

    document.addEventListener("input", (event) => {
      const area = event.target.closest("textarea[data-assist-text]");
      if (!area || !state.drawer || state.drawer.kind !== "assist") return;
      const reminderId = state.drawer.reminderId;
      assistData[reminderId] = {
        ...(assistData[reminderId] || {}),
        text: area.value
      };
      saveAssistData();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.drawer) {
        closeDrawer();
      }
    });
  }

  function init() {
    if (!DATA || !els.sidebar || !els.main || !els.drawer) return;
    rebuildData();
    state.projectId = projects[0]?.id || null;
    completedIds = loadCompleted();
    loadUiState();
    bindEvents();
    renderSidebar();
    renderDesktopTopbar();
    renderMain();
    renderMobileChrome();
    renderDrawer();
  }

  init();
})();

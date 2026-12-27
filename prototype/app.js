(() => {
  "use strict";

  const DATA = window.APP_DATA;
  const { brand, categories, boundaries, briefPriority } = DATA;

  const STORAGE_KEY = "next-step-completed-v1";
  const CUSTOM_KEY = "next-step-custom-v1";

  const categoryById = Object.fromEntries(categories.map((item) => [item.id, item]));
  const SOURCE_TYPE_META = {
    "项目卡": { icon: "file-text", hint: "手动补充的项目信息" },
    "录音转写": { icon: "audio", hint: "手动补充的现场转写" },
    "销售随记": { icon: "note", hint: "手动补充的销售随记" },
    "微信聊天": { icon: "chat", hint: "手动补充的聊天消息" },
    "文档": { icon: "file-text", hint: "导入的文档或表格" },
    "手动记录": { icon: "note", hint: "林可手动补充的来源" }
  };

  const INGEST_CHANNELS = [
    { type: "项目卡", title: "项目卡", hint: "销售系统 / 表格", icon: "file-text" },
    { type: "录音转写", title: "录音转写", hint: "录音设备 / 会议转写", icon: "audio" },
    { type: "销售随记", title: "销售随记", hint: "手机便签 / 文本", icon: "note" },
    { type: "微信聊天", title: "微信聊天", hint: "微信 / 企业微信", icon: "chat" },
    { type: "文档", title: "文档 / 表格", hint: "PDF / Word / Excel", icon: "file-text" }
  ];

  const AUTO_SYNC_CONNECTORS = [
    { name: "销售系统 / CRM", mode: "API", status: "待授权", icon: "layers" },
    { name: "录音 / 会议工具", mode: "服务商接口", status: "待接入", icon: "audio" },
    { name: "飞书 / 企业微信", mode: "授权连接", status: "待授权", icon: "chat" },
    { name: "邮箱 / 网盘", mode: "附件同步", status: "待接入", icon: "file-text" }
  ];

  const TEXT_FILE_EXTENSIONS = ["txt", "md", "csv", "json", "html"];

  const ASSIST_KEY = "next-step-assist-v1";

  const ASSIST_DRAFTS = {
    R1: {
      outputLabel: "给贺旭的一页样例说明",
      summary: "已准备一页样例模板和跟进说明；模板暂用占位素材。",
      sample: true,
      draft:
        "贺工，先发你一版望桐桥巡查一页样例的草稿（已标「样例」，当前用占位素材，不代表望桐实拍）。目录按桥、墩、侧别、文件名和视频时间码组织；7 号/8 号墩和侧别还想请你再确认一下。确认后我替换成可用样片，周一 5 点前发你，麻烦转袁工。",
      missing: [
        "把模板中的占位素材替换为可用的其他场景样例图片／视频",
        "确认 7 号／8 号墩、侧别和日期",
        "如拿到许工小表，按最终字段调整"
      ]
    },
    R2: {
      outputLabel: "机器报价说明（单独给贺旭）",
      summary: "已准备单独发给贺旭的报价说明，价格和配置保留待补位。",
      draft:
        "贺工，机器价格我单独发你，抬头开沅砺，不会放进给袁工的版本。标准包和配件配置我按确认后的口径列给你。\n\n机器价格：【待确认】\n标准包：【待确认】\n配件：【待贺旭回复】",
      missing: ["机器价格", "标准包及配件配置", "确认抬头信息是否完整"]
    },
    R3: {
      outputLabel: "7 号墩表补列后的发送说明",
      summary: "已准备补列后的发送说明；源文件缺失，需你先处理并导出 PDF。",
      draft:
        "贺工，望桐 7 号墩表我补回最右列后重新导出一份 PDF 发你，请查收。如果还有其他列缺失，我再调整。",
      missing: [
        "找到望桐 7 号墩表原文件（导出包中没有该 xlsx）",
        "补回最右列并重新导出 PDF",
        "发送前核对 7 号／8 号墩与侧别"
      ]
    },
    R4: {
      outputLabel: "问闫姐的单桥报价说明",
      summary: "已把两座、单座和差旅口径整理成一条询问。",
      draft:
        "闫姐，项目卡上 6.8 万是望桐、南渡两座的口头估算，差旅还没算。现在现场只谈望桐一座，想请你帮我确认：只跑望桐怎么算？差旅要不要单独计？口径确认后我再报给贺旭。",
      missing: ["闫姐确认的单桥报价", "差旅是否计入", "确认后同步给贺旭"]
    },
    R5: {
      outputLabel: "确认 7／8 号墩位置的消息",
      summary: "已整理成向贺旭、袁工核对 7 号、8 号墩位置的说明。",
      draft:
        "贺工、袁工，关于旧照片里 7 号墩、8 号墩的位置，想再确认一下：许工小表里填的「7号」具体指哪一页、哪个墩？现场看到的 17 是页码，不是 17 号墩。确认后我再按这个口径做一页样例。",
      missing: ["许工小表中的位置字段", "7／8 号墩与旧照片的对应关系"]
    },
    R6: {
      outputLabel: "确认最终确认版二的消息",
      summary: "已准备向贺旭确认当前有效版本和 17 页含义的消息。",
      draft:
        "贺工，想跟你确认「最终确认版二」是不是当前有效版本？文件是 17 页，17 是页码，不是 17 号墩。我按这份核对样例，避免用到旧版。",
      missing: ["确认当前有效版本", "确认是否以最终确认版二为准"]
    },
    R7: {
      outputLabel: "确认南渡范围的消息",
      summary: "已准备向袁工确认望桐、南渡范围的消息。",
      draft:
        "袁工，项目卡上写的是望桐、南渡两座桥一起看，但现场只确认了望桐。想确认南渡是否进本期范围；如果这期只报望桐，我就按单桥准备，不把南渡写进本期。",
      missing: ["南渡是否列入本期", "若列入，对应的报价口径"]
    },
    R8: {
      outputLabel: "公司名取舍的确认消息",
      summary: "已准备向贺旭确认「公司名先别放」具体范围的消息。",
      draft:
        "贺工，「公司名先别放」我想再确认一下具体指哪家公司、哪些内容。发给袁工的版本里我会按你的口径去掉，确认后再发。",
      missing: ["具体公司名及其出现位置", "哪些材料版本需要去掉"]
    },
    R9: {
      outputLabel: "配件确认消息",
      summary: "已准备向贺旭追问配件名称的消息。",
      draft:
        "贺工，上次你提到干活的人还提了个配件，方便说下具体是什么、是否影响配置和报价吗？我确认后再补进去。",
      missing: ["配件名称与配置要求", "是否影响机器报价"]
    },
    R10: {
      outputLabel: "照片跳视频需求的回复草稿",
      summary: "已准备先接需求、不先承诺能力的回复草稿；需内部确认后再发。",
      draft:
        "袁工，你提到的「点照片跳到视频对应秒数」我记下了。这个能力我这边还要和内部确认一下，确认后再回复你，暂时不把它写成我们已经答应的功能。",
      missing: ["确认产品是否支持该能力", "确认如不支持时的替代方案", "内部确认后再发送"]
    },
    R11: {
      outputLabel: "S2 像素／画质说明",
      summary: "已准备向袁工解释像素、画质的说明框架，具体参数待补。",
      draft:
        "袁工，关于照片清晰度，我把 S2 的像素、相机配置和画质边界整理一下，方便你判断现场拍回来的照片能不能满足要求。我先确认准确参数，再发你说明。",
      missing: ["S2 的分辨率／相机配置", "可用样片", "如客户问视频清晰度，需补充对应参数"]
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
    filter: "all",
    completedOpen: false,
    focusId: null,
    drawer: null
  };

  const els = {
    sidebar: document.getElementById("sidebar"),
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

  function renderSidebar() {
    const totalPending = pendingAll().length;
    const isHome = state.view === "home";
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
        <button
          type="button"
          class="nav-item ${isIngest ? "is-active" : ""}"
          data-action="go-ingest"
          aria-current="${isIngest ? "page" : "false"}"
        >
          <span class="nav-icon">${icon("link")}</span>
          <span class="nav-label">接入资料</span>
        </button>
      </nav>

      <section class="sidebar-section" aria-label="客户项目">
        <div class="sidebar-section-head">
          <span>客户项目</span>
          <span class="sidebar-section-count">${projects.length}</span>
        </div>
        <div class="project-list">${projectItems}</div>
        <button type="button" class="side-add" data-action="new-project">
          ${icon("plus")}<span>新建项目</span>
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
        <div class="internal-note">${icon("lock")}<span>仅用于销售内部准备</span></div>
      </div>
    `;
  }

  function renderMobileChrome() {
    if (!els.mobileTopbar || !els.mobileTabs) return;
    const totalPending = pendingAll().length;
    const isHome = state.view === "home";
    const isProjects = state.view === "projects" || state.view === "project";
    const isIngest = state.view === "ingest";

    els.mobileTopbar.innerHTML = `
      <span class="brand-mark brand-mark--mobile" aria-hidden="true">${icon("arrow-up-right")}</span>
      <span class="mobile-brand">
        <span class="brand-name">${escapeHtml(brand.name)}</span>
      </span>
      <span class="avatar avatar--mobile">${escapeHtml(brand.user.initial)}</span>
    `;

    els.mobileTabs.innerHTML = `
      <button
        type="button"
        class="tab-item ${isHome ? "is-active" : ""}"
        data-action="go-home"
        aria-current="${isHome ? "page" : "false"}"
      >
        ${icon("sparkles")}
        <span>提醒</span>
        <span class="tab-badge">${totalPending}</span>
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
                <span class="filter-label filter-label--long">${escapeHtml(filter.label)}</span>
                <span class="filter-label filter-label--short">${escapeHtml(shortLabels[filter.id] || filter.label)}</span>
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
            class="assist-button ${isAssistReviewed(reminder.id) ? "is-reviewed" : ""}"
            data-action="open-assist"
            data-reminder-id="${escapeHtml(reminder.id)}"
            title="AI 帮办：${escapeHtml(reminder.title)}"
          >
            ${icon("sparkles")}<span>${isAssistReviewed(reminder.id) ? "已审核" : "AI帮办"}</span>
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

    return `
      <div class="content">
        <header class="page-head">
          <div class="page-head-copy">
            <h1 class="page-title">提醒中心</h1>
          </div>
        </header>

        ${renderFilterBar(pending)}
        ${renderGroups(filteredPending, { context: "home" })}
        ${renderCompletedSection(filteredDone, { context: "home" })}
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
        ${
          source.status
            ? `<span class="source-card-status">${escapeHtml(source.status)}</span>`
            : `<span class="source-card-count">${count}<small>处引用</small></span>`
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
          <span class="project-code">${escapeHtml(project.code)}</span>
          <span class="project-tile-count">${pending}<small>未闭环</small></span>
        </span>
        <span class="project-tile-name">${escapeHtml(project.name)}</span>
        <span class="project-tile-meta">${escapeHtml(project.owner)} · ${escapeHtml(project.stage)}</span>
        <span class="project-tile-next">${icon("clock")}<span>${escapeHtml(project.nextMilestone)}</span></span>
        <span class="project-tile-foot">
          <span>${project.sources.length} 份来源</span>
          ${icon("arrow-right")}
        </span>
      </button>
    `;
  }

  function renderProjectsPage() {
    return `
      <div class="content content--projects">
        <header class="page-head">
          <div class="page-head-copy">
            <h1 class="page-title">客户项目</h1>
          </div>
        </header>

        <div class="project-grid">
          ${projects.map(renderProjectTile).join("")}
          <button type="button" class="project-add-tile" data-action="new-project">
            <span class="project-add-icon">${icon("plus")}</span>
            <strong>新建项目</strong>
          </button>
        </div>
      </div>
    `;
  }

  function renderDeliverableCard(deliverable) {
    return `
      <article class="deliverable-card">
        <div class="deliverable-top">
          <span class="deliverable-label">客户交付要求</span>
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
          <span>${escapeHtml(project?.name || "未关联项目")} · ${escapeHtml(source.type)}</span>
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
            <h1 class="page-title">接入资料</h1>
          </div>
          <button type="button" class="btn-primary btn-small" data-action="import-source">
            ${icon("plus")}<span>导入资料</span>
          </button>
        </header>

        ${
          imported.length
            ? `<section class="ingest-section">
                <div class="ingest-section-head">
                  <h2>最近接入</h2>
                </div>
                <div class="recent-list">${imported.map(renderRecentImport).join("")}</div>
              </section>`
            : ""
        }

        <section class="ingest-section">
          <div class="ingest-section-head">
            <h2>手动入口</h2>
            <span class="ingest-status">当前可用</span>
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
            <span class="ingest-status ingest-status--muted">待接入</span>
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
          ${icon("arrow-left")}<span>提醒中心</span>
        </button>

        <header class="project-head">
          <div class="project-head-main">
            <h1 class="project-title">${escapeHtml(project.name)}</h1>
            <div class="project-tags">
              <span class="project-code">${escapeHtml(project.code)}</span>
              <span class="project-tag">${escapeHtml(project.stage)}</span>
              <span class="project-tag project-tag-muted">${escapeHtml(project.stageHint)}</span>
            </div>
          </div>
        </header>

        <div class="project-summary-row">
          <p class="project-lede">${escapeHtml(project.summary || "尚未补充项目摘要。")}</p>
          <span class="ai-tag">${icon(project.summaryBasis === "手动创建" ? "note" : "sparkles")} ${escapeHtml(project.summaryBasis || "来源整理")}</span>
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
            <strong class="meta-value">${escapeHtml(project.visitedAt || "—")}</strong>
            <span class="meta-sub">${project.visitedAt && project.visitedAt !== "—" ? "现场拜访" : "手动创建"}</span>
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
          </span>
          <span class="brief-banner-arrow">${icon("arrow-right")}</span>
        </button>

        <div class="project-layout">
          <div class="project-main">
            <div class="section-head">
              <div>
                <h2 class="section-title">未闭环事项</h2>
              </div>
              <div class="section-head-actions">
                <button
                  type="button"
                  class="mini-action"
                  data-action="new-reminder"
                  data-project-id="${escapeHtml(project.id)}"
                >
                  ${icon("plus")}<span>添加提醒</span>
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
                        <h2 class="section-title">交付要求</h2>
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
                        <h2 class="section-title">关键边界</h2>
                      </div>
                    </div>
                    <div class="boundary-list">${boundaryCards}</div>
                  </section>`
                : ""
            }

            <section class="aside-block">
              <div class="section-head section-head--compact">
                <div>
                  <h2 class="section-title">来源材料</h2>
                </div>
                <button type="button" class="mini-action" data-action="go-ingest">
                  ${icon("plus")}<span>接入</span>
                </button>
              </div>
              ${
                projectSources
                  ? `<div class="source-list">${projectSources}</div>`
                  : `<p class="source-empty">还没有来源材料。可以到「接入资料」导入项目卡、转写或文档。</p>`
              }
            </section>
          </aside>
        </div>
      </div>
    `;
  }

  function renderMain() {
    const focusId = state.focusId;
    els.main.innerHTML =
      state.view === "home"
        ? renderHome()
        : state.view === "projects"
          ? renderProjectsPage()
          : state.view === "ingest"
            ? renderIngestPage()
            : renderProject();
    document.title =
      state.view === "home"
        ? "提醒中心 · 下一步"
        : state.view === "projects"
          ? "客户项目 · 下一步"
          : state.view === "ingest"
            ? "接入资料 · 下一步"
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
    renderMobileChrome();
    if (preserveScroll) {
      els.main.scrollTop = previousScroll;
    } else if (resetScroll) {
      els.main.scrollTop = 0;
    }
  }

  function renderEvidenceItems(items, emptyMessage) {
    if (!items.length) {
      return `<p class="drawer-empty">${escapeHtml(emptyMessage || "这份来源暂时没有可展示的摘录。")}</p>`;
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
            <div class="eyebrow">内部使用 · ${escapeHtml(project.summaryBasis || "来源整理")}</div>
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
          <span>内部使用，不自动发送；请以原文核对</span>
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
body { margin: 0; background: #f4f0e7; color: #26382f; font-family: "Microsoft YaHei", "PingFang SC", sans-serif; }
.page { width: 210mm; min-height: 297mm; margin: 0 auto; padding: 12mm; background: #fffdf8; box-shadow: 0 8px 30px rgba(30, 45, 36, 0.12); }
.screen-note { margin-bottom: 10mm; padding: 9px 12px; border: 1px dashed #c7b38e; border-radius: 8px; background: #fbf3e2; color: #7c6239; font-size: 12px; line-height: 1.6; }
.top { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding-bottom: 14px; border-bottom: 2px solid #244c3d; }
.brand { color: #9a7d4d; font-size: 11px; letter-spacing: 0.08em; }
h1 { margin: 7px 0 0; font-size: 25px; line-height: 1.2; }
.stamp { flex: none; padding: 5px 13px; border: 2px solid #b75f42; border-radius: 6px; color: #b75f42; font-size: 18px; font-weight: 700; transform: rotate(-4deg); }
.meta { display: flex; flex-wrap: wrap; gap: 8px 22px; margin-top: 14px; color: #6c746b; font-size: 11px; line-height: 1.6; }
.meta b { color: #34443a; }
.lead { margin: 16px 0 12px; padding: 10px 12px; border-left: 3px solid #d1b17d; background: #faf3e4; color: #745b35; font-size: 11px; line-height: 1.65; }
table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 10.5px; }
th, td { padding: 9px 8px; border: 1px solid #d8d0c0; text-align: left; vertical-align: top; }
th { background: #f1eadc; color: #5b604f; font-size: 10px; white-space: nowrap; }
td.time { color: #9a633b; font-weight: 700; white-space: nowrap; }
.photos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 15px; }
.photo { display: flex; aspect-ratio: 4 / 3; align-items: flex-end; justify-content: center; padding: 8px; border: 1px dashed #c9beaa; border-radius: 8px; background: linear-gradient(145deg, #eee6d7, #f9f5ec); color: #9b8c73; font-size: 10px; text-align: center; }
.footer { display: flex; justify-content: space-between; gap: 20px; margin-top: 18px; padding-top: 10px; border-top: 1px dashed #d6cbbb; color: #8c8474; font-size: 10px; line-height: 1.55; }
@media print { body { background: #fff; } .page { width: auto; min-height: 0; margin: 0; padding: 0; box-shadow: none; } .screen-note { display: none; } }
</style>
</head>
<body>
<div class="page">
  <div class="screen-note">AI 帮办草稿：请把占位素材替换为已授权的其他场景样片，核对 7／8 号墩、侧别和日期；确认后再导出 PDF 发给客户。此提示不会打印。</div>
  <div class="top">
    <div>
      <div class="brand">沧汀水下科技 · 内部样例</div>
      <h1>望桐桥巡查影像目录</h1>
    </div>
    <div class="stamp">样例</div>
  </div>
  <div class="meta">
    <span><b>项目：</b>北洄河跨河桥梁水下巡查</span>
    <span><b>编制：</b>林可 · 销售</span>
    <span><b>版本：</b>一页样例草稿</span>
  </div>
  <div class="lead">本页是按目录定位照片、按照片回跳视频的样例结构。当前使用占位素材，不代表望桐桥实拍；只做巡查影像目录，不含检测、评估或病害等级。</div>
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
    <span>样例说明：本页只展示目录组织方式，需替换为真实授权样片后使用。</span>
    <span>沧汀水下科技 · 内部准备</span>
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
    showToast("样例模板已下载");
  }

  function renderAssistDrawer(drawer) {
    const reminder = reminderById[drawer.reminderId];
    if (!reminder) return "";
    const project = projectById[reminder.projectId] || currentProject();
    const category = categoryById[reminder.category];
    const assist = assistContentFor(reminder);
    const saved = assistData[reminder.id] || {};
    const text = typeof saved.text === "string" ? saved.text : assist.draft;
    const reviewed = Boolean(saved.reviewed);
    const missing = assist.missing || [];
    const sourceCount = uniqueSourceIds(reminder).length;

    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭 AI 帮办"></button>
      <aside class="drawer drawer--assist" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">内部 Agent（模拟） · ${reviewed ? "已审核" : "待你审核"}</div>
            <h2 class="drawer-title" id="drawer-title">${escapeHtml(assist.outputLabel || "下一步草稿")}</h2>
            <div class="drawer-subtitle">${escapeHtml(project?.name || "")} · ${escapeHtml(category?.label || "")}</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>

        <div class="drawer-body assist-body">
          <div class="assist-task">
            <span class="assist-task-label">对应事项</span>
            <p>${escapeHtml(reminder.title)}</p>
          </div>

          <div class="agent-strip" aria-label="内部 Agent 模拟执行记录">
            <div class="agent-strip-head">
              <span class="agent-dot" aria-hidden="true"></span>
              <strong>内部 Agent</strong>
              <span>模拟执行</span>
            </div>
            <div class="agent-steps">
              <span class="agent-step is-done">${icon("check")}<span>读取任务</span></span>
              <span class="agent-step is-done">${icon("check")}<span>核对 ${sourceCount} 条来源</span></span>
              <span class="agent-step is-done">${icon("check")}<span>生成${assist.sample ? "样例模板与说明" : "沟通草稿"}</span></span>
              <span class="agent-step ${reviewed ? "is-done" : "is-current"}">${icon(reviewed ? "check" : "clock")}<span>${reviewed ? "销售已审核" : "等待销售审核"}</span></span>
            </div>
          </div>

          ${assist.summary ? `<p class="assist-summary">${icon("sparkles")}<span>${escapeHtml(assist.summary)}</span></p>` : ""}

          <label class="field">
            <span class="field-label">${
              assist.sample
                ? reviewed
                  ? "给贺旭的说明"
                  : "给贺旭的说明（可修改）"
                : reviewed
                  ? "草稿"
                  : "草稿（可直接修改）"
            }</span>
            <textarea class="text-area assist-text" data-assist-text data-reminder-id="${escapeHtml(reminder.id)}" ${reviewed ? "readonly" : ""}>${escapeHtml(text)}</textarea>
          </label>

          ${
            missing.length
              ? `<section class="assist-missing">
                  <h3>还需要你确认</h3>
                  <ul>${missing.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
                </section>`
              : ""
          }

          <section class="assist-review-box ${reviewed ? "is-reviewed" : ""}">
            ${
              reviewed
                ? `<div class="assist-reviewed">${icon("check-circle")}<span>已由林可审核采用</span></div>
                   <p>下一步：在微信／邮件中发送或提交；完成后可点下方「我已执行，标记完成」，或回到提醒中心处理。</p>`
                : `<label class="assist-check">
                     <input type="checkbox" data-assist-review />
                     <span>我已核对收件人、事实、金额／时间和附件／文件</span>
                   </label>
                   <p>内部 Agent 只准备草稿，不会自动发送。</p>`
            }
          </section>
        </div>

        <footer class="assist-actions">
          <button type="button" class="btn-ghost" data-action="copy-assist">${icon("link")}<span>复制草稿</span></button>
          ${
            assist.sample
              ? `<button type="button" class="btn-ghost" data-action="download-sample">${icon("file-text")}<span>下载样例模板</span></button>`
              : ""
          }
          ${
            reviewed
              ? `<button type="button" class="btn-ghost" data-action="reopen-assist">${icon("rotate-ccw")}<span>修改后重审</span></button>
                 <button type="button" class="btn-primary" data-action="complete-assist">${icon("check")}<span>我已执行，标记完成</span></button>`
              : `<button type="button" class="btn-primary" data-action="approve-assist">${icon("check")}<span>确认采用</span></button>`
          }
        </footer>
        <div class="assist-footnote">${icon("lock")}<span>内部 Agent 只准备草稿；发送与提交由你审核后完成。</span></div>
      </aside>
    `;
  }

  function renderProjectForm() {
    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭新建项目"></button>
      <aside class="drawer drawer--form" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">接入新项目</div>
            <h2 class="drawer-title" id="drawer-title">新建客户项目</h2>
            <div class="drawer-subtitle">先用同一套项目结构接进来；后续再把 AI 自动提取接到这条流程。</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <form class="drawer-form" data-form="new-project" autocomplete="off">
          <div class="drawer-body form-body">
            <label class="field">
              <span class="field-label">项目名称 <em>必填</em></span>
              <input class="text-input" name="name" required placeholder="例如：北洄河跨河桥梁水下巡查" />
            </label>
            <div class="field-row">
              <label class="field">
                <span class="field-label">业主 / 客户</span>
                <input class="text-input" name="owner" placeholder="客户或业主单位" />
              </label>
              <label class="field">
                <span class="field-label">客户联系人</span>
                <input class="text-input" name="ownerContact" placeholder="姓名或角色" />
              </label>
            </div>
            <div class="field-row">
              <label class="field">
                <span class="field-label">代理单位</span>
                <input class="text-input" name="agent" placeholder="可选" />
              </label>
              <label class="field">
                <span class="field-label">代理联系人</span>
                <input class="text-input" name="agentContact" placeholder="可选" />
              </label>
            </div>
            <div class="field-row">
              <label class="field">
                <span class="field-label">当前阶段</span>
                <input class="text-input" name="stage" placeholder="例如：需求沟通" />
              </label>
              <label class="field">
                <span class="field-label">下一节点</span>
                <input class="text-input" name="nextMilestone" placeholder="例如：周五前发资料清单" />
              </label>
            </div>
            <label class="field">
              <span class="field-label">下一次联系</span>
              <input class="text-input" name="nextContact" placeholder="例如：贺旭 → 袁工" />
            </label>
            <label class="field">
              <span class="field-label">项目摘要</span>
              <textarea class="text-area" name="summary" rows="3" placeholder="用 1～2 句话说明项目背景与当前重点"></textarea>
            </label>
            <p class="form-note">${icon("sparkles")} 新项目会进入同一个提醒中心；添加提醒时会一并记录来源。</p>
          </div>
          <footer class="form-actions">
            <button type="button" class="btn-ghost" data-action="close-drawer">取消</button>
            <button type="submit" class="btn-primary">创建项目</button>
          </footer>
        </form>
      </aside>
    `;
  }

  function renderReminderForm(drawer) {
    const project = projectById[drawer.projectId] || currentProject();
    const options = categories
      .map(
        (category) =>
          `<option value="${escapeHtml(category.id)}">${escapeHtml(category.label)}</option>`
      )
      .join("");
    const sourceOptions = Object.keys(SOURCE_TYPE_META)
      .map(
        (type) =>
          `<option value="${escapeHtml(type)}" ${type === "手动记录" ? "selected" : ""}>${escapeHtml(type)}</option>`
      )
      .join("");

    return `
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭添加提醒"></button>
      <aside class="drawer drawer--form" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">手动补充</div>
            <h2 class="drawer-title" id="drawer-title">添加一条提醒</h2>
            <div class="drawer-subtitle">${escapeHtml(project?.name || "当前项目")} · 手动记录会进入同一套提醒和来源</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <form class="drawer-form" data-form="new-reminder" autocomplete="off">
          <div class="drawer-body form-body">
            <div class="field-row">
              <label class="field">
                <span class="field-label">提醒类型 <em>必填</em></span>
                <select class="text-input" name="category" required>${options}</select>
              </label>
              <label class="field">
                <span class="field-label">等待对象</span>
                <input class="text-input" name="wait" placeholder="例如：贺旭" />
              </label>
            </div>
            <label class="field">
              <span class="field-label">提醒内容 <em>必填</em></span>
              <input class="text-input" name="title" required placeholder="要提醒自己处理什么？" />
            </label>
            <div class="field-row">
              <label class="field">
                <span class="field-label">时间表达</span>
                <input class="text-input" name="time" placeholder="例如：周一 5 点前" />
              </label>
              <label class="field">
                <span class="field-label">下一步</span>
                <input class="text-input" name="next" placeholder="具体动作" />
              </label>
            </div>
            <div class="field-row">
              <label class="field">
                <span class="field-label">来源类型</span>
                <select class="text-input" name="sourceType">${sourceOptions}</select>
              </label>
              <label class="field">
                <span class="field-label">来源名称</span>
                <input class="text-input" name="sourceName" placeholder="例如：现场补充" />
              </label>
            </div>
            <label class="field">
              <span class="field-label">来源原文 <em>必填</em></span>
              <textarea class="text-area" name="sourceQuote" rows="4" required placeholder="粘贴原话、聊天内容或你手动记录的来源。"></textarea>
            </label>
            <p class="form-note">${icon("lock")} 这条来源会标记为「手动记录」，和 AI 预处理来源区分开。</p>
          </div>
          <footer class="form-actions">
            <button type="button" class="btn-ghost" data-action="close-drawer">取消</button>
            <button type="submit" class="btn-primary">添加提醒</button>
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
      <button type="button" class="drawer-backdrop" data-action="close-drawer" aria-label="关闭导入资料"></button>
      <aside class="drawer drawer--form" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header class="drawer-head">
          <div class="drawer-head-copy">
            <div class="eyebrow">接入资料</div>
            <h2 class="drawer-title" id="drawer-title">导入一份资料</h2>
            <div class="drawer-subtitle">进入同一个项目资料库，等待 AI 提取为提醒。</div>
          </div>
          <button type="button" class="icon-button" data-action="close-drawer" aria-label="关闭">
            ${icon("close")}
          </button>
        </header>
        <form class="drawer-form" data-form="import-source" autocomplete="off">
          <div class="drawer-body form-body">
            <div class="field-row">
              <label class="field">
                <span class="field-label">归属项目</span>
                <select class="text-input" name="projectId">${projectOptions}</select>
              </label>
              <label class="field">
                <span class="field-label">资料入口</span>
                <select class="text-input" name="sourceType">${typeOptions}</select>
              </label>
            </div>
            <label class="field">
              <span class="field-label">资料名称</span>
              <input class="text-input" name="sourceName" placeholder="例如：1218 上午现场录音转写" />
            </label>
            <label class="field">
              <span class="field-label">粘贴内容</span>
              <textarea class="text-area" name="content" rows="6" placeholder="把项目卡、转写、随记或聊天记录粘贴到这里。"></textarea>
            </label>
            <label class="field">
              <span class="field-label">或选择文件</span>
              <input class="text-input file-input" type="file" name="file" accept=".txt,.md,.csv,.json,.html,.pdf,.doc,.docx,.xls,.xlsx" />
            </label>
            <p class="form-note">${icon("link")} 可直接粘贴，或选择文件；文本文件会读取内容，PDF / Word / Excel 先登记，解析待接入。</p>
          </div>
          <footer class="form-actions">
            <button type="button" class="btn-ghost" data-action="close-drawer">取消</button>
            <button type="submit" class="btn-primary">接入</button>
          </footer>
        </form>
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
      items: evidenceForSource(sourceId),
      emptyMessage:
        source.status === "待解析"
          ? "文件已登记，当前版本不解析此格式；接入文件解析服务后，这里会显示提取出的原文。"
          : undefined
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
      showToast("草稿为空");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast("草稿已复制");
    } catch (error) {
      area.focus();
      area.select();
      const ok = document.execCommand("copy");
      showToast(ok ? "草稿已复制" : "复制失败，请手动选择文本");
    }
  }

  function approveAssist() {
    if (!state.drawer || state.drawer.kind !== "assist") return;
    const checkbox = els.drawer.querySelector("[data-assist-review]");
    if (!checkbox?.checked) {
      showToast("请先勾选审核确认");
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
    showToast("已确认采用，请由你发送");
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
      showToast("请先审核采用草稿");
      return;
    }
    completedIds.add(reminderId);
    saveCompleted();
    state.drawer = null;
    renderDrawer();
    renderAll({ preserveScroll: true });
    showToast("已标记完成");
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
      summary:
        trimValue(values.summary) ||
        "手动创建的项目，等待补充资料和提醒。",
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
          showToast("文件读取失败，请重试");
          return;
        }
      } else {
        pendingParse = true;
      }
    }

    if (!content && !file) {
      showToast("请粘贴内容或选择文件");
      return;
    }

    const projectId =
      trimValue(values.projectId) || state.projectId || projects[0]?.id || null;
    if (!projectId || !projectById[projectId]) {
      showToast("请选择归属项目");
      return;
    }

    const sourceType = trimValue(values.sourceType) || "项目卡";
    const sourceMeta = SOURCE_TYPE_META[sourceType] || SOURCE_TYPE_META["项目卡"];
    const sourceName =
      trimValue(values.sourceName) || fileName || "未命名资料";
    const status = pendingParse ? "待解析" : "待AI提取";
    const sourceId = `import-source-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const meta = `${file ? (pendingParse ? "文件登记" : "文件导入") : "粘贴导入"} · ${todayStamp()}`;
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
    showToast(pendingParse ? "文件已登记，待解析" : "资料已接入，待 AI 提取");
  }

  function addReminderFromForm(form, projectId) {
    const values = Object.fromEntries(new FormData(form).entries());
    const sourceType = trimValue(values.sourceType) || "手动记录";
    const sourceMeta = SOURCE_TYPE_META[sourceType] || SOURCE_TYPE_META["手动记录"];
    const sourceId = `manual-source-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    const sourceName = trimValue(values.sourceName) || "林可手动补充";
    const meta = `手动添加 · ${todayStamp()}`;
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
      case "go-projects":
        state.view = "projects";
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
        break;
      case "go-ingest":
        state.view = "ingest";
        state.focusId = null;
        state.drawer = null;
        renderDrawer();
        renderAll({ resetScroll: true });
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
    bindEvents();
    renderSidebar();
    renderMain();
    renderMobileChrome();
    renderDrawer();
  }

  init();
})();

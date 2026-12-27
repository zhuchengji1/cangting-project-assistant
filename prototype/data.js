window.APP_DATA = {
  brand: {
    name: "沧汀",
    product: "项目助手",
    user: { name: "林可", initial: "林", role: "销售" }
  },

  products: [
    {
      id: "xiyan-s2",
      name: "汐眼 S2",
      category: "带缆水下观察机器人",
      standardPackage: ["主机", "控制端", "照明", "可见光相机"],
      capabilities: ["录像", "拍照", "回看"],
      options: ["图像声呐", "特定相机", "定位附件", "定制工具"],
      development:
        "科研用户可申请开发资料；具体能开放哪些数据，以对应配置的接口清单为准。",
      loanDemo:
        "销售可以登记借测和现场演示需求；样机和人员由工程团队统一排期。",
      customization: "定制接口或工具由研发评估。",
      source: "汐眼 S2 内部产品说明",
      sourceMeta: "沧汀内部 · 2026-12-27",
      note: "选配不默认包含；具体参数以研发 / 工程确认及接口清单为准。"
    }
  ],

  projectProducts: {
    "ct-26110": {
      needs: [
        {
          productId: "xiyan-s2",
          status: "需求确认",
          config: "标准包 / 选配待确认",
          quantity: "1 台（待确认）",
          next: "确认画质、配件与机器报价",
          note: "已讨论机器报价和 S2 画质；尚未确认购买。"
        }
      ],
      owned: []
    },
    "ct-26121": {
      needs: [
        {
          productId: "xiyan-s2",
          status: "方案沟通",
          config: "桩基巡检配置待确认",
          quantity: "1 台（待确认）",
          next: "随桩基巡检方案确认",
          note: "先确认图纸范围，再确认设备配置。"
        }
      ],
      owned: []
    },
    "ct-26124": {
      needs: [
        {
          productId: "xiyan-s2",
          status: "范围待确认",
          config: "可能需图像声呐 / 特定相机（待确认）",
          quantity: "1 台（待确认）",
          next: "确认检测项与设备边界",
          note: "S2 是带缆水下观察机器人；渗漏检测不能当作标准能力，需另行确认。"
        }
      ],
      owned: [
        {
          name: "便携式水下观察设备",
          status: "已购 / 在役",
          config: "型号 / 接口待确认",
          quantity: "1 套",
          next: "确认型号和开放接口",
          note: "客户已有设备；不作为 S2 标准配置。"
        }
      ]
    },
    "ct-26126": {
      needs: [
        {
          productId: "xiyan-s2",
          status: "入洞条件待确认",
          config: "隧洞巡查配置待确认",
          quantity: "1 台（待确认）",
          next: "确认隧洞是否允许设备入内",
          note: "入洞条件未确认前，不承诺设备可用性。"
        }
      ],
      owned: []
    },
    "ct-26128": {
      needs: [
        {
          productId: "xiyan-s2",
          status: "借测 / 演示",
          config: "标准包；演示配置待排期",
          quantity: "样机 1 台（待排期）",
          next: "工程排期后登记借测 / 现场演示",
          note: "借测 / 演示需求，不等同于已购买。"
        }
      ],
      owned: []
    }
  },

  categories: [
    {
      id: "promise",
      label: "我已承诺",
      short: "承诺",
      hint: "你说过要交付、要回复的事",
      icon: "check-circle"
    },
    {
      id: "waiting",
      label: "客户在等",
      short: "在等",
      hint: "业主、代理或其他客户侧联系人正在等你",
      icon: "hourglass"
    },
    {
      id: "internal",
      label: "等内部",
      short: "内部",
      hint: "需要内部同事确认，才能往下走",
      icon: "route"
    },
    {
      id: "confirm",
      label: "待确认",
      short: "待确认",
      hint: "金额、版本、范围或对外口径还没有定",
      icon: "alert"
    }
  ],

  projects: [
    {
      id: "ct-26110",
      name: "北洄河跨河桥梁水下巡查",
      code: "CT-26110",
      stage: "现场交流后",
      stageHint: "待提交一页样例",
      scope: "望桐桥（南渡是否纳入待确认）",
      owner: "澄浦市桥梁养护中心",
      ownerContact: "袁工",
      agent: "沅砺工程服务有限公司",
      agentContact: "贺旭、许嘉禾（许工）",
      visitedAt: "2026-12-18",
      nextContact: "贺旭 → 袁工",
      nextMilestone: "周一 5 点前发样例",
      judgments: {
        headline: "先交一页样例，再谈报价；当前最大的风险是范围、版本和发送对象。",
        people: [
          {
            name: "袁工",
            role: "业主 / 现场使用方",
            read: "关注画质和现场效果；按次付费，不买机器。",
            focus: "画质 / 使用效果",
            caution: "巡查不做检测、评估或病害等级，不能把两者说在一起。"
          },
          {
            name: "贺旭",
            role: "代理 / 对外对接",
            read: "管机器报价和发送口径，强调公司名先别放。",
            focus: "机器价 / 对外口径",
            caution: "机器价只发他，抬头沅砺，不能混进袁工版。"
          },
          {
            name: "许工",
            role: "索引 / 现场资料",
            read: "提供 7 号墩表和现场索引；7/8 号墩、17 页和版本要核对。",
            focus: "索引 / 版本",
            caution: "17 是页码，不是 17 号墩；不要用过期链接。"
          }
        ],
        business:
          "业主按次付费不买机器；机器报价和单桥报价走不同口径，报价前先确认配件和南渡范围。",
        priorities:
          "先确认 7/8 号墩、版本和南渡范围；一页样例优先，机器报价单独准备。",
        next:
          "周一 5 点前发一页样例；先向贺旭确认 7/8 号墩、版本和公司名口径。"
      },
      sources: ["card", "transcript", "note", "chats"],
      summary:
        "望桐现场已沟通；一页样例待交，7／8 号墩、版本和单桥报价待确认。",
      summaryBasis: "AI 归纳",
      deliverables: [
        {
          id: "D1",
          title: "一页样例",
          status: "准备中",
          note: "一页照片—视频索引，不是检测报告。",
          requirements: [
            "桥、墩、侧别、文件名",
            "照片按目录跳视频时间码",
            "保留原文件，不用过期链接",
            "不含病害等级、检测或评估",
            "标「样例」，不冒充实拍"
          ]
        }
      ],
      chains: [
        {
          id: "chain-sample",
          title: "一页样例",
          stages: [
            { title: "确认位置和版本", reminderIds: ["R5", "R6"] },
            { title: "做样例并发贺旭", reminderIds: ["R1"] }
          ]
        },
        {
          id: "chain-machine-price",
          title: "机器报价",
          stages: [
            { title: "等配件", reminderIds: ["R9"] },
            { title: "报机器价", reminderIds: ["R2"] }
          ]
        },
        {
          id: "chain-single-price",
          title: "单桥报价",
          stages: [
            { title: "确认南渡", reminderIds: ["R7"] },
            { title: "问单桥价", reminderIds: ["R4"] }
          ]
        },
        {
          id: "chain-r3",
          title: "7 号墩表",
          stages: [{ title: "补列并发 PDF", reminderIds: ["R3"] }]
        },
        {
          id: "chain-r8",
          title: "对外公司名",
          stages: [{ title: "确认去掉哪些公司名", reminderIds: ["R8"] }]
        },
        {
          id: "chain-r10",
          title: "照片跳视频",
          stages: [{ title: "确认能力并回复", reminderIds: ["R10"] }]
        },
        {
          id: "chain-r11",
          title: "S2 画质",
          stages: [{ title: "准备说明", reminderIds: ["R11"] }]
        }
      ]
    },
    {
      id: "ct-26121",
      name: "临浔港区 3 号泊位桩基巡检",
      code: "CT-26121",
      stage: "方案沟通",
      stageHint: "待发巡检方案",
      scope: "3 号泊位 24 根桩基",
      owner: "临浔港务集团",
      ownerContact: "周工",
      agent: "海岚工程咨询",
      agentContact: "沈经理",
      visitedAt: "2026-12-23",
      nextContact: "周工",
      nextMilestone: "周三 17 点前发方案",
      sources: ["src-linxun"],
      summary: "桩基图纸和检测范围待确认；周三前需给周工一版巡检方案。",
      summaryBasis: "AI 归纳",
      deliverables: [],
      chains: [
        {
          id: "chain-linxun",
          title: "桩基方案",
          stages: [
            { title: "确认图纸范围", reminderIds: ["R13"] },
            { title: "发方案", reminderIds: ["R12"] }
          ]
        }
      ]
    },
    {
      id: "ct-26124",
      name: "青岚水库大坝水下检测",
      code: "CT-26124",
      stage: "现场踏勘",
      stageHint: "待确认检测范围",
      scope: "坝前 60 米迎水面",
      owner: "青岚水库管理处",
      ownerContact: "田主任",
      agent: "直销",
      agentContact: "—",
      visitedAt: "2026-12-24",
      nextContact: "田主任",
      nextMilestone: "周四 17 点前发范围",
      sources: ["src-qinglan"],
      summary: "现场踏勘后需要确认渗漏检测和坝面范围；周四前给范围说明。",
      summaryBasis: "AI 归纳",
      deliverables: [],
      chains: [
        {
          id: "chain-qinglan",
          title: "检测范围",
          stages: [
            { title: "确认检测项", reminderIds: ["R15"] },
            { title: "发范围", reminderIds: ["R14"] }
          ]
        }
      ]
    },
    {
      id: "ct-26126",
      name: "白沙湾输水隧洞巡查",
      code: "CT-26126",
      stage: "报价",
      stageHint: "待发巡检报价",
      scope: "输水隧洞 2.3 公里",
      owner: "白沙湾供水公司",
      ownerContact: "刘工",
      agent: "直销",
      agentContact: "—",
      visitedAt: "2026-12-22",
      nextContact: "刘工",
      nextMilestone: "周四 17 点前回报价",
      sources: ["src-baisha"],
      summary: "隧洞是否允许机器人入内待确认；确认后给巡查报价。",
      summaryBasis: "AI 归纳",
      deliverables: [],
      chains: [
        {
          id: "chain-baisha",
          title: "隧洞报价",
          stages: [
            { title: "确认入洞条件", reminderIds: ["R17"] },
            { title: "发报价", reminderIds: ["R16"] }
          ]
        }
      ]
    },
    {
      id: "ct-26128",
      name: "南堤水闸水下结构检查",
      code: "CT-26128",
      stage: "初次接触",
      stageHint: "待约现场",
      scope: "南堤水闸 5 孔",
      owner: "南堤水利管理所",
      ownerContact: "顾工",
      agent: "华东水利咨询",
      agentContact: "唐经理",
      visitedAt: "2026-12-19",
      nextContact: "顾工",
      nextMilestone: "下周约现场",
      sources: ["src-nandi", "src-xiyan-s2"],
      summary: "水闸结构图和现场条件未确认；可同步登记 S2 借测 / 现场演示。",
      summaryBasis: "AI 归纳",
      deliverables: [],
      chains: [
        {
          id: "chain-nandi",
          title: "水闸踏勘",
          stages: [
            { title: "确认图纸", reminderIds: ["R19"] },
            { title: "约现场", reminderIds: ["R18"] }
          ]
        },
        {
          id: "chain-demo",
          title: "借测演示",
          stages: [
            { title: "登记需求", reminderIds: ["R20"] },
            { title: "工程排期", reminderIds: ["R21"] },
            { title: "现场演示", reminderIds: ["R22"] }
          ]
        }
      ]
    }
  ],

  sources: [
    {
      id: "card",
      type: "项目卡",
      name: "北洄河跨河桥梁水下巡查",
      meta: "CT-26110 · 2026-12-14 10:19 保存 · 经办 林可",
      hint: "拜访前的销售系统记录",
      icon: "file-text"
    },
    {
      id: "transcript",
      type: "录音转写",
      name: "1218 上午 · 桥下现场",
      meta: "2026-12-18 · 现场录音转写",
      hint: "现场对话与口头约定",
      icon: "audio"
    },
    {
      id: "note",
      type: "销售随记",
      name: "手机便签",
      meta: "2026-12-18 11:58 · 手机便签",
      hint: "林可当场记下的碎片",
      icon: "note"
    },
    {
      id: "chats",
      type: "微信聊天",
      name: "贺旭 · 沅砺工程",
      meta: "2026-12-18、2026-12-22 · 贺旭",
      hint: "转发的索引、价格与配件消息",
      icon: "chat"
    },
    {
      id: "src-linxun",
      type: "项目卡",
      name: "临浔港区 3 号泊位桩基巡检",
      meta: "CT-26121 · 2026-12-23 保存 · 经办 林可",
      hint: "港区桩基巡检的拜访记录",
      icon: "file-text"
    },
    {
      id: "src-qinglan",
      type: "录音转写",
      name: "青岚水库现场踏勘",
      meta: "2026-12-24 · 现场录音转写",
      hint: "坝前踏勘和检测项讨论",
      icon: "audio"
    },
    {
      id: "src-baisha",
      type: "微信聊天",
      name: "刘工 · 白沙湾供水",
      meta: "2026-12-22 · 刘工",
      hint: "隧洞入洞条件和报价沟通",
      icon: "chat"
    },
    {
      id: "src-nandi",
      type: "销售随记",
      name: "南堤水闸初次沟通",
      meta: "2026-12-19 · 手机便签",
      hint: "初次接触记下的结构图和踏勘需求",
      icon: "note"
    },
    {
      id: "src-xiyan-s2",
      type: "产品说明",
      name: "汐眼 S2 内部产品说明",
      meta: "沧汀内部 · 2026-12-27",
      hint: "标准包、选配、开发资料与借测演示口径",
      icon: "file-text"
    }
  ],

  boundaries: [
    {
      id: "b1",
      projectId: "ct-26110",
      title: "巡查≠检测",
      label: "范围",
      text: "只做巡查，不做检测、评估或病害等级。",
      evidence: [
        {
          sourceId: "transcript",
          meta: "转写 · 片段 2 · 01:33 · 袁工",
          quote: "测什么评什么是另外签的。你们那边别弄一起了。"
        }
      ]
    },
    {
      id: "b2",
      projectId: "ct-26110",
      title: "代理价分开",
      label: "对象",
      text: "机器价只给贺旭，抬头沅砺。",
      evidence: [
        {
          sourceId: "chats",
          meta: "微信 · 12 月 18 日 13:52 · 贺旭",
          quote: "机器那个价单独发我哈，抬头开沅砺，别放袁工那份里"
        }
      ]
    },
    {
      id: "b3",
      projectId: "ct-26110",
      title: "标「样例」",
      label: "样例",
      text: "用其他场景素材，必须标「样例」。",
      evidence: [
        {
          sourceId: "transcript",
          meta: "转写 · 片段 2 · 00:58 · 林可",
          quote: "我拿现成别的那个场景，打个样例两个字。不要别人以为我们已经来干过了。"
        },
        {
          sourceId: "note",
          meta: "便签 · 12 月 18 日 11:58",
          quote: "周一5点前给贺工一页，记得写样例"
        }
      ]
    },
    {
      id: "b4",
      projectId: "ct-26110",
      title: "业主不买",
      label: "采购",
      text: "袁工按次付费，不买机器。",
      evidence: [
        {
          sourceId: "transcript",
          meta: "转写 · 片段 2 · 01:58 · 袁工",
          quote: "没这个计划。你问小贺，他们要买他们买，我这是按次的。"
        }
      ]
    },
    {
      id: "b5",
      projectId: "ct-26110",
      title: "只用小表",
      label: "数据",
      text: "大表有电话地址，不能外发。",
      evidence: [
        {
          sourceId: "transcript",
          meta: "转写 · 片段 2 · 01:11 · 许嘉禾",
          quote: "照片我们那个小表我中午到了给贺旭。不是你电脑上那个大表，大的有地址电话的不给，就那个小的。"
        }
      ]
    }
  ],

  reminders: [
    {
      id: "R1",
      projectId: "ct-26110",
      category: "promise",
      title: "发贺旭一页样例（标「样例」）",
      wait: "贺旭、袁工",
      time: "周一 5 点前",
      dueAt: "2026-12-21T17:00:00+08:00",
      next: "确认「样例」标识，发贺旭转袁工",
      evidence: [
        {
          sourceId: "transcript",
          meta: "转写 · 片段 2 · 00:30 · 林可",
          quote:
            "周一五点前我传给贺工一版，他转您。现在这个没拍的，我拿现成别的那个场景，打个样例两个字。不要别人以为我们已经来干过了。"
        },
        {
          sourceId: "note",
          meta: "便签 · 12 月 18 日 11:58",
          quote: "周一5点前给贺工一页，记得写样例"
        }
      ]
    },
    {
      id: "R2",
      projectId: "ct-26110",
      productId: "xiyan-s2",
      category: "waiting",
      title: "给贺旭机器价格（单独发，抬头沅砺）",
      wait: "贺旭",
      time: "未给时间",
      next: "确认配置和配件，单独报给贺旭",
      evidence: [
        {
          sourceId: "chats",
          meta: "微信 · 12 月 18 日 13:52 · 贺旭",
          quote: "机器那个价单独发我哈，抬头开沅砺，别放袁工那份里"
        }
      ]
    },
    {
      id: "R3",
      projectId: "ct-26110",
      category: "waiting",
      title: "望桐 7 号墩表补最右列，发贺旭 PDF",
      wait: "贺旭",
      time: "未给时间",
      next: "补最右列，导出 PDF 发贺旭",
      evidence: [
        {
          sourceId: "chats",
          meta: "微信 · 12 月 22 日 17:33 · 贺旭",
          quote: "还有望桐7号墩那张表，许工说打出来最右边一列没了，你调一下再发我个 PDF 吧"
        }
      ]
    },
    {
      id: "R4",
      projectId: "ct-26110",
      category: "internal",
      title: "只跑望桐怎么报价？问闫姐",
      wait: "闫姐",
      time: "未给时间",
      next: "问闫姐单桥价和差旅",
      evidence: [
        {
          sourceId: "note",
          meta: "便签 · 12 月 18 日 11:58",
          quote: "6万8算的两座，只跑望桐怎么算？问闫姐"
        },
        {
          sourceId: "transcript",
          meta: "转写 · 片段 2 · 03:12 · 林可",
          quote: "六八那个上回是您问我如果两个地方跑一次，大概怎么弄，我还没让他们算出差"
        }
      ]
    },
    {
      id: "R5",
      projectId: "ct-26110",
      category: "confirm",
      title: "确认许工填的「7号」对应 7 还是 8 号墩",
      wait: "林可 / 现场",
      time: "未给时间",
      next: "对照原图，确认 7／8 号墩",
      evidence: [
        {
          sourceId: "note",
          meta: "便签 · 12 月 18 日 11:58",
          quote: "袁工给我看去年那张，7号墩8号墩根本分不出来"
        },
        {
          sourceId: "transcript",
          meta: "转写 · 片段 1 · 01:40 · 袁工",
          quote: "这张照片，黑不溜秋，你要说它是七号我也相信，你说它是八号谁能……"
        },
        {
          sourceId: "chats",
          meta: "微信 · 12 月 18 日 13:48 · 贺旭",
          quote: "小许刚发我的。他填了个7号，你们照这个做一页就行"
        }
      ]
    },
    {
      id: "R6",
      projectId: "ct-26110",
      category: "confirm",
      title: "确认「最终确认版二」有效，17 是页码",
      wait: "贺旭 / 袁工",
      time: "未给时间",
      next: "和贺旭确认当前版本",
      evidence: [
        {
          sourceId: "note",
          meta: "便签 · 12 月 18 日 11:58",
          quote: "望桐桥，群里找“最终确认版二”，17页"
        },
        {
          sourceId: "transcript",
          meta: "转写 · 片段 1 · 01:21–01:30 · 许嘉禾",
          quote: "十七，十七。……十七页，页码！"
        }
      ]
    },
    {
      id: "R7",
      projectId: "ct-26110",
      category: "confirm",
      title: "确认南渡是否进本期",
      wait: "袁工 / 贺旭",
      time: "未给时间",
      next: "确认南渡是否纳入",
      evidence: [
        {
          sourceId: "card",
          meta: "项目卡 · 2026-12-14 10:19",
          quote: "贺工来电，望桐、南渡两座桥想一起看，问跑一趟多少钱。"
        },
        {
          sourceId: "transcript",
          meta: "转写 · 片段 1 · 00:46 · 袁工",
          quote: "南渡我现在都没列进去，那个跟处里没谈呢。"
        }
      ]
    },
    {
      id: "R8",
      projectId: "ct-26110",
      category: "confirm",
      title: "确认「公司名先别放」指什么",
      wait: "贺旭",
      time: "未给时间",
      next: "确认去掉哪些公司名",
      evidence: [
        {
          sourceId: "chats",
          meta: "微信 · 12 月 18 日 13:49 · 贺旭",
          quote: "公司名先别放，我拿去给袁工看下"
        }
      ]
    },
    {
      id: "R9",
      projectId: "ct-26110",
      productId: "xiyan-s2",
      category: "confirm",
      title: "等贺旭回复配件",
      wait: "贺旭",
      time: "未给时间",
      next: "等回复，再补机器报价",
      evidence: [
        {
          sourceId: "chats",
          meta: "微信 · 12 月 18 日 14:09 · 贺旭",
          quote: "我问问我们干活的，他们还提了个什么配件，晚上回你"
        }
      ]
    },
    {
      id: "R10",
      projectId: "ct-26110",
      productId: "xiyan-s2",
      category: "confirm",
      title: "确认照片能否跳到视频秒数",
      wait: "客户 / 内部",
      time: "未给时间",
      next: "确认能力后再回复",
      evidence: [
        {
          sourceId: "note",
          meta: "便签 · 12 月 18 日 11:58",
          quote: "能不能点照片直接跳到视频那几秒？"
        },
        {
          sourceId: "transcript",
          meta: "转写 · 片段 2 · 00:38 · 袁工",
          quote: "能按你这个目录点回那个视频第几分钟几秒。"
        }
      ]
    },
    {
      id: "R11",
      projectId: "ct-26110",
      productId: "xiyan-s2",
      category: "waiting",
      title: "向袁工说明 S2 像素与画质",
      wait: "袁工",
      time: "未给时间",
      next: "准备 S2 分辨率和画质说明",
      evidence: [
        {
          sourceId: "transcript",
          meta: "转写 · 片段 1 · 01:58 · 贺旭",
          quote: "就是画质不行。这个机器那个像素你给袁工讲一下。"
        },
        {
          sourceId: "transcript",
          meta: "转写 · 片段 1 · 01:40 · 袁工",
          quote: "你们看这张照片，黑不溜秋。"
        },
        {
          sourceId: "src-xiyan-s2",
          meta: "产品说明 · 2026-12-27",
          quote: "标准包包括主机、控制端、照明和可见光相机，能录像、拍照、回看；图像声呐、特定相机、定位附件及定制工具按项目实际需求选配。"
        }
      ]
    },
    {
      id: "R12",
      projectId: "ct-26121",
      category: "promise",
      title: "周三 17 点前给周工桩基巡检方案",
      wait: "周工",
      time: "周三 17 点前",
      dueAt: "2026-12-30T17:00:00+08:00",
      next: "确认图纸范围后发方案",
      evidence: [
        {
          sourceId: "src-linxun",
          meta: "项目卡 · 2026-12-23",
          quote: "周三下班前先给一版方案，周工好内部报。"
        }
      ]
    },
    {
      id: "R13",
      projectId: "ct-26121",
      category: "waiting",
      title: "确认海岚的桩基图纸是否齐全",
      wait: "海岚 沈经理",
      time: "未给时间",
      next: "拿到图纸，核对桩号和数量",
      evidence: [
        {
          sourceId: "src-linxun",
          meta: "项目卡 · 2026-12-23",
          quote: "桩基图纸还在沈经理那边，齐不齐要先确认。"
        }
      ]
    },
    {
      id: "R14",
      projectId: "ct-26124",
      category: "promise",
      title: "周四 17 点前给田主任检测范围",
      wait: "田主任",
      time: "周四 17 点前",
      dueAt: "2026-12-31T17:00:00+08:00",
      next: "确认检测项后发范围说明",
      evidence: [
        {
          sourceId: "src-qinglan",
          meta: "转写 · 2026-12-24 · 田主任",
          quote: "范围先给我一版，周四下班前我看看。"
        }
      ]
    },
    {
      id: "R15",
      projectId: "ct-26124",
      category: "confirm",
      title: "确认青岚是否包含渗漏检测",
      wait: "田主任",
      time: "未给时间",
      next: "确认检测项清单",
      evidence: [
        {
          sourceId: "src-qinglan",
          meta: "转写 · 2026-12-24 · 田主任",
          quote: "渗漏这个是不是另外算，你方案里得写清楚。"
        }
      ]
    },
    {
      id: "R16",
      projectId: "ct-26126",
      category: "promise",
      title: "周四 17 点前给刘工隧洞巡查报价",
      wait: "刘工",
      time: "周四 17 点前",
      dueAt: "2026-12-31T17:00:00+08:00",
      next: "确认入洞条件后报价",
      evidence: [
        {
          sourceId: "src-baisha",
          meta: "微信 · 12 月 22 日 · 刘工",
          quote: "你先给我个价，周四前能定就行。"
        }
      ]
    },
    {
      id: "R17",
      projectId: "ct-26126",
      category: "confirm",
      title: "确认输水隧洞是否允许机器人入内",
      wait: "刘工",
      time: "未给时间",
      next: "确认后定检查方式",
      evidence: [
        {
          sourceId: "src-baisha",
          meta: "微信 · 12 月 22 日 · 刘工",
          quote: "隧洞里能不能下设备，我得先问运行的人。"
        }
      ]
    },
    {
      id: "R18",
      projectId: "ct-26128",
      category: "promise",
      title: "约顾工下周现场踏勘",
      wait: "顾工",
      time: "下周",
      next: "确认时间后约现场",
      evidence: [
        {
          sourceId: "src-nandi",
          meta: "便签 · 12 月 19 日",
          quote: "南堤水闸先约个下周现场看看。"
        }
      ]
    },
    {
      id: "R19",
      projectId: "ct-26128",
      category: "confirm",
      title: "确认南堤水闸结构图是否齐全",
      wait: "顾工",
      time: "未给时间",
      next: "拿到图纸后安排踏勘",
      evidence: [
        {
          sourceId: "src-nandi",
          meta: "便签 · 12 月 19 日",
          quote: "结构图有没有齐全，得问顾工。"
        }
      ]
    },
    {
      id: "R20",
      projectId: "ct-26128",
      productId: "xiyan-s2",
      category: "promise",
      title: "登记汐眼 S2 借测 / 现场演示需求",
      wait: "工程团队",
      time: "未给时间",
      next: "提交借测 / 演示需求，等工程排期",
      evidence: [
        {
          sourceId: "src-xiyan-s2",
          meta: "产品说明 · 2026-12-27",
          quote: "销售可以登记借测和现场演示需求；样机和人员由工程团队统一排期。"
        }
      ]
    },
    {
      id: "R21",
      projectId: "ct-26128",
      productId: "xiyan-s2",
      category: "internal",
      title: "工程确认样机和人员排期",
      wait: "工程团队",
      time: "未给时间",
      next: "确认样机、人员和日期",
      evidence: [
        {
          sourceId: "src-xiyan-s2",
          meta: "产品说明 · 2026-12-27",
          quote: "样机和人员由工程团队统一排期，定制接口或工具由研发评估。"
        }
      ]
    },
    {
      id: "R22",
      projectId: "ct-26128",
      productId: "xiyan-s2",
      category: "waiting",
      title: "完成汐眼 S2 现场演示",
      wait: "顾工",
      time: "未给时间",
      next: "排期后现场演示，记录结果",
      evidence: [
        {
          sourceId: "src-xiyan-s2",
          meta: "产品说明 · 2026-12-27",
          quote: "销售可以登记借测和现场演示需求；具体时间由工程团队统一排期。"
        }
      ]
    }
  ],

  fileJobs: {
    R1: {
      title: "一页样例",
      summary: "读取 7 号墩表和现场视频，按样例规则生成一页索引；只做样例，不写检测结论。",
      status: "AI 已处理",
      inputs: [
        {
          name: "望桐7号墩表.xlsx",
          kind: "Excel",
          from: "许工 → 贺旭 · 12/22",
          detail: "桥、墩、侧别、照片文件名"
        },
        {
          name: "望桐现场视频 S2",
          kind: "MP4",
          from: "袁工 · 12/18",
          detail: "原始视频，保留文件名"
        },
        {
          name: "现场录音与便签",
          kind: "材料",
          from: "袁工 / 林可 · 12/18",
          detail: "样例标识、范围与排除项"
        }
      ],
      nodes: [
        { id: "in", kind: "source", label: "来源", meta: "3 份文件 / 材料", icon: "file-text" },
        { id: "ai", kind: "ai", label: "AI 整理", meta: "按样例规则建立索引", icon: "sparkles" },
        { id: "out", kind: "output", label: "生成", meta: "一页样例 HTML", icon: "file-text" }
      ],
      edges: [
        { from: "in", to: "ai", label: "读取" },
        { from: "ai", to: "out", label: "生成" }
      ],
      output: {
        name: "望桐桥巡查影像目录-样例.html",
        kind: "HTML",
        meta: "占位素材 · 一页样例",
        status: "待审核",
        preview: "sample"
      },
      comparison: null,
      note: "AI 只整理样例；7／8 号墩和侧别仍需确认。"
    },
    R3: {
      title: "7 号墩表补列",
      summary: "读取原始 Excel，补回导出时丢失的最右列，再导出带备注的 PDF。",
      status: "AI 已处理",
      inputs: [
        {
          name: "望桐7号墩表-原始.xlsx",
          kind: "Excel",
          from: "许工 → 贺旭 · 12/22 微信",
          detail: "最右列在导出 PDF 时被截断"
        }
      ],
      nodes: [
        { id: "in", kind: "source", label: "原始文件", meta: "望桐7号墩表-原始.xlsx", icon: "file-text" },
        { id: "ai", kind: "ai", label: "AI 修复", meta: "恢复 A–E 列，补回备注", icon: "sparkles" },
        { id: "out", kind: "output", label: "生成文件", meta: "望桐7号墩表-补全.pdf", icon: "file-text" }
      ],
      edges: [
        { from: "in", to: "ai", label: "解析" },
        { from: "ai", to: "out", label: "导出" }
      ],
      output: {
        name: "望桐7号墩表-补全.pdf",
        kind: "PDF",
        meta: "4 行 · 补回最右列",
        status: "待审核"
      },
      comparison: {
        summary: "补回最右列「备注」4 行",
        before: {
          name: "望桐7号墩表-原始.xlsx",
          kind: "Excel",
          columns: ["照片文件名", "拍摄时间", "视频时间码"],
          rows: [
            ["7-1.jpg", "10:12:08", "00:01:12"],
            ["7-2.jpg", "10:12:19", "00:01:23"],
            ["7-3.jpg", "10:12:31", "00:01:35"],
            ["7-4.jpg", "10:12:44", "00:01:48"]
          ]
        },
        after: {
          name: "望桐7号墩表-补全.pdf",
          kind: "PDF",
          columns: ["照片文件名", "拍摄时间", "视频时间码", "备注"],
          rows: [
            ["7-1.jpg", "10:12:08", "00:01:12", "7号墩-1"],
            ["7-2.jpg", "10:12:19", "00:01:23", "7号墩-2"],
            ["7-3.jpg", "10:12:31", "00:01:35", "7号墩-3"],
            ["7-4.jpg", "10:12:44", "00:01:48", "7号墩-4"]
          ]
        },
        highlightColumn: 3,
        note: "蓝色为补回的内容。"
      },
      note: "补列后仍需核对 7／8 号墩和侧别。"
    }
  },

  briefPriority: ["R1", "R4", "R2", "R8", "R5"]
};

window.APP_DATA = {
  brand: {
    name: "下一步",
    product: "项目助手",
    user: { name: "林可", initial: "林", role: "销售" }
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
        }
      ]
    }
  ],

  briefPriority: ["R1", "R4", "R2", "R8", "R5"]
};

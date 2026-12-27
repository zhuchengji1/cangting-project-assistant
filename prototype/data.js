window.APP_DATA = {
  brand: {
    name: "下一步",
    product: "项目推进助手",
    user: { name: "林可", initial: "林", role: "销售 · 内部使用" }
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
      nextMilestone: "周一 5 点前 · 一页样例",
      sources: ["card", "transcript", "note", "chats"],
      summary:
        "望桐桥现场交流已结束，当前只谈望桐。一页样例是最近的明确交付承诺；机器价格要单独发给代理，7 号墩、8 号墩和文档版本仍有待确认。",
      summaryBasis: "AI 归纳",
      deliverables: [
        {
          id: "D1",
          title: "望桐桥巡查一页样例",
          status: "样例准备中",
          note: "客户要的不是检测报告，而是一页能找到照片、能回跳到视频的索引样例。",
          requirements: [
            "一页目录，按桥编号、墩编号、哪一侧、原始文件名定位",
            "照片能按目录回跳到视频对应分钟／秒",
            "保留可取得的原文件，不使用会过期的链接",
            "不包含病害等级、检测或评估结论",
            "明确标注「样例」，不能让人误以为已经到现场实拍"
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
    }
  ],

  boundaries: [
    {
      id: "b1",
      projectId: "ct-26110",
      title: "巡查 ≠ 检测",
      label: "范围边界",
      text: "这次只做巡查；检测或评估是另签的内容，也不能把病害等级、检测结论混进巡查材料里。",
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
      title: "代理价不进业主版",
      label: "对象边界",
      text: "机器价格单独给贺旭，抬头开沅砺；不要放进给袁工的版本里。",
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
      title: "样例必须标明",
      label: "真实性",
      text: "当前还没有到望桐桥实际拍摄；一页样例要用其他场景的现成素材，并明确写上「样例」。",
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
      title: "业主不买机器",
      label: "采购边界",
      text: "袁工说没有购买计划，按次付费；代理方可能另有购买意向。",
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
      title: "大表不外发，只给小表",
      label: "数据边界",
      text: "许工提供的小表可以用于影像索引；含地址、电话的大表不能外发。",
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
      title: "周一 5 点前给贺旭一页望桐桥样例，由他转袁工；样例需标「样例」",
      wait: "贺旭、袁工",
      time: "周一 5 点前",
      next: "准备一页望桐桥样例，确认「样例」标识后发给贺旭",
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
      title: "贺旭等机器价格；需单独发他，抬头开沅砺，不能放进袁工版本",
      wait: "贺旭",
      time: "未给时间",
      next: "内部确认标准包与配件配置后，单独给贺旭机器报价",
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
      title: "把「望桐 7 号墩表」最右列补回后，发贺旭一份 PDF",
      wait: "贺旭",
      time: "未给时间",
      next: "调整表格最右列后，重新发 PDF 给贺旭",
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
      title: "只跑望桐一座怎么算？项目卡 6.8 万是两座、差旅未算，需问闫姐",
      wait: "闫姐（内部）",
      time: "未给时间",
      next: "找闫姐确认只跑望桐的报价以及差旅",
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
      title: "7 号墩、8 号墩旧照片中分不清；需确认许工填的「7号」具体位置",
      wait: "林可 / 现场信息",
      time: "未给时间",
      next: "取原始位置标注或现场信息，核对 7 号、8 号墩",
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
      title: "确认「最终确认版二」是当前有效版本；17 页是页码，不是 17 号墩",
      wait: "贺旭 / 袁工",
      time: "未给时间",
      next: "跟贺旭确认当前有效版本，避免用旧版",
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
      title: "南渡是否进本期范围？项目卡写望桐、南渡两座，现场只谈望桐",
      wait: "袁工 / 贺旭",
      time: "未给时间",
      next: "确认南渡是否纳入本期范围，以及是否需要单独报价",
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
      title: "「公司名先别放」具体指哪家公司、哪些内容；发袁工版本前确认",
      wait: "贺旭",
      time: "未给时间",
      next: "向贺旭确认对外版本中哪些公司名和内容需要隐去",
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
      title: "贺旭同事提到的「配件」是什么；等他回复",
      wait: "贺旭",
      time: "未给时间",
      next: "跟进贺旭的配件答复，确认是否需要补充进机器报价",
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
      title: "客户问能否点照片直接跳到视频对应秒数；这是诉求，不是已确认能力或承诺",
      wait: "客户 / 内部",
      time: "未给时间",
      next: "确认产品能力边界，再决定如何回复客户",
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
      title: "向袁工说明 S2 的像素和画质；照片清晰度是客户的核心顾虑",
      wait: "袁工",
      time: "未给时间",
      next: "准备 S2 分辨率／画质说明，必要时配合原图或样片给袁工讲清楚",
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

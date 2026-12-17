// 公开课程目录。正文仅由开放版本或授权接口提供。运行 npm run sync:catalog 更新。
export const weeks = [
  {
    "id": "week-1",
    "label": "第 1 周",
    "stage": "新手启蒙",
    "title": "认识大模型与最小调用",
    "summary": "讲透大模型是什么，并跑通第一个最小调用脚本。",
    "output": "一个可运行的最小对话脚本",
    "mindset": "先跑通，再深挖。",
    "goals": [
      "理解大模型本质",
      "认识消息角色",
      "跑通最小脚本"
    ],
    "lessons": [
      {
        "id": "w1l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "什么是大模型",
        "duration": "90 分钟",
        "jdKeywords": [
          "LLM 基础",
          "API 调用",
          "上下文",
          "Token"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w1l2",
        "label": "课时 2",
        "type": "基础课",
        "title": "Token、上下文和参数",
        "duration": "90 分钟",
        "jdKeywords": [
          "LLM 基础",
          "API 调用",
          "上下文",
          "Token"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w1l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "写第一个模型调用脚本",
        "duration": "90 分钟",
        "jdKeywords": [
          "LLM 基础",
          "API 调用",
          "上下文",
          "Token"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型算法工程师"
        ]
      }
    ]
  },
  {
    "id": "week-2",
    "label": "第 2 周",
    "stage": "新手启蒙",
    "title": "Prompt 工程入门",
    "summary": "学会把模糊需求写成清晰任务说明书。",
    "output": "一套 Prompt 模板",
    "mindset": "Prompt 不是玄学，是规格设计。",
    "goals": [
      "掌握四要素",
      "理解 few-shot",
      "沉淀模板"
    ],
    "lessons": [
      {
        "id": "w2l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "Prompt 四要素",
        "duration": "90 分钟",
        "jdKeywords": [
          "Prompt",
          "Few-shot",
          "模板设计"
        ],
        "roleCoverage": [
          "AI 应用开发工程师"
        ]
      },
      {
        "id": "w2l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "few-shot 与示例驱动",
        "duration": "90 分钟",
        "jdKeywords": [
          "Prompt",
          "Few-shot",
          "模板设计"
        ],
        "roleCoverage": [
          "AI 应用开发工程师"
        ]
      },
      {
        "id": "w2l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "做 Prompt 模板库",
        "duration": "90 分钟",
        "jdKeywords": [
          "Prompt",
          "Few-shot",
          "模板设计"
        ],
        "roleCoverage": [
          "AI 应用开发工程师"
        ]
      }
    ]
  },
  {
    "id": "week-3",
    "label": "第 3 周",
    "stage": "入门打底",
    "title": "结构化输出",
    "summary": "让模型输出变成程序可消费结果。",
    "output": "一个 JSON 校验模块",
    "mindset": "可验证优先于好看。",
    "goals": [
      "理解 JSON 输出",
      "学会 schema",
      "学会重试降级"
    ],
    "lessons": [
      {
        "id": "w3l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "为什么要结构化输出",
        "duration": "90 分钟",
        "jdKeywords": [
          "结构化输出",
          "JSON Schema",
          "错误恢复"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      },
      {
        "id": "w3l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "Schema、校验与重试",
        "duration": "90 分钟",
        "jdKeywords": [
          "结构化输出",
          "JSON Schema",
          "错误恢复"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      },
      {
        "id": "w3l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "需求转研发计划助手",
        "duration": "90 分钟",
        "jdKeywords": [
          "结构化输出",
          "JSON Schema",
          "错误恢复"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      }
    ]
  },
  {
    "id": "week-4",
    "label": "第 4 周",
    "stage": "入门打底",
    "title": "Embedding 与语义检索",
    "summary": "理解语义搜索，为 RAG 打基础。",
    "output": "一个语义搜索原型",
    "mindset": "先学会找资料，再学会基于资料回答。",
    "goals": [
      "理解 embedding",
      "掌握相似度",
      "实现最小检索"
    ],
    "lessons": [
      {
        "id": "w4l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "Embedding 是什么",
        "duration": "90 分钟",
        "jdKeywords": [
          "Embedding",
          "向量检索",
          "TopK",
          "切块策略"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w4l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "相似度与切块策略",
        "duration": "90 分钟",
        "jdKeywords": [
          "Embedding",
          "向量检索",
          "TopK",
          "切块策略"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w4l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "最小语义搜索工具",
        "duration": "90 分钟",
        "jdKeywords": [
          "Embedding",
          "向量检索",
          "TopK",
          "切块策略"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型算法工程师"
        ]
      }
    ]
  },
  {
    "id": "week-5",
    "label": "第 5 周",
    "stage": "入门打底",
    "title": "RAG 基础",
    "summary": "让模型先查资料，再回答问题。",
    "output": "一个文档问答助手",
    "mindset": "可追溯答案比流畅答案更重要。",
    "goals": [
      "理解 RAG 全链路",
      "学会引用",
      "做文档助手"
    ],
    "lessons": [
      {
        "id": "w5l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "RAG 的完整工作流",
        "duration": "90 分钟",
        "jdKeywords": [
          "RAG",
          "引用",
          "拒答",
          "知识问答"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w5l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "引用与拒答",
        "duration": "90 分钟",
        "jdKeywords": [
          "RAG",
          "引用",
          "拒答",
          "知识问答"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w5l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "文档问答助手 1.0",
        "duration": "90 分钟",
        "jdKeywords": [
          "RAG",
          "引用",
          "拒答",
          "知识问答"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师",
          "大模型算法工程师"
        ]
      }
    ]
  },
  {
    "id": "week-6",
    "label": "第 6 周",
    "stage": "工程上手",
    "title": "RAG 优化与上下文工程",
    "summary": "把 RAG 从能用优化到更稳、更准。",
    "output": "一份 RAG 优化报告",
    "mindset": "先定位问题，再做优化。",
    "goals": [
      "掌握 query rewrite",
      "掌握 rerank",
      "学会错误分析"
    ],
    "lessons": [
      {
        "id": "w6l1",
        "label": "课时 1",
        "type": "深挖课",
        "title": "查询改写与重排",
        "duration": "90 分钟",
        "jdKeywords": [
          "Query Rewrite",
          "Rerank",
          "上下文工程",
          "错误分析"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w6l2",
        "label": "课时 2",
        "type": "诊断课",
        "title": "RAG 错误分析",
        "duration": "90 分钟",
        "jdKeywords": [
          "Query Rewrite",
          "Rerank",
          "上下文工程",
          "错误分析"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w6l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "把 RAG 升级到 2.0",
        "duration": "90 分钟",
        "jdKeywords": [
          "Query Rewrite",
          "Rerank",
          "上下文工程",
          "错误分析"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      }
    ]
  },
  {
    "id": "week-7",
    "label": "第 7 周",
    "stage": "工程上手",
    "title": "Tool Calling",
    "summary": "让模型开始调用外部系统。",
    "output": "一个双工具业务助手",
    "mindset": "模型负责决策，程序负责安全执行。",
    "goals": [
      "理解工具协议",
      "设计工具 schema",
      "学会回填结果"
    ],
    "lessons": [
      {
        "id": "w7l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "为什么 Tool Calling 是分水岭",
        "duration": "90 分钟",
        "jdKeywords": [
          "Tool Calling",
          "Function Calling",
          "权限边界"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      },
      {
        "id": "w7l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "工具设计与权限边界",
        "duration": "90 分钟",
        "jdKeywords": [
          "Tool Calling",
          "Function Calling",
          "权限边界"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      },
      {
        "id": "w7l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "查文档 + 建工单助手",
        "duration": "90 分钟",
        "jdKeywords": [
          "Tool Calling",
          "Function Calling",
          "权限边界"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      }
    ]
  },
  {
    "id": "week-8",
    "label": "第 8 周",
    "stage": "工程上手",
    "title": "Agent 基础",
    "summary": "理解多步任务执行的核心机制。",
    "output": "一个 3 步 Agent",
    "mindset": "Agent 是受控循环，不是无限自主。",
    "goals": [
      "掌握循环结构",
      "学会状态设计",
      "学会终止条件"
    ],
    "lessons": [
      {
        "id": "w8l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "Agent 比普通调用多了什么",
        "duration": "90 分钟",
        "jdKeywords": [
          "Agent",
          "状态机",
          "计划执行",
          "观察循环"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      },
      {
        "id": "w8l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "状态、观察与反思",
        "duration": "90 分钟",
        "jdKeywords": [
          "Agent",
          "状态机",
          "计划执行",
          "观察循环"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      },
      {
        "id": "w8l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "实现最小多步 Agent",
        "duration": "90 分钟",
        "jdKeywords": [
          "Agent",
          "状态机",
          "计划执行",
          "观察循环"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      }
    ]
  },
  {
    "id": "week-9",
    "label": "第 9 周",
    "stage": "精通落地",
    "title": "工作流、记忆与模型路由",
    "summary": "学会组合架构而不是迷信单模型。",
    "output": "一个带路由的研究助理",
    "mindset": "成熟系统靠组合，不靠神模型。",
    "goals": [
      "区分 workflow/agent",
      "学会摘要记忆",
      "实现模型路由"
    ],
    "lessons": [
      {
        "id": "w9l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "Workflow 与 Agent 的边界",
        "duration": "90 分钟",
        "jdKeywords": [
          "Workflow",
          "Memory",
          "Router",
          "多模型调度"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w9l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "摘要记忆与长期知识",
        "duration": "90 分钟",
        "jdKeywords": [
          "Workflow",
          "Memory",
          "Router",
          "多模型调度"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w9l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "模型路由原型",
        "duration": "90 分钟",
        "jdKeywords": [
          "Workflow",
          "Memory",
          "Router",
          "多模型调度"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      }
    ]
  },
  {
    "id": "week-10",
    "label": "第 10 周",
    "stage": "精通落地",
    "title": "Eval 与可观测性",
    "summary": "摆脱凭感觉调系统，建立回归能力。",
    "output": "一套最小评测流程",
    "mindset": "没有评测，就没有真正优化。",
    "goals": [
      "建立题集",
      "设计评分",
      "补日志字段"
    ],
    "lessons": [
      {
        "id": "w10l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "为什么必须做 Eval",
        "duration": "90 分钟",
        "jdKeywords": [
          "Eval",
          "回归评测",
          "可观测性",
          "日志"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w10l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "评分规则与日志",
        "duration": "90 分钟",
        "jdKeywords": [
          "Eval",
          "回归评测",
          "可观测性",
          "日志"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      },
      {
        "id": "w10l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "最小回归评测流程",
        "duration": "90 分钟",
        "jdKeywords": [
          "Eval",
          "回归评测",
          "可观测性",
          "日志"
        ],
        "roleCoverage": [
          "大模型工程师",
          "大模型算法工程师"
        ]
      }
    ]
  },
  {
    "id": "week-11",
    "label": "第 11 周",
    "stage": "精通落地",
    "title": "安全与 Guardrails",
    "summary": "让系统不仅聪明，而且可靠可控。",
    "output": "一套最小安全护栏方案",
    "mindset": "没有护栏的 AI 系统，迟早出事。",
    "goals": [
      "识别风险",
      "设计审批",
      "做程序级护栏"
    ],
    "lessons": [
      {
        "id": "w11l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "最常见的 6 类风险",
        "duration": "90 分钟",
        "jdKeywords": [
          "Guardrails",
          "安全",
          "风险分级",
          "审批"
        ],
        "roleCoverage": [
          "大模型工程师",
          "AI 应用开发工程师"
        ]
      },
      {
        "id": "w11l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "权限、审批与内容护栏",
        "duration": "90 分钟",
        "jdKeywords": [
          "Guardrails",
          "安全",
          "风险分级",
          "审批"
        ],
        "roleCoverage": [
          "大模型工程师",
          "AI 应用开发工程师"
        ]
      },
      {
        "id": "w11l3",
        "label": "课时 3",
        "type": "实战课",
        "title": "给 Agent 加 Guardrails 1.0",
        "duration": "90 分钟",
        "jdKeywords": [
          "Guardrails",
          "安全",
          "风险分级",
          "审批"
        ],
        "roleCoverage": [
          "大模型工程师",
          "AI 应用开发工程师"
        ]
      }
    ]
  },
  {
    "id": "week-12",
    "label": "第 12 周",
    "stage": "精通落地",
    "title": "部署、成本与毕业项目",
    "summary": "把课程作品推进到可交付原型。",
    "output": "一个毕业作品与上线清单",
    "mindset": "会做功能只是开始，会运营才算成熟。",
    "goals": [
      "掌握缓存降级",
      "学会成本治理",
      "完成毕业答辩"
    ],
    "lessons": [
      {
        "id": "w12l1",
        "label": "课时 1",
        "type": "认知课",
        "title": "从 Demo 到产品",
        "duration": "90 分钟",
        "jdKeywords": [
          "部署",
          "成本治理",
          "缓存",
          "毕业项目"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      },
      {
        "id": "w12l2",
        "label": "课时 2",
        "type": "深挖课",
        "title": "成本治理与降级策略",
        "duration": "90 分钟",
        "jdKeywords": [
          "部署",
          "成本治理",
          "缓存",
          "毕业项目"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      },
      {
        "id": "w12l3",
        "label": "课时 3",
        "type": "毕业课",
        "title": "毕业作品答辩",
        "duration": "90 分钟",
        "jdKeywords": [
          "部署",
          "成本治理",
          "缓存",
          "毕业项目"
        ],
        "roleCoverage": [
          "AI 应用开发工程师",
          "大模型工程师"
        ]
      }
    ]
  }
];

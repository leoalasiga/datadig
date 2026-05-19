export const requirementIntakeQuestions = [
  {
    key: "title",
    role: "AI 需求专家",
    prompt: "这条需求叫什么？用一句话命名。",
    placeholder: "例：会员续费提醒自动化"
  },
  {
    key: "businessScenario",
    role: "AI 需求专家",
    prompt: "业务人员现在遇到的场景是什么？",
    placeholder: "例：运营每天手动筛选即将到期会员，容易漏发提醒。"
  },
  {
    key: "requester",
    role: "AI 需求专家",
    prompt: "谁提出并负责验收这条需求？",
    placeholder: "例：会员运营负责人 / 增长产品经理"
  },
  {
    key: "targetUser",
    role: "AI 需求专家",
    prompt: "第一个使用者是谁？",
    placeholder: "例：会员运营专员，每天处理续费跟进"
  },
  {
    key: "currentWorkaround",
    role: "AI 需求专家",
    prompt: "现在不用这个功能时，团队怎么解决这个问题？",
    placeholder: "例：导出 Excel 后人工筛选，再手动群发提醒。"
  },
  {
    key: "desiredOutcome",
    role: "AI 需求专家",
    prompt: "上线后希望产生什么业务结果？",
    placeholder: "例：提前 7 天自动提醒，减少人工筛选。"
  },
  {
    key: "constraints",
    role: "AI 需求专家",
    prompt: "有哪些上线约束、权限、数据或时间边界？",
    placeholder: "例：2 周内上线，只能读取会员到期时间和手机号。"
  },
  {
    key: "successMetrics",
    role: "AI 需求专家",
    prompt: "什么指标证明这个需求做成了？",
    placeholder: "例：提醒触达率 95%，续费转化提升 10%。"
  },
  {
    key: "priority",
    role: "AI 需求专家",
    prompt: "这条需求的优先级和原因是什么？",
    placeholder: "例：P1，本月续费活动依赖该能力。"
  },
  {
    key: "sourceMaterial",
    role: "AI 需求专家",
    prompt: "有没有原始材料、会议纪要、截图或补充链接？",
    placeholder: "例：会议纪要、用户反馈、数据看板链接或截图路径。"
  }
];

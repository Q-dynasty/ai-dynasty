// 每行填写一个字段，便于辨认遗漏或重复的要求。
const fields = ["角色", "目标", "约束", "格式"];

export const meetingPrompt = [
  "角色：会议纪要整理员",
  "目标：从会议记录中提取已确认的决定和待办事项",
  "约束：按原文提取；负责人或截止日期未提及就写“待确认”；不要把讨论中的建议当成决定",
  "格式：先列决定，再按“事项｜负责人｜截止日期”输出待办",
].join("\n");

export function inspectPrompt(input) {
  const sections = new Map();
  const errors = [];
  for (const [index, line] of input.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const match = /^\s*(角色|目标|约束|格式)\s*[:：](.*)$/u.exec(line);
    if (!match) {
      errors.push(`第 ${index + 1} 行应以角色、目标、约束或格式开头，后跟冒号。`);
      continue;
    }
    const [, field, value] = match;
    if (sections.has(field)) {
      errors.push(`第 ${index + 1} 行重复填写了“${field}”。`);
      continue;
    }
    sections.set(field, value.trim());
  }
  for (const field of fields) {
    if (!sections.has(field)) errors.push(`缺少“${field}”，请补一行。`);
    else if (!sections.get(field)) errors.push(`“${field}”为空，请填写具体内容。`);
  }
  return {
    valid: errors.length === 0,
    errors,
    prompt: errors.length ? "" : fields.map(field => `${field}：${sections.get(field)}`).join("\n"),
  };
}

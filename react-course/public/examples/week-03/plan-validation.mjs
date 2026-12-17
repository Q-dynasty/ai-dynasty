// 教学契约：只接受三个指定字段；结构通过不代表业务事实已经核实。
export function validatePlan(data) {
  const errors = [];
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      valid: false,
      errors: [{ field: "$", message: "顶层必须是 JSON 对象。" }],
    };
  }
  const required = ["title", "priority", "tasks"];
  for (const key of required) {
    if (!Object.hasOwn(data, key))
      errors.push({ field: key, message: `缺少必填字段 ${key}。` });
  }
  for (const key of Object.keys(data)) {
    if (!required.includes(key))
      errors.push({
        field: key,
        message: "当前契约不允许额外字段，请删除或先修改契约。",
      });
  }
  if (
    Object.hasOwn(data, "title") &&
    (typeof data.title !== "string" || !data.title.trim())
  ) {
    errors.push({ field: "title", message: "title 必须是非空字符串。" });
  }
  if (
    Object.hasOwn(data, "priority") &&
    !["low", "medium", "high"].includes(data.priority)
  ) {
    errors.push({
      field: "priority",
      message: "priority 只能是 low、medium 或 high。",
    });
  }
  if (Object.hasOwn(data, "tasks")) {
    if (!Array.isArray(data.tasks) || data.tasks.length === 0) {
      errors.push({
        field: "tasks",
        message: "tasks 必须是至少包含一项的数组。",
      });
    } else {
      data.tasks.forEach((task, index) => {
        if (typeof task !== "string" || !task.trim())
          errors.push({
            field: `tasks[${index}]`,
            message: "每项任务必须是非空字符串。",
          });
      });
    }
  }
  return { valid: errors.length === 0, errors };
}

export function inspectPlan(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return {
      valid: false,
      stage: "syntax",
      errors: [
        {
          field: "$",
          message:
            "JSON 语法错误：检查双引号、逗号和括号，不要包含 Markdown 代码围栏。",
        },
      ],
    };
  }
  const result = validatePlan(data);
  return {
    ...result,
    stage: result.valid ? "passed" : "schema",
    ...(result.valid
      ? {
          data,
          reminder:
            "字段与类型检查通过。任务是否可行、内容是否真实，仍需业务验证。",
        }
      : {}),
  };
}

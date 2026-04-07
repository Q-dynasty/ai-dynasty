const apiKey = process.env.OPENAI_API_KEY;
const baseURL = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
const model = process.env.LLM_MODEL || "YOUR_MODEL";

async function chat(messages) {
  const response = await fetch(`${baseURL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

async function main() {
  const answer = await chat([
    {
      role: "system",
      content: "你是一名 AI 助教，要把复杂概念讲得清楚、准确、通俗。",
    },
    {
      role: "user",
      content: "请用 3 句话解释什么是大语言模型。",
    },
  ]);

  console.log("模型回答：\n");
  console.log(answer);
}

main().catch(console.error);

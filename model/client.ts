import axios from "axios";
import { getChatConfig, saveChatMessages } from "../db/lowdb.ts";
import { SYSTEM_PROMPT } from "../config/prompts_zh.ts";
import { searchByName } from "../list/list.ts";

//流式响应开关
let streamResponse = false;
//深度思考enabled和disabled开关
let deepThinking = false;

/**
 * 调用GLM模型接口通用型接口不会处理各种情况单次无记忆请求
 * @param message 用户消息
 */
export async function getglm(message: string) {
  const config = await getChatConfig();
  const baseUrl = config?.base_url || "";
  const apiKey = config?.api_key || "";
  const model = config?.model || "glm-6b-flash";
  const response = await axios.post(
    baseUrl,
    {
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message },
      ],
      model: model,
      thinking: { enabled: deepThinking },
      stream: streamResponse,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    },
  );
  const content = await deepFindContent(response.data);

  await saveChatMessages([
    { role: "user", content: message },
    { role: "assistant", content: content },
  ]);

  return content;
}

/**
 * 调用GLM模型接口多轮对话请求
 * @param message 用户消息
 */
export async function getChats(message: string) {
  const config = await getChatConfig();
  const baseUrl = config?.base_url || "";
  const apiKey = config?.api_key || "";
  const model = config?.model || "glm-6b-flash";

  // 提取可能的 filename
  let filename = "default";
  const tempMsg = { role: "user", content: message };
  if (tempMsg.content && typeof tempMsg.content === "string") {
    const match = tempMsg.content.match(/<list>(.*?)<\/list>/);
    if (match) {
      filename = match[1].trim();
    }
  }

  // 加载历史
  const history = await searchByName(`${filename}.json`);

  // 初始化消息：系统提示 + 历史 + 当前用户消息
  let messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    { role: "user", content: message },
  ];

  let response;
  let content;
  let attempts = 0;
  const maxAttempts = 5; // 防止无限循环

  do {
    response = await axios.post(
      baseUrl,
      {
        messages,
        model: model,
        thinking: { enabled: deepThinking },
        stream: streamResponse,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      },
    );

    content = await deepFindContent(response.data);

    // 检查是否有 <cat namu="..."/>
    const catMatch = content?.match(/<cat namu="([^"]+)"/);
    if (catMatch && attempts < maxAttempts) {
      const memoryName = catMatch[1];
      const memoryMessages = await searchByName(`${memoryName}.json`);
      // 添加记忆到消息中（在系统提示后，历史前）
      messages.splice(1, 0, ...memoryMessages);
      attempts++;
    } else {
      break;
    }
  } while (attempts < maxAttempts);

  // 储存对话（用户 + 助手响应）
  await saveChatMessages([
    { role: "user", content: message },
    { role: "assistant", content: content },
  ]);

  // 格式化显示内容：去除 <list> 标签（如果存在）
  let displayContent = content || "";
  displayContent = displayContent.replace(/<list>.*?<\/list>/g, "");

  const formattedContent = formatContent(displayContent);
  return {
    result: response.data,
    formatted: formattedContent,
    rawContent: content,
  };
}

/**
 * 深度搜索 content 字段尝试强行兼容所有返回格式
 * @param obj 接收一个对象
 * @returns
 */
function deepFindContent(obj: any): string | null {
  if (!obj || typeof obj !== "object") return null;

  // 当前层有 content
  if (typeof obj.content === "string" && obj.content.trim() !== "") {
    return obj.content;
  }

  // 递归查找
  for (const key of Object.keys(obj)) {
    const result = deepFindContent(obj[key]);
    if (result) return result;
  }

  return null;
}
/**
 * 对返回消息分段并计算长度时间
 * @param content 消息内容
 * @returns 分段后的消息数组，每段包含消息内容、预计时间和可选的引用标识
 */
export function formatContent(
  content: string,
): Array<{ message: string; time: number; ref?: string }> {
  // 截断开头和结尾的换行符
  content = content.replace(/^\n+/, "").replace(/\n+$/, "");

  // 正则匹配 <ref:msgX>
  const segments: Array<{ message: string; time: number; ref?: string }> = [];

  const parts = content.split(/(<ref:msg\d+>)/g);

  let currentRef: string | undefined = undefined;

  for (const part of parts) {
    if (part.match(/^<ref:msg\d+>$/)) {
      currentRef = part.replace(/^<ref:|>$|/g, "");
    } else if (part.trim() !== "") {
      const subSegments = part.split("\n\n").filter((s) => s.trim() !== "");
      const typingSpeed = 4;

      for (const sub of subSegments) {
        const calculatedTime = Math.ceil(sub.length / typingSpeed);
        const time = calculatedTime > 8 ? 5 : calculatedTime;
        segments.push({
          message: sub,
          time,
          ref: currentRef,
        });
      }
    }
  }

  if (segments.length === 0 && content.trim() !== "") {
    const subSegments = content.split("\n\n").filter((s) => s.trim() !== "");
    const typingSpeed = 4;
    return subSegments.map((s) => {
      const calculatedTime = Math.ceil(s.length / typingSpeed);
      return {
        message: s,
        time: calculatedTime > 8 ? 5 : calculatedTime,
      };
    });
  }

  return segments;
}

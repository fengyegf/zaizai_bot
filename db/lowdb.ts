import { JSONFilePreset } from "lowdb/node";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { writeFile, mkdir, readFile } from "node:fs/promises";
import type { ChatConfig } from "../types/gml.d.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * 大模型数据库
 */
const defaultdata = { config: {} };
const chatdb = JSONFilePreset(__dirname + "/config.json", defaultdata);
export default chatdb;
/**
 * 检查配置文件是否存在
 * @returns 是否存在
 */
export function configExists(): boolean {
  const configPath = join(__dirname, "config.json");
  return existsSync(configPath);
}
/**
 * 更新聊天插件模型配置
 * @param baseUrl 模型地址
 * @param apiKey API 密钥
 * @param model 模型名称
 */
export async function updateChatConfig(
  baseUrl: string,
  apiKey: string,
  model: string,
) {
  const db = await chatdb;
  db.data.config = { base_url: baseUrl, api_key: apiKey, model: model };
  await db.write();
}

/**
 * 获取聊天插件配置
 * @returns
 */
export async function getChatConfig(): Promise<ChatConfig | undefined> {
  const db = await chatdb;
  const config = db.data.config;
  return config;
}
/**
 * 储存对话记录
 * @param messages 消息列表
 * @return
 */
export async function saveChatMessages(messages: Array<any>) {
  const listDir = join(__dirname, "../list");
  await mkdir(listDir, { recursive: true });

  let filename = "default";
  for (const msg of messages) {
    if (msg.content && typeof msg.content === "string") {
      const match = msg.content.match(/<list>(.*?)<\/list>/);
      if (match) {
        filename = match[1].trim();
        break;
      }
    }
  }

  const filePath = join(listDir, `${filename}.json`);
  let existingMessages: Array<any> = [];
  if (existsSync(filePath)) {
    try {
      const data = await readFile(filePath, "utf-8");
      existingMessages = JSON.parse(data);
    } catch {
      // 如果解析失败，忽略
    }
  }

  // 追加新消息
  existingMessages.push(...messages);

  await writeFile(filePath, JSON.stringify(existingMessages, null, 2));
}

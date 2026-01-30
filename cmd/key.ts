import { updateChatConfig } from "../db/lowdb.ts";
import { sendMessage } from "@TDLib/function/message.ts";
import type { Client } from "tdl";
import type { message } from "tdlib-types";

/**
 * 配置聊天插件的key
 * @param client 客户端
 * @param message 消息对象
 * @returns
 */
export default async function chatlnit(client: Client, message: message) {
  const text = (message.content as any).text?.text;
  if (!text) return;
  const parts = text.trim().split(/\s+/);
  if (parts.length < 4) {
    await sendMessage(client, message.chat_id, {
      reply_to_message_id: message.id,
      text: "用法：/chatlnit <请求地址> <api密钥> <模型名称>",
    });
    return;
  }

  const [_, baseUrl, apiKey, model] = parts;
  await updateChatConfig(baseUrl, apiKey, model);

  await sendMessage(client, message.chat_id, {
    reply_to_message_id: message.id,
    text: "聊天插件配置成功！",
  });
}

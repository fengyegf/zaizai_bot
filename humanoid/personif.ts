import type { Client } from "tdl";
import { sendMessage } from "@TDLib/function/message.ts";

/**
 * 初次见面问候
 */
export async function getInitialGreeting(
  client: Client,
  chatId: number,
  messageId: number,
) {
  const message = [
    { message: "你好！很高兴见到你。", time: 2 },
    { message: "接下来将由我指引你配置初始化", time: 4 },
    {
      message:
        "请使用\n/chatlnit命令 + 请求地址 + api密钥 + 模型名称\n的顺序依次发送给我",
      time: 5,
    },
  ];
  await handleResponseSegments(client, chatId, messageId, message);
}

/**
 * 打字并分段发送回复
 * @param client 客户端
 * @param chatId 聊天ID
 * @param messageId 消息ID
 * @param segments 分段内容及时间
 */
export async function handleResponseSegments(
  client: Client,
  chatId: number,
  messageId: number,
  segments: Array<{
    message: string;
    time: number;
    ref?: string;
    replyToId?: number;
  }>,
) {
  async function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  for (const segment of segments) {
    const typingMs = segment.time * 1000;
    const intervalMs = 1000;
    const iterations = Math.ceil(typingMs / intervalMs);

    for (let i = 0; i < iterations; i++) {
      await client.invoke({
        _: "sendChatAction",
        chat_id: chatId,
        action: {
          _: "chatActionTyping",
        },
      });
      if (i < iterations - 1) {
        await delay(intervalMs);
      }
    }

    await sendMessage(client, chatId, {
      text: segment.message,
      reply_to_message_id: segment.replyToId || messageId,
    });
  }
}

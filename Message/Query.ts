import { getConfig } from "@db/config.ts";
import { configExists } from "../db/lowdb.ts";
import { getInitialGreeting } from "../humanoid/personif.ts";
import type { Client } from "tdl";
import { getMe } from "@TDLib/function/get.ts";
import { getChats } from "../model/client.ts";
import { processMessage } from "../model/system.ts";
import { sendMessage } from "@TDLib/function/message.ts";
// 是否过滤命令
let filterCommands = true;
// 是否只能管理使用
let filterAllPlaces = true;
// 过滤命令符号列表
const commandList = ["/", "／", "!", "！", ".", "。", "-", "－", "~", "～"];

const adminId = await getConfig("admin");
/**
 * 过滤消息
 * @param message 消息
 * @returns 是否通过过滤
 */
export async function filterMessage(client: Client, message: any) {
  switch (message.content._) {
    case "messageText":
      //命令处理
      if (filterCommands === true) {
        for (const cmd of commandList) {
          if (message.content.text.text.startsWith(cmd)) {
            return;
          }
        }
      }

      //判断是否仅管理使用
      if (filterAllPlaces === true) {
        if (message.chat_id !== adminId?.super_admin) return;
      }

      //排除Bot自己
      const me = await getMe(client);
      if (
        message.sender_id?._ === "messageSenderUser" &&
        message.sender_id.user_id === me.id
      ) {
        return;
      }
      if (!configExists()) {
        await getInitialGreeting(client, message.chat_id, message.id);
      }

      await processMessage(message.id, "msg", message.content.text.text);

      // 发送正在输入状态
      await client.invoke({
        _: "sendChatAction",
        chat_id: message.chat_id,
        action: {
          _: "chatActionTyping",
        },
      });

      const chats = await getChats(message.content.text.text);

      // 分段发送消息
      for (const segment of chats.formatted) {
        await sendMessage(client, message.chat_id, {
          text: segment.message,
          reply_to_message_id: message.id,
        });
        if (segment.time > 0) {
          await new Promise((resolve) =>
            setTimeout(resolve, segment.time * 1000),
          );
        }
      }
      // console.log(JSON.stringify("调用返回" + messagedc));

      // const response = await formatContent(messagedc);
      // console.log("分段计算", JSON.stringify(response, null, 2));

      // const chatfid = await processMessage(
      //   "",
      //   "format_reply",
      //   JSON.stringify(response),
      // );

      // console.log("大模型返回需要", JSON.stringify(chatfid, null, 2));

      // await getglm(message.content.text.text);

      break;
    case "messagePhoto":
      // console.log("消息内容类型：图片", JSON.stringify(message.content.photo));
      break;
    case "messageVideo":
      // console.log("消息内容类型：视频", JSON.stringify(message.content.video));
      break;
  }
  return;
}

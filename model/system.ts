// 缓存当前对话的消息ID和消息映射
let currentMessageId: string | null = null;
let currentSessionMessages: string[] = [];
let messageIdMap: Map<string, string> = new Map();
let msgCounter = 1; // 消息计数器，用于生成 msg1, msg2 等

/**
 * 对消息进行分控及格式化请求和返回
 * @param message_id 消息ID
 * @param tempId 消息条数标识，如 'msg', 'generate_reply' 或 'format_reply'
 * @param text 消息内容或 JSON 字符串
 * @returns 根据 tempId 返回不同类型：generate_reply 返回字符串，format_reply 返回数组，否则 undefined
 */
export async function processMessage(
  message_id: string,
  tempId: string,
  text: string,
): Promise<any> {
  if (tempId.startsWith("msg")) {
    // 用户消息：缓存消息ID，存储消息映射，累积消息内容
    // 如果 tempId 是 'msg'，自动生成 msg1, msg2 等
    const actualTempId = tempId === "msg" ? `msg${msgCounter++}` : tempId;
    currentMessageId = message_id;
    messageIdMap.set(actualTempId, message_id);
    currentSessionMessages.push(`[${actualTempId}]${text}`);
    console.log(
      `累积用户消息: ${actualTempId} - ${text}, 当前消息ID: ${message_id}`,
    );
    console.log(`当前累积消息: ${currentSessionMessages.join(" | ")}`);
    return undefined;
  } else if (tempId === "generate_reply") {
    // 生成回复：返回组合消息，让外部调用大模型
    const combinedMessage = currentSessionMessages.join(" ");
    console.log(`生成回复，组合消息: ${combinedMessage}`);

    // 清除缓存
    currentMessageId = null;
    currentSessionMessages = [];
    messageIdMap.clear();
    msgCounter = 1; // 重置计数器

    return combinedMessage;
  } else if (tempId === "format_reply") {
    // 格式化回复：解析 JSON 数组，添加 replyMessageId
    const segments = JSON.parse(text);
    console.log(`格式化回复段落:`, segments);

    const result = segments.map((segment: any) => ({
      ...segment,
      replyMessageId: segment.ref
        ? messageIdMap.get(segment.ref)
        : currentMessageId,
    }));

    console.log(`添加 replyMessageId 后的结果:`, result);

    // 不清除缓存，等待后续
    return result;
  }
}

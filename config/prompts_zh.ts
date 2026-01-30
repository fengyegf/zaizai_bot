import { readFile } from "fs/promises";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { getAllJsonNames } from "../list/list.ts";
export async function loadPromptFromMd(path: string): Promise<string> {
  return await readFile(path, "utf-8");
}
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const today = new Date();
const weekdayNames = [
  "星期日",
  "星期一",
  "星期二",
  "星期三",
  "星期四",
  "星期五",
  "星期六",
];
const weekday = weekdayNames[today.getDay()];
const formattedDate = `${today.getFullYear()}年${String(
  today.getMonth() + 1,
).padStart(2, "0")}月${String(today.getDate()).padStart(2, "0")}日 ${weekday}`;

const lists = await getAllJsonNames();

const prompt = await loadPromptFromMd(__dirname + "/memory.md");

export const SYSTEM_PROMPT =
  "今天的日期是: " +
  formattedDate +
  `\n ${prompt}` +
  `
可选的对话历史文件有: ` +
  lists.join(", ");

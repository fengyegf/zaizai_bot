/**
 * 对话列表排序读取和管理
 */

import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const currentDir = path.dirname(__filename);

/**
 * 读取目录下所有的json名称
 */
export async function getAllJsonNames(): Promise<string[]> {
  try {
    const files = await fs.promises.readdir(currentDir);
    return files.filter((file) => path.extname(file) === ".json");
  } catch {
    return [];
  }
}

/**
 * 搜索，传入一个对应目录名称返回对应的对话内容
 */
export async function searchByName(name: string): Promise<any[]> {
  try {
    const filePath = path.join(currentDir, name);
    const data = await fs.promises.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

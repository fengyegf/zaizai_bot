# 崽崽 (Zaizai Bot)

一个基于 TDLib 和 GLM 大模型的聊天机器人插件，为 FuyuBot 设计。机器人扮演可爱的猫娘角色，与用户进行自然、流畅的对话，支持多轮记忆和个性化回复。

![项目预览](img/ck.png)


## 项目概述

崽崽是一个智能聊天机器人，通过集成 GLM 大模型（智谱AI），实现类似 GPT 的对话逻辑。用户发送消息后，系统会携带提示词和记忆列表打包发送给大模型，根据对话长度和 Token 消耗动态调整记忆内容。项目初期专注于基础对话功能，并开放了许多预留改进的代码片段，未来计划实现主动感知算法、记忆优化、图像/语音处理等高级特性。

### 核心逻辑

- **消息处理**：用户消息经过过滤后，传递给 GLM 模型。
- **记忆管理**：对话历史存储在 JSON 文件中，支持按名称检索。
- **角色扮演**：将扮演提示词放置在单独的md中可以储存多个角色后续实现多角色扮演也不是不行
- **分段回复**：回复内容按段落分批发送，模拟打字效果。

## 功能特性

- [x] 基础对话支持
- [x] 多轮对话记忆
- [x] 记忆检索（通过 `<cat namu="记忆名称"/>` 调用）
- [x] 流式响应和深度思考开关
- [x] 基础命令配置
- [ ] 主动感知算法（计划中）
- [ ] 记忆优化（计划中）
- [ ] 图像/语音处理（计划中）
- [ ] 适配更多大模型接口

## 安装与配置

### 环境要求

- [FuyuBot](https://github.com/CatMoeCircle/Fuyu_TDBot) (bot框架)
- GLM API 密钥（智谱AI）

### 安装步骤

1. 克隆项目：
   ```bash
   git clone https://github.com/fengyegf/zaizai_bot.git
   ```
2. 配置机器人：
   - 首次运行时，发送 `/chatlnit <请求地址> <API密钥> <模型名称>` 命令配置 GLM API。
   - 示例：`/chatlnit https://open.bigmodel.cn/api/paas/v4/chat/completions sk-xxxx glm-4-flash`

3. 启动插件：
   - 将插件集成到 FuyuBot 中。

### 配置说明

- **base_url**: GLM API 端点
- **api_key**: 智谱AI API 密钥
- **model**: 使用的模型名称（如 `glm-4-flash`）

配置存储在 `db/config.json` 中。

## 使用方法

### 基本对话

直接发送消息给机器人，默认状态下是以猫娘的身份进行回复，可在config/目录下配置memory.md

### 记忆管理

- 初次对话时，大模型会使用 `<list>记忆名称</list>` 标记创建新记忆文件。
- 后续对话中，机器人可通过 `<cat namu="记忆名称"/>` 检索历史。

### 命令

- `/chatlnit <地址> <密钥> <模型>`: 配置 API 设置。

## 项目结构

```
zaizai_bot/
├── index.ts              # 插件入口
├── cmd/
│   └── key.ts            # 配置命令
├── config/
│   ├── memory.md         # 角色提示词
│   └── prompts_zh.ts     # 提示词加载
├── db/
│   └── lowdb.ts          # 数据库操作
├── humanoid/
│   └── personif.ts       # 问候和回复处理
├── list/
│   └── list.ts           # 记忆列表管理
├── Message/
│   └── Query.ts          # 消息过滤和处理
├── model/
│   ├── client.ts         # GLM API 客户端
│   └── system.ts         # 消息分控和格式化
├── types/
│   └── gml.d.ts          # 类型定义
└── README.md
```

## 开发与贡献

欢迎提交 Issue 和 Pull Request！

### 贡献指南

- Fork 项目
- 创建功能分支
- 提交 PR

## 许可证

本项目采用 MIT 许可证。

## 致谢

- 基于 [FuyuBot](https://github.com/CatMoeCircle/Fuyu_TDBot) 框架
- 使用 [GLM](https://open.bigmodel.cn/) 大模型
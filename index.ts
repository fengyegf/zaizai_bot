import type { Client } from "tdl";
import { Plugin } from "@plugin/BasePlugin.ts";
import { filterMessage } from "./Message/Query.ts";

export default class ZPlugin extends Plugin {
  name = "GLM";
  version = "1.0.0";
  type = "user";
  description = "GLM插件";

  constructor(client: Client) {
    super(client);
    this.updateHandlers = {
      updateNewMessage: {
        handler: async (update) => {
          filterMessage(client, update.message);
        },
      },
    };
    //配置key命令
    this.cmdHandlers = {
      chatlnit: {
        description: "配置聊天插件",
        handler: async (update) => {
          const mod = await import("./cmd/key.ts");
          await mod.default(this.client, update.message);
        },
      },
    };
  }
}

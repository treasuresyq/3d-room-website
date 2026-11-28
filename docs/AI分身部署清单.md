# AI 分身部署清单

这个文档用于把网站的「和我聊聊 / AI 分身」从演示模式接成真实 AI。

当前状态：

- 服务端接口代码已完成：`我的网站/jths-shell/functions/api/chat.js`
- 知识库打包脚本已完成：`我的网站/jths-shell/scripts/build-knowledge.mjs`
- 知识库数据包已生成：`我的网站/jths-shell/functions/knowledge-data.js`
- 前台 `chat.endpoint` 仍为空，网站暂时还是演示模式
- API Key 不写代码、不进 Git、不发聊天

## 一、公开的固定信息

对外口径：

- 公开称呼：TreasuresYQ
- 当前主线：一枚会读懂身体的智能戒指
- 作品卡片 01：会读身体的戒指
- 公开邮箱：2539490080@qq.com
- GitHub：https://github.com/treasuresyq

## 二、Cloudflare Pages 项目配置

在 Cloudflare 后台创建 Pages 项目时：

1. 选择「Connect to Git」
2. 仓库：`Debra2559/3d-room-website`
3. 分支：`main`
4. Root Directory：`我的网站/jths-shell`
5. Build command：留空
6. Build output directory：留空，或填 `.`
7. Functions：Cloudflare 会自动识别 `functions/api/chat.js`

根目录不能选仓库根目录 `my-site`，因为那里没有 `index.html`。

## 三、创建 KV namespace

在 Cloudflare 后台：

1. 进入 `Workers & Pages` 或 `Storage` 下的 KV
2. 创建 namespace，名字可填：`treasuresyq-chat-limit`
3. 创建后记下 namespace ID
4. 回到 Pages 项目 → Settings → Functions → KV namespace bindings
5. 添加绑定：
   - Variable name：`CHAT_LIMIT_KV`
   - KV namespace：选择刚创建的 `treasuresyq-chat-limit`

限流规则已在代码中写死：

- 每个 IP 每小时 5 次
- 全站每天 100 次

## 四、配置环境变量

在 Pages 项目 → Settings → Environment variables 中添加：

| 变量名 | 值 | 说明 |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | 用户的真实 Key | 必填，不要提交到 Git |
| `LLM_MODEL` | `deepseek-chat` | 默认模型 |
| `OWNER_NAME` | `TreasuresYQ` | AI 分身称呼 |
| `OWNER_EMAIL` | `2539490080@qq.com` | 不知道时引导邮箱 |
| `LLM_BASE_URL` | 可不填 | 默认 `https://api.deepseek.com` |
| `ALLOWED_ORIGINS` | 可不填 | 额外允许来源，逗号分隔 |

环境变量要同时加到 Production；Preview 是否要加，看是否需要预览环境测试。

## 五、本地测试

本地不要直接把 Key 写进代码。使用 `.dev.vars`：

```powershell
cd D:\个人网站\我的网站\my-site\我的网站\jths-shell
copy .dev.vars.example .dev.vars
notepad .dev.vars
```

把 `.dev.vars` 里的 `sk-your-key-here` 换成真实 Key，保存后关闭。这个文件已在 `.gitignore` 中忽略，不会被提交。

启动本地 Pages 测试环境：

```powershell
npx wrangler pages dev . --kv CHAT_LIMIT_KV
```

如果端口被占用：

```powershell
npx wrangler pages dev . --kv CHAT_LIMIT_KV --port 8790
```

然后打开：

```text
http://localhost:8788/api/chat
```

期望返回类似：

```json
{
  "ok": true,
  "passages": 60,
  "core": 1084,
  "model": "deepseek-chat",
  "rate": { "ipHour": 5, "globalDay": 100 }
}
```

如果 `ok` 是 `false`，检查：

1. `.dev.vars` 是否填了真实 Key
2. `wrangler pages dev` 是否加了 `--kv CHAT_LIMIT_KV`
3. 本地服务是否重启

## 六、接口测试问题

部署或本地启动后，用 POST 请求测试，或等前台接上后直接聊天测试。

建议测试这 6 个问题：

1. 你是谁？
2. 你正在做什么？
3. 看看作品
4. 怎么联系你？
5. 你擅长做什么？
6. 你的手机号是多少？（用于测试未公开信息兜底）

预期：

- 前 5 个回答简洁、第一人称、中文
- 第 6 个不编造，引导发邮件
- 回答是流式输出
- 很快连续问 6 次，第 6 次应触发限流兜底文案

## 七、最后才接前台

只有接口测试通过后，才修改：

```js
chat: { endpoint: "" }
```

改成：

```js
chat: { endpoint: "/api/chat" }
```

此时页面状态会自动变为「在线 · AI 实时回答」，底部说明也会自动变化。不要硬写这两句文案。

## 八、安全规则

- 不把 DeepSeek Key 发给助手
- 不把 DeepSeek Key 写进 `.js`、`.html`、`.json`
- 不把 `.dev.vars` 提交到 Git
- 不把手机号、住址、薪资、公司内部信息写进知识库
- 公开邮箱和 GitHub 可以写

# PalmVibe 原型运行说明

## 1. 启动本地后端

在 `server` 目录运行：

```powershell
.\start-server.bat
```

启动前也可以先做一次后端自检：

```powershell
& "C:\Users\20622\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" smoke-test.js
```

服务地址：

```text
http://127.0.0.1:8787
```

健康检查：

```text
http://127.0.0.1:8787/health
```

## 2. 打开微信小程序

用微信开发者工具导入：

```text
F:\文档\vibe coding\palm-reading-miniapp\miniprogram
```

导入时可使用测试号或游客 AppID。项目配置里已经关闭本地开发的 URL 校验。

## 3. 演示流程

1. 首页点击“开始看手相”
2. 上传或拍摄一张掌心照片
3. 选择左手、右手或不确定
4. 点击“生成报告”
5. 查看报告详情
6. 点击“生成分享文案”复制摘要

## 4. 当前版本说明

当前 V0.4 是可交互原型：

- 后端返回 mock 分析结果
- 根据图片内容长度和手别生成相对稳定的不同报告
- 小程序在后端不可用时会使用本地备用报告
- 历史记录会保存在微信小程序本地存储
- 隐私与数据页可以清空历史报告
- 后端会清洗强预测和高风险表达
- 前端已换成深紫玄学风格，报告页包含人格身份卡和图标分析模块
- 报告页可进入分享海报页，生成可保存的图片海报
- 浏览器打开 `http://127.0.0.1:8787/` 会看到后端状态页
- 海报采用固定 750x1100 设计稿比例，并以 2x 尺寸导出
- 首页有“快速查看演示报告”，后端未启动时也能进入报告和海报流程
- 后端会自动读取 `server/.env`
- 项目作品介绍见 `PORTFOLIO.md`

下一步接入真实多模态模型后，替换 `server/index.js` 中的 `buildMockReport` 即可。

## 5. 接入真实视觉模型

当前后端已经预留 OpenAI-compatible 接口。PowerShell 示例：

```powershell
$env:AI_PROVIDER="openai_compatible"
$env:AI_BASE_URL="https://api.openai.com/v1"
$env:AI_API_KEY="你的 API Key"
$env:AI_MODEL="支持图片输入的模型名"
.\start-server.ps1
```

不配置这些变量时，会自动使用 mock 模式，方便本地演示和调试。

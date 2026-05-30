# 数据模型与接口草案

## 1. 技术栈建议

### 小程序端

- 微信原生小程序：适合快速过审和接入微信能力
- UI：自定义轻量组件，不依赖太复杂的组件库

### 服务端

- Node.js + Express / NestJS
- 或 Python FastAPI

建议第一版用 Node.js，和小程序生态更接近，部署也简单。

### 数据库

- 微信云开发数据库：最快
- 或 Supabase PostgreSQL：更像完整全栈作品

如果目标是应聘展示，建议 Supabase；如果目标是最快上线，建议微信云开发。

## 2. 数据表

### users

```json
{
  "id": "string",
  "openid": "string",
  "created_at": "datetime",
  "last_login_at": "datetime"
}
```

### palm_reports

```json
{
  "id": "string",
  "user_id": "string",
  "hand_side": "left|right|unknown",
  "image_url": "string|null",
  "image_deleted": true,
  "quality_result": {},
  "feature_json": {},
  "rule_json": {},
  "report_markdown": "string",
  "poster_json": {},
  "created_at": "datetime",
  "deleted_at": "datetime|null"
}
```

隐私建议：默认不保存原图。若为了调试必须保存，应让用户显式同意，并提供删除入口。

## 3. API

### POST /api/palm/analyze

用途：上传图片并生成报告。

请求：

```json
{
  "image_base64": "string",
  "hand_side": "left|right|unknown"
}
```

响应：

```json
{
  "report_id": "string",
  "quality": {},
  "features": {},
  "report": "string",
  "poster": {}
}
```

### GET /api/reports

用途：获取历史记录。

响应：

```json
{
  "items": [
    {
      "id": "string",
      "title": "string",
      "keywords": ["string"],
      "created_at": "datetime"
    }
  ]
}
```

### GET /api/reports/:id

用途：获取报告详情。

### DELETE /api/reports/:id

用途：删除报告和相关图片。

## 4. 分析链路

```text
用户上传图片
  -> 图片质量检测
  -> 不合格则返回重拍建议
  -> 视觉模型输出结构化特征
  -> 规则解释器生成判断
  -> 报告模型生成 Markdown
  -> 生成分享海报文案
  -> 保存报告
  -> 返回小程序展示
```


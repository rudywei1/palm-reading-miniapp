const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex <= 0) return;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  });
}

loadEnvFile();

const PORT = Number(process.env.PORT || 8787);
const MAX_BODY_BYTES = 12 * 1024 * 1024;
const AI_PROVIDER = process.env.AI_PROVIDER || 'mock';
const AI_BASE_URL = process.env.AI_BASE_URL || '';
const AI_API_KEY = process.env.AI_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || '';
const BLOCKED_TERMS = [
  '短命',
  '必死',
  '灾祸',
  '血光',
  '绝症',
  '癌症',
  '离婚',
  '克夫',
  '克妻',
  '克父',
  '克母',
  '一定发财',
  '必然发财',
  '注定',
  '必然'
];

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
    'content-length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendHtml(res, statusCode, html) {
  res.writeHead(statusCode, {
    'content-type': 'text/html; charset=utf-8',
    'content-length': Buffer.byteLength(html)
  });
  res.end(html);
}

function buildStatusHtml() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>PalmVibe Server</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #581C87 100%);
      color: #fff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    main {
      width: min(720px, calc(100vw - 40px));
      padding: 32px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.08);
      box-shadow: 0 24px 80px rgba(15, 8, 42, 0.35);
      backdrop-filter: blur(10px);
    }
    h1 { margin: 0 0 12px; font-size: 34px; }
    p { margin: 10px 0; color: rgba(255,255,255,.76); line-height: 1.7; }
    code {
      display: inline-block;
      padding: 3px 7px;
      border-radius: 7px;
      background: rgba(245, 158, 11, 0.15);
      color: #FFE8B2;
    }
    a { color: #F5C56F; }
  </style>
</head>
<body>
  <main>
    <h1>PalmVibe Server</h1>
    <p>本地后端正在运行。这个地址不是小程序页面，小程序请在微信开发者工具里打开。</p>
    <p>健康检查：<a href="/health"><code>/health</code></a></p>
    <p>分析接口：<code>POST /api/palm/analyze</code></p>
    <p>当前模式：<code>${AI_PROVIDER}</code></p>
    <p>服务版本：<code>0.5.0</code></p>
  </main>
</body>
</html>`;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('图片太大，请换一张压缩后的照片'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8') || '{}';
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(new Error('请求 JSON 格式不正确'));
      }
    });

    req.on('error', reject);
  });
}

function pick(seed, items) {
  return items[seed % items.length];
}

function makeSeed(imageBase64, handSide) {
  const hash = crypto
    .createHash('sha1')
    .update(`${handSide}:${imageBase64.slice(0, 2048)}:${imageBase64.length}`)
    .digest();
  return hash.readUInt32BE(0);
}

function sanitizeText(value) {
  if (typeof value !== 'string') return value;
  return BLOCKED_TERMS.reduce((text, term) => {
    return text.replaceAll(term, '倾向');
  }, value);
}

function sanitizeReport(report) {
  const clean = JSON.parse(JSON.stringify(report));
  clean.title = sanitizeText(clean.title);
  clean.summary = sanitizeText(clean.summary);
  clean.keywords = (clean.keywords || []).map(sanitizeText);
  clean.sections = (clean.sections || []).map((section) => ({
    title: sanitizeText(section.title),
    feature: sanitizeText(section.feature),
    interpretation: sanitizeText(section.interpretation),
    advice: sanitizeText(section.advice)
  }));
  if (clean.poster) {
    clean.poster.title = sanitizeText(clean.poster.title);
    clean.poster.keywords = (clean.poster.keywords || []).map(sanitizeText);
    clean.poster.one_liner = sanitizeText(clean.poster.one_liner);
  }
  clean.safety = {
    mode: 'entertainment_only',
    blocked_terms: BLOCKED_TERMS,
    disclaimer: '本报告仅用于娱乐和自我观察，不构成医学、心理、法律、财务或人生决策建议。'
  };
  return clean;
}

function normalizeAiReport(aiReport, fallbackBody) {
  const fallback = buildMockReport(fallbackBody);
  const source = aiReport && typeof aiReport === 'object' ? aiReport : {};
  const sections = Array.isArray(source.sections) && source.sections.length > 0
    ? source.sections.slice(0, 8).map((section) => ({
      title: String(section.title || '观察点'),
      feature: String(section.feature || '图片特征'),
      interpretation: String(section.interpretation || '从传统手相视角看，这个特征可作为自我观察的参考。'),
      advice: String(section.advice || '建议把结论当作行动提醒，而不是确定预测。')
    }))
    : fallback.sections;

  return sanitizeReport({
    report_id: crypto.randomUUID(),
    title: String(source.title || fallback.title),
    keywords: Array.isArray(source.keywords) && source.keywords.length > 0
      ? source.keywords.slice(0, 5).map(String)
      : fallback.keywords,
    summary: String(source.summary || fallback.summary),
    quality: {
      is_valid: true,
      hand_detected: true,
      quality_score: Number(source.quality_score || fallback.quality.quality_score),
      issues: Array.isArray(source.issues) ? source.issues.map(String) : [],
      suggestion: String(source.suggestion || '图片已完成分析，报告仅用于娱乐和自我观察。')
    },
    features: source.features && typeof source.features === 'object' ? source.features : fallback.features,
    sections,
    poster: {
      title: String(source.poster && source.poster.title || source.title || fallback.title),
      keywords: Array.isArray(source.poster && source.poster.keywords)
        ? source.poster.keywords.slice(0, 3).map(String)
        : fallback.keywords.slice(0, 3),
      one_liner: String(source.poster && source.poster.one_liner || source.summary || fallback.summary).slice(0, 48)
    },
    created_at: new Date().toISOString()
  });
}

function extractJsonObject(text) {
  if (!text || typeof text !== 'string') return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start < 0 || end <= start) return null;
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch (innerError) {
      return null;
    }
  }
}

async function analyzeWithOpenAiCompatible(body) {
  if (!AI_BASE_URL || !AI_API_KEY || !AI_MODEL) {
    throw new Error('AI_BASE_URL、AI_API_KEY 或 AI_MODEL 未配置');
  }

  const endpoint = `${AI_BASE_URL.replace(/\/$/, '')}/chat/completions`;
  const prompt = [
    '你是 PalmVibe 小程序的手相趣味报告生成助手。',
    '请根据用户上传的掌心图片生成娱乐向、传统文化参考向的手相报告。',
    '禁止输出寿命、疾病、灾祸、婚姻结局、财富结果等确定性预测。',
    '不要使用“注定、一定、必然、发财、短命、灾祸、血光、绝症、离婚、克夫、克妻”等表达。',
    '只输出 JSON，不要输出 Markdown。',
    'JSON 字段：title, keywords, summary, quality_score, suggestion, features, sections, poster。',
    'sections 中每项包含 title, feature, interpretation, advice。',
    `用户选择的手别：${body.hand_side || 'unknown'}`
  ].join('\n');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${AI_API_KEY}`
    },
    body: JSON.stringify({
      model: AI_MODEL,
      temperature: 0.7,
      messages: [
        {
          role: 'system',
          content: '你输出严格 JSON，用克制、年轻、可解释的中文写作。'
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${body.image_base64}`
              }
            }
          ]
        }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI 请求失败：${response.status} ${errorText.slice(0, 160)}`);
  }

  const payload = await response.json();
  const content = payload && payload.choices && payload.choices[0] && payload.choices[0].message
    ? payload.choices[0].message.content
    : '';
  const parsed = extractJsonObject(content);
  return normalizeAiReport(parsed, body);
}

async function analyzePalm(body) {
  if (AI_PROVIDER === 'openai_compatible') {
    return analyzeWithOpenAiCompatible(body);
  }
  return buildMockReport(body);
}

function buildMockReport({ image_base64: imageBase64 = '', hand_side: handSide = 'unknown' }) {
  const seed = makeSeed(imageBase64, handSide);
  const palmShape = pick(seed, ['square', 'rectangle', 'long', 'wide']);
  const headLine = pick(seed >> 3, ['straight', 'curved']);
  const heartLine = pick(seed >> 5, ['straight', 'curved']);
  const lifeDepth = pick(seed >> 7, ['medium', 'deep', 'shallow']);
  const fateLine = pick(seed >> 9, ['clear', 'faint', 'absent']);

  const archetypes = {
    square: {
      title: '稳定建设者',
      keywords: ['执行力', '现实感', '节奏稳定'],
      summary: '你更像是把想法落到地上的类型，适合用清晰目标和稳定反馈推动自己。'
    },
    rectangle: {
      title: '理性规划者',
      keywords: ['目标感', '秩序感', '耐心'],
      summary: '你倾向先看结构再行动，面对复杂事情时更适合拆解路径。'
    },
    long: {
      title: '高敏观察者',
      keywords: ['感受力', '洞察力', '创意'],
      summary: '你对细节和氛围更敏感，适合在观察、表达和创意任务里发挥优势。'
    },
    wide: {
      title: '探索行动派',
      keywords: ['主动性', '变化感', '试错力'],
      summary: '你更容易被新鲜任务点燃，适合通过项目和反馈保持动力。'
    }
  };

  const base = archetypes[palmShape];
  const now = new Date().toISOString();

  const sections = [
    {
      title: '掌型气质',
      feature: `掌型识别为 ${palmShape}`,
      interpretation: palmShape === 'long'
        ? '从传统手相视角看，长掌常被解读为感受力细、想象力更活跃。'
        : '从传统手相视角看，这类掌型通常会被解读为行动方式较明确，重视现实反馈。',
      advice: palmShape === 'wide'
        ? '给自己安排短周期项目，比长期空想更容易进入状态。'
        : '把目标写成可执行清单，会比单靠情绪驱动更稳定。'
    },
    {
      title: '思考方式',
      feature: `智慧线倾向 ${headLine}`,
      interpretation: headLine === 'straight'
        ? '智慧线偏直时，传统解读中常关联逻辑、效率和事实判断。'
        : '智慧线偏弯时，传统解读中常关联联想力、变通力和创意表达。',
      advice: headLine === 'straight'
        ? '适合先列标准再决策，避免被临时情绪打乱判断。'
        : '适合保留发散空间，但在截止时间前用清单收束。'
    },
    {
      title: '情绪与关系',
      feature: `感情线倾向 ${heartLine}`,
      interpretation: heartLine === 'straight'
        ? '感情线偏直通常会被理解为表达克制、边界感较清楚。'
        : '感情线偏弯通常会被理解为表达自然、共情力较明显。',
      advice: heartLine === 'straight'
        ? '重要关系里可以主动说出需求，减少让对方猜测。'
        : '共情别人之前，也给自己的感受留出明确位置。'
    },
    {
      title: '行动节奏',
      feature: `生命线深浅倾向 ${lifeDepth}`,
      interpretation: lifeDepth === 'deep'
        ? '生命线较深在传统解读里常被视为生活节奏和恢复力较稳定。'
        : '生命线较浅或中等时，更适合通过规律作息和阶段目标保持状态。',
      advice: '不要把生活安排得太满，稳定复盘比短期冲刺更能积累优势。'
    },
    {
      title: '事业倾向',
      feature: `事业线倾向 ${fateLine}`,
      interpretation: fateLine === 'clear'
        ? '事业线较清晰通常被解读为目标感较明显，适合长期路线。'
        : '事业线较淡或不明显不代表不好，更像是路径需要通过尝试逐步聚焦。',
      advice: fateLine === 'clear'
        ? '适合给自己设定 3 个月目标，并按周追踪进度。'
        : '适合先做小项目试错，从反馈里找到更适合自己的方向。'
    }
  ];

  return sanitizeReport({
    report_id: crypto.randomUUID(),
    title: base.title,
    keywords: base.keywords,
    summary: base.summary,
    quality: {
      is_valid: true,
      hand_detected: true,
      quality_score: 78 + (seed % 17),
      issues: [],
      suggestion: '图片可用于原型分析。正式版会加入更严格的清晰度和遮挡检测。'
    },
    features: {
      hand_side_guess: handSide,
      palm_shape: palmShape,
      line_clarity: 'medium',
      life_line: {
        depth: lifeDepth
      },
      head_line: {
        shape: headLine
      },
      heart_line: {
        shape: heartLine
      },
      fate_line: fateLine,
      confidence: 72 + (seed % 21)
    },
    sections,
    poster: {
      title: base.title,
      keywords: base.keywords,
      one_liner: base.summary.slice(0, 40)
    },
    created_at: now
  });
}

async function handleAnalyze(req, res) {
  try {
    const body = await readJsonBody(req);
    if (!body.image_base64 || typeof body.image_base64 !== 'string') {
      sendJson(res, 400, {
        message: '缺少 image_base64'
      });
      return;
    }

    const report = await analyzePalm(body);
    sendJson(res, 200, report);
  } catch (error) {
    sendJson(res, 400, {
      message: error.message || '分析失败'
    });
  }
}

function createServer() {
  return http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);

  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

    if (req.method === 'GET' && url.pathname === '/') {
      sendHtml(res, 200, buildStatusHtml());
      return;
    }

    if (req.method === 'GET' && url.pathname === '/health') {
      sendJson(res, 200, {
        ok: true,
        service: 'palmvibe-server',
        mode: AI_PROVIDER,
        version: '0.5.0'
      });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/palm/analyze') {
      handleAnalyze(req, res);
      return;
    }

    sendJson(res, 404, {
      message: 'Not found'
    });
  });
}

const server = createServer();

if (require.main === module) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`PalmVibe server listening at http://127.0.0.1:${PORT}`);
  });
}

module.exports = {
  analyzePalm,
  buildMockReport,
  buildStatusHtml,
  createServer,
  extractJsonObject,
  normalizeAiReport,
  sanitizeReport
};

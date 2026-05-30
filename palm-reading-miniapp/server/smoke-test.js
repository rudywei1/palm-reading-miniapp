const {
  analyzePalm,
  extractJsonObject,
  normalizeAiReport
} = require('./index');

async function main() {
  const report = await analyzePalm({
    image_base64: 'demo-image-base64',
    hand_side: 'left'
  });

  const parsed = extractJsonObject('{"a":1}');
  const normalized = normalizeAiReport({
    title: '测试',
    keywords: ['观察'],
    summary: '摘要',
    sections: [
      {
        title: '段落',
        feature: '特征',
        interpretation: '解释',
        advice: '建议'
      }
    ]
  }, {
    image_base64: 'demo',
    hand_side: 'right'
  });

  console.log(JSON.stringify({
    reportTitle: report.title,
    reportSections: report.sections.length,
    parsed: parsed.a,
    normalizedTitle: normalized.title,
    normalizedSections: normalized.sections.length
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


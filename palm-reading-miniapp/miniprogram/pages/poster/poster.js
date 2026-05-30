const app = getApp();

const DESIGN_WIDTH = 750;
const DESIGN_HEIGHT = 1100;

function safeText(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

function clampText(text, maxLength) {
  const value = safeText(text);
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawTextLines(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const source = safeText(text);
  const lines = [];
  let current = '';

  for (let i = 0; i < source.length; i += 1) {
    const test = current + source[i];
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = source[i];
      if (lines.length === maxLines - 1) break;
    } else {
      current = test;
    }
  }

  if (current) lines.push(current);

  const usedLength = lines.join('').length;
  if (usedLength < source.length && lines.length) {
    const last = lines.length - 1;
    lines[last] = clampText(lines[last], Math.max(2, lines[last].length));
  }

  lines.slice(0, maxLines).forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });

  return lines.length;
}

function drawCapsule(ctx, text, x, y) {
  const label = clampText(text, 8);
  const width = Math.ceil(ctx.measureText(label).width + 54);
  const height = 54;

  ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.46)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, width, height, height / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFE8B2';
  ctx.fillText(label, x + 27, y + 36);
  return width;
}

function drawStar(ctx, cx, cy, radius) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI * 2 * i) / 8 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.38;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

Page({
  data: {
    report: null,
    canvasWidth: 335,
    canvasHeight: 491,
    tempFilePath: '',
    posterReady: false
  },

  onLoad() {
    const report = app.globalData.latestReport;
    if (!report) {
      wx.redirectTo({
        url: '/pages/index/index'
      });
      return;
    }
    this.setData({ report });
  },

  onReady() {
    this.prepareCanvasSize();
  },

  prepareCanvasSize() {
    wx.createSelectorQuery()
      .select('.poster-shell')
      .boundingClientRect()
      .exec((res) => {
        const shell = res && res[0];
        const width = shell && shell.width ? Math.max(260, shell.width - 20) : 335;
        const height = Math.round(width * DESIGN_HEIGHT / DESIGN_WIDTH);
        this.setData({
          canvasWidth: width,
          canvasHeight: height
        }, () => {
          setTimeout(() => this.drawPoster(), 80);
        });
      });
  },

  drawPoster() {
    const report = this.data.report;
    if (!report) return;

    wx.createSelectorQuery()
      .select('#posterCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        const canvasInfo = res && res[0];
        if (!canvasInfo || !canvasInfo.node) {
          wx.showToast({ title: '画布初始化失败', icon: 'none' });
          return;
        }

        const canvas = canvasInfo.node;
        const ctx = canvas.getContext('2d');
        const dpr = wx.getSystemInfoSync().pixelRatio || 1;

        canvas.width = DESIGN_WIDTH * dpr;
        canvas.height = DESIGN_HEIGHT * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        this.paintPoster(ctx, report);
        this.setData({ posterReady: true });
      });
  },

  paintPoster(ctx, report) {
    const keywords = (report.keywords || []).slice(0, 3);
    const summary = report.poster && report.poster.one_liner ? report.poster.one_liner : report.summary;
    const mainSection = report.sections && report.sections[0] ? report.sections[0] : null;
    const secondSection = report.sections && report.sections[1] ? report.sections[1] : null;

    ctx.clearRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    const gradient = ctx.createLinearGradient(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
    gradient.addColorStop(0, '#1E1B4B');
    gradient.addColorStop(0.52, '#312E81');
    gradient.addColorStop(1, '#581C87');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    const glowA = ctx.createRadialGradient(118, 112, 10, 118, 112, 220);
    glowA.addColorStop(0, 'rgba(245, 158, 11, 0.34)');
    glowA.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    const glowB = ctx.createRadialGradient(646, 238, 10, 646, 238, 260);
    glowB.addColorStop(0, 'rgba(139, 92, 246, 0.52)');
    glowB.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.30)';
    ctx.lineWidth = 2;
    roundRect(ctx, 42, 42, 666, 1016, 36);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    roundRect(ctx, 70, 82, 610, 138, 28);
    ctx.fill();

    ctx.fillStyle = '#F5C56F';
    ctx.font = '700 28px sans-serif';
    ctx.fillText('PalmVibe · 掌心人格', 104, 136);

    ctx.fillStyle = 'rgba(248, 244, 255, 0.66)';
    ctx.font = '24px sans-serif';
    ctx.fillText('传统手相视角的趣味观察报告', 104, 174);

    ctx.fillStyle = '#F5C56F';
    drawStar(ctx, 617, 151, 44);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, 70, 258, 610, 356, 34);
    ctx.fill();

    ctx.fillStyle = '#F5C56F';
    ctx.font = '700 24px sans-serif';
    ctx.fillText('你的掌心人格原型', 108, 316);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 72px sans-serif';
    drawTextLines(ctx, report.title || '掌心观察者', 104, 400, 542, 82, 2);

    ctx.font = '700 24px sans-serif';
    let tagX = 104;
    keywords.forEach((keyword) => {
      const tagWidth = drawCapsule(ctx, keyword, tagX, 512);
      tagX += tagWidth + 16;
    });

    ctx.fillStyle = 'rgba(248, 244, 255, 0.78)';
    ctx.font = '28px sans-serif';
    drawTextLines(ctx, summary || report.summary || '', 104, 672, 542, 44, 3);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    roundRect(ctx, 70, 792, 292, 170, 28);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    roundRect(ctx, 388, 792, 292, 170, 28);
    ctx.fill();

    ctx.fillStyle = '#F5C56F';
    ctx.font = '700 24px sans-serif';
    ctx.fillText(mainSection ? mainSection.title : '行动建议', 100, 842);
    ctx.fillText(secondSection ? secondSection.title : '今日提醒', 418, 842);

    ctx.fillStyle = 'rgba(248, 244, 255, 0.72)';
    ctx.font = '22px sans-serif';
    drawTextLines(ctx, mainSection ? mainSection.advice : '把这份报告当作行动提醒。', 100, 886, 232, 32, 2);
    drawTextLines(ctx, secondSection ? secondSection.advice : '不做确定预测，只做自我观察。', 418, 886, 232, 32, 2);

    ctx.fillStyle = 'rgba(248, 244, 255, 0.42)';
    ctx.font = '20px sans-serif';
    ctx.fillText('仅供娱乐和自我观察，不构成医学、心理、法律、财务或人生决策建议。', 70, 1024);
  },

  savePoster() {
    if (!this.data.posterReady) {
      wx.showToast({ title: '海报还在生成', icon: 'none' });
      this.drawPoster();
      return;
    }

    wx.createSelectorQuery()
      .select('#posterCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        const canvas = res && res[0] && res[0].node;
        if (!canvas) {
          wx.showToast({ title: '海报还没生成', icon: 'none' });
          return;
        }

        wx.canvasToTempFilePath({
          canvas,
          destWidth: DESIGN_WIDTH * 2,
          destHeight: DESIGN_HEIGHT * 2,
          fileType: 'png',
          quality: 1,
          success: (result) => {
            this.setData({ tempFilePath: result.tempFilePath });
            this.saveImage(result.tempFilePath);
          },
          fail: () => {
            wx.showToast({ title: '生成海报失败', icon: 'none' });
          }
        });
      });
  },

  saveImage(filePath) {
    wx.saveImageToPhotosAlbum({
      filePath,
      success() {
        wx.showToast({ title: '已保存到相册', icon: 'success' });
      },
      fail: (error) => {
        if (error.errMsg && error.errMsg.indexOf('auth deny') >= 0) {
          wx.showModal({
            title: '需要相册权限',
            content: '请在设置中允许保存到相册，然后再次点击保存。',
            confirmText: '去设置',
            success(res) {
              if (res.confirm) wx.openSetting();
            }
          });
          return;
        }
        wx.showToast({ title: '保存失败，可先复制文案', icon: 'none' });
      }
    });
  },

  redrawPoster() {
    this.setData({ posterReady: false }, () => {
      this.prepareCanvasSize();
      wx.showToast({ title: '正在重新生成', icon: 'none' });
    });
  },

  copyText() {
    const report = this.data.report || {};
    const text = `我的掌心人格是「${report.title}」：${(report.keywords || []).join(' / ')}。${report.summary}`;
    wx.setClipboardData({
      data: text,
      success() {
        wx.showToast({ title: '分享文案已复制', icon: 'success' });
      }
    });
  },

  backReport() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    const report = this.data.report || {};
    return {
      title: `我的掌心人格是「${report.title || '掌心观察者'}」`,
      path: '/pages/index/index'
    };
  }
});

const app = getApp();
const { analyzePalm } = require('../../utils/api');
const { saveReport } = require('../../utils/storage');

Page({
  data: {
    stage: 1,
    title: '正在读取掌心',
    subtitle: '请稍等，正在生成你的手相趣味报告。'
  },

  onLoad() {
    this.runAnalyze();
  },

  runAnalyze() {
    const pending = app.globalData.pendingPalmImage;
    if (!pending || !pending.imagePath) {
      wx.redirectTo({
        url: '/pages/upload/upload'
      });
      return;
    }

    this.advanceStage();
    wx.getFileSystemManager().readFile({
      filePath: pending.imagePath,
      encoding: 'base64',
      success: async (res) => {
        try {
          const report = await analyzePalm({
            image_base64: res.data,
            hand_side: pending.handSide
          });
          app.globalData.latestReport = report;
          app.globalData.reports = saveReport(report);
          wx.redirectTo({
            url: '/pages/report/report'
          });
        } catch (error) {
          this.useLocalFallback(error.message);
        }
      },
      fail: () => {
        this.useLocalFallback('图片读取失败');
      }
    });
  },

  advanceStage() {
    setTimeout(() => this.setData({ stage: 2 }), 600);
    setTimeout(() => this.setData({ stage: 3 }), 1200);
  },

  useLocalFallback(reason) {
    const report = {
      report_id: `local-${Date.now()}`,
      title: '稳定观察者',
      keywords: ['执行力', '边界感', '慢热'],
      summary: '这是一份本地备用报告。后端未连接时，小程序仍可展示完整交互闭环。',
      quality: {
        is_valid: true,
        quality_score: 72,
        suggestion: reason || '已使用本地备用报告'
      },
      features: {
        palm_shape: 'square',
        line_clarity: 'medium'
      },
      sections: [
        {
          title: '掌型气质',
          feature: '方掌倾向',
          interpretation: '传统手相中，方掌常被理解为务实、稳定、重行动。',
          advice: '你适合把目标拆成清单，用确定反馈推动自己。'
        },
        {
          title: '思考方式',
          feature: '智慧线偏直',
          interpretation: '这类特征通常会被解读为逻辑感较强，做判断时重视事实。',
          advice: '遇到复杂任务时，先列出判断标准，再做选择。'
        }
      ],
      created_at: new Date().toISOString()
    };
    app.globalData.latestReport = report;
    app.globalData.reports = saveReport(report);
    wx.redirectTo({
      url: '/pages/report/report'
    });
  }
});

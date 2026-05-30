const app = getApp();
const { analyzePalm } = require('../../utils/api');
const { saveReport } = require('../../utils/storage');

function buildDemoReport() {
  return {
    report_id: `demo-${Date.now()}`,
    title: '理性规划者',
    keywords: ['目标感', '秩序感', '耐心'],
    summary: '你倾向先看结构再行动，面对复杂事情时更适合拆解路径。',
    quality: {
      is_valid: true,
      hand_detected: true,
      quality_score: 88,
      issues: [],
      suggestion: '这是本地演示报告，可用于快速查看 UI 和海报效果。'
    },
    features: {
      hand_side_guess: 'unknown',
      palm_shape: 'rectangle',
      line_clarity: 'medium'
    },
    sections: [
      {
        title: '掌型气质',
        feature: '掌型识别为 rectangle',
        interpretation: '从传统手相视角看，这类掌型通常会被解读为行动方式较明确，重视现实反馈。',
        advice: '把目标写成可执行清单，会比单靠情绪驱动更稳定。'
      },
      {
        title: '思考方式',
        feature: '智慧线倾向 curved',
        interpretation: '智慧线偏弯时，传统解读中常关联联想力、变通力和创意表达。',
        advice: '适合保留发散空间，但在截止时间前用清单收束。'
      },
      {
        title: '情绪与关系',
        feature: '感情线倾向 curved',
        interpretation: '感情线偏弯通常会被理解为表达自然、共情力较明显。',
        advice: '共情别人之前，也给自己的感受留出明确位置。'
      },
      {
        title: '行动节奏',
        feature: '生命线深浅倾向 medium',
        interpretation: '生命线较浅或中等时，更适合通过规律作息和阶段目标保持状态。',
        advice: '不要把生活安排得太满，稳定复盘比短期冲刺更能积累优势。'
      },
      {
        title: '事业倾向',
        feature: '事业线倾向 absent',
        interpretation: '事业线较淡或不明显不代表不好，更像是路径需要通过尝试逐步聚焦。',
        advice: '适合先做小项目试错，从反馈里找到更适合自己的方向。'
      }
    ],
    poster: {
      title: '理性规划者',
      keywords: ['目标感', '秩序感', '耐心'],
      one_liner: '你倾向先看结构再行动，面对复杂事情时更适合拆解路径。'
    },
    created_at: new Date().toISOString()
  };
}

Page({
  goUpload() {
    wx.navigateTo({
      url: '/pages/upload/upload'
    });
  },

  async goDemoReport() {
    wx.showLoading({
      title: '生成演示报告'
    });
    try {
      const report = await analyzePalm({
        image_base64: 'palmvibe-demo-image',
        hand_side: 'unknown'
      });
      app.globalData.latestReport = report;
      app.globalData.reports = saveReport(report);
      wx.hideLoading();
      wx.navigateTo({
        url: '/pages/report/report'
      });
    } catch (error) {
      const report = buildDemoReport();
      app.globalData.latestReport = report;
      app.globalData.reports = saveReport(report);
      wx.hideLoading();
      wx.navigateTo({
        url: '/pages/report/report'
      });
    }
  },

  goHistory() {
    wx.navigateTo({
      url: '/pages/history/history'
    });
  },

  goSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  },

  goAbout() {
    wx.navigateTo({
      url: '/pages/about/about'
    });
  },

  onShareAppMessage() {
    return {
      title: '掌心人格：生成你的手相趣味报告',
      path: '/pages/index/index'
    };
  }
});

const app = getApp();

Page({
  data: {
    report: {}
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

  shareReport() {
    wx.navigateTo({
      url: '/pages/poster/poster'
    });
  },

  goHistory() {
    wx.navigateTo({
      url: '/pages/history/history'
    });
  },

  backHome() {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  },

  onShareAppMessage() {
    const report = this.data.report || {};
    return {
      title: `我的掌心人格是「${report.title || '掌心观察者'}」`,
      path: '/pages/index/index'
    };
  }
});

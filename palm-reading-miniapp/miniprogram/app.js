App({
  onLaunch() {
    try {
      this.globalData.reports = wx.getStorageSync('palm_reports') || [];
    } catch (error) {
      this.globalData.reports = [];
    }
  },

  globalData: {
    apiBaseUrl: 'http://127.0.0.1:8787',
    pendingPalmImage: null,
    latestReport: null,
    reports: []
  }
});

const app = getApp();
const { clearReports, getReports } = require('../../utils/storage');

Page({
  data: {
    reportCount: 0
  },

  onShow() {
    this.refreshCount();
  },

  refreshCount() {
    this.setData({
      reportCount: getReports().length
    });
  },

  clearHistory() {
    wx.showModal({
      title: '清空历史报告',
      content: '这会删除本机保存的所有手相报告摘要，无法恢复。',
      confirmText: '清空',
      confirmColor: '#b42318',
      success: (res) => {
        if (!res.confirm) return;
        clearReports();
        app.globalData.reports = [];
        this.refreshCount();
        wx.showToast({
          title: '已清空',
          icon: 'success'
        });
      }
    });
  }
});


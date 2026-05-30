const app = getApp();
const { deleteReport, getReports } = require('../../utils/storage');

Page({
  data: {
    reports: []
  },

  onShow() {
    app.globalData.reports = getReports();
    this.setData({
      reports: app.globalData.reports
    });
  },

  openReport(event) {
    const index = event.currentTarget.dataset.index;
    const report = this.data.reports[index];
    if (!report) return;

    app.globalData.latestReport = report;
    wx.navigateTo({
      url: '/pages/report/report'
    });
  },

  deleteItem(event) {
    const reportId = event.currentTarget.dataset.id;
    if (!reportId) return;

    wx.showModal({
      title: '删除这份报告',
      content: '删除后不会影响其他历史报告。',
      confirmText: '删除',
      confirmColor: '#f97316',
      success: (res) => {
        if (!res.confirm) return;
        const reports = deleteReport(reportId);
        app.globalData.reports = reports;
        this.setData({ reports });
        wx.showToast({
          title: '已删除',
          icon: 'success'
        });
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '掌心人格报告，看看你的掌心原型',
      path: '/pages/index/index'
    };
  }
});

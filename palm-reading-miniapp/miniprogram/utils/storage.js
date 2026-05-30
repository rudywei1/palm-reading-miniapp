const STORAGE_KEY = 'palm_reports';

function getReports() {
  try {
    return wx.getStorageSync(STORAGE_KEY) || [];
  } catch (error) {
    return [];
  }
}

function saveReport(report) {
  const reports = [report].concat(getReports()).slice(0, 20);
  wx.setStorageSync(STORAGE_KEY, reports);
  return reports;
}

function clearReports() {
  wx.removeStorageSync(STORAGE_KEY);
}

function deleteReport(reportId) {
  const reports = getReports().filter((report) => report.report_id !== reportId);
  wx.setStorageSync(STORAGE_KEY, reports);
  return reports;
}

module.exports = {
  getReports,
  saveReport,
  clearReports,
  deleteReport
};

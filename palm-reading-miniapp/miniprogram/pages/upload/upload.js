const app = getApp();

Page({
  data: {
    imagePath: '',
    handSide: 'unknown'
  },

  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (file && file.tempFilePath) {
          this.setData({
            imagePath: file.tempFilePath
          });
        }
      },
      fail: () => {
        wx.chooseImage({
          count: 1,
          sourceType: ['album', 'camera'],
          sizeType: ['compressed'],
          success: (res) => {
            this.setData({
              imagePath: res.tempFilePaths[0]
            });
          }
        });
      }
    });
  },

  selectSide(event) {
    this.setData({
      handSide: event.currentTarget.dataset.side
    });
  },

  startAnalyze() {
    if (!this.data.imagePath) {
      wx.showToast({
        title: '请先选择图片',
        icon: 'none'
      });
      return;
    }

    app.globalData.pendingPalmImage = {
      imagePath: this.data.imagePath,
      handSide: this.data.handSide
    };

    wx.navigateTo({
      url: '/pages/analyzing/analyzing'
    });
  }
});


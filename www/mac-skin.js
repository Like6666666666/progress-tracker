/* mac-skin.js —— 判断是否运行在 macOS 桌面壳里，并做少量渲染层适配 */
(function () {
  var ua = navigator.userAgent || '';
  var isElectron = /Electron/i.test(ua);
  var isMac = /Mac/i.test(navigator.platform || ua);
  if (isElectron && isMac) {
    document.documentElement.classList.add('mac-app');
  }
  /* 禁用 macOS 桌面壳里的双指缩放/橡皮筋回弹（页面本身已可滚动） */
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
})();

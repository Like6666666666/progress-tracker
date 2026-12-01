# 项目进度追踪台

覆盖软件、建筑、硬件、制造、咨询多领域的项目进度追踪工具。单页应用，数据保存在本机，离线可用。

## 首次启动有什么

安装包内**不含演示项目**。首次启动时，应用会用随包内置的 GitHub 仓库清单（14 个仓库，来自本人账号）生成初始项目：仓库名/描述作项目名、仓库地址作关联、创建与最近推送时间写入首条记录，排期从当天起算 90 天，进度与工序一律为 0，等你按实际填写。

「模板与数据 → GitHub 项目」页签可以看到这份内置清单，填入个人访问令牌后可调用 GitHub API 增量同步新仓库（令牌只存在本机 localStorage，不进代码）。

## 功能

- 五个领域模板：阶段划分、任务骨架、计划生产步骤、默认更新周期
- 实时追踪：进度、健康度（进度 / 交付 / 更新 / 成本）、偏差、Cost 预警逐一重算
- 更新周期：日 / 周 / 双周 / 月，超期未更新自动进预警
- 计划生产步骤：每道工序有计划区间、实际推进、责任人，可增删改，延期进预警
- 悬浮录入窗：右下角按钮或 Ctrl+K，随手记「开发方向 / 当前进展 / 备忘」，可关联项目与工序
- 开发流程画布：项目的思维导图式流程图，项目 → 阶段 → 工序三层自动生成，可拖动节点、加子节点、编辑完成度、滚轮缩放、双击空白建节点、一键排布、按计划步骤重建、导出 JSON
- 组合总览：红黄绿分布、计划与实际对照、风险队列
- 详情页可跳转对应 GitHub 仓库

## 目录结构

```
main.js                 Electron 主进程
www/index.html          应用本体（单文件自包含）
capacitor.config.json   Android 容器配置
build/icon.png          应用图标
.github/workflows/build.yml  GitHub Actions 打包流水线
```

## 本地运行

```bash
npm install
npm start
```

## 打包

流水线在 push 到 main 后自动执行，产物在 Actions 页面的 Artifacts 中：

- Windows：`ProgressTracker-1.2.0-win-setup.exe`（安装版）、`ProgressTracker-1.2.0-win-portable.exe`（免安装）
- macOS：`ProgressTracker-1.2.0-mac-universal.dmg`（Intel 与 Apple Silicon 通用）
- Android：`ProgressTracker-1.2.0-android.apk`（debug 签名，需允许「安装未知来源应用」）

本地手动打包：

```bash
npm run dist:win   # Windows
npm run dist:mac   # macOS
```

## macOS 体验补丁

`mac-kit.js` 提供原生菜单栏、⌘ 快捷键、窗口尺寸记忆与关于面板；`www/mac-skin.css`、`www/mac-skin.js` 只在 macOS 桌面壳内生效，Windows / Android 不受影响。

## 说明

- 安装包未做代码签名，Windows 会提示 SmartScreen、macOS 需在「隐私与安全性」中允许打开。
- APK 为 debug 签名，仅用于自用安装；上架应用商店需要正式签名。
- 数据存在本机 localStorage，卸载或清缓存前请先用「模板与数据 → 导出 JSON」备份。
- 「重置为演示数据」按钮仍保留，用于看界面效果；正常使用请用「重新载入 GitHub 项目」。

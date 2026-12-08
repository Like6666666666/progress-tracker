# 项目进度追踪台

覆盖软件研发、建筑工程、硬件电子、制造业、咨询交付五大领域的项目进度追踪工具。单页应用，数据保存在本机，离线可用；桌面端与 Android 端共用同一份应用代码。

当前版本：**v1.6.0**

## 下载

从 Release 页取最新安装包：<https://github.com/Like6666666666/progress-tracker/releases/latest>

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows | `ProgressTracker-<版本>-win-setup.exe` | NSIS 安装版，带开始菜单与卸载项 |
| Windows | `ProgressTracker-<版本>-win-portable.exe` | 免安装，双击即用 |
| macOS | `ProgressTracker-<版本>-mac-universal.dmg` | Intel 与 Apple Silicon 通用 |
| Android | `ProgressTracker-<版本>-android.apk` | debug 签名，需允许安装未知来源应用 |

版本号在文件名与页面内一致，应用启动后可在「模板与数据 → 应用更新」核对当前版本。

## 安装

### Windows

双击 `setup` 安装，或直接运行 `portable`。未做代码签名，首次运行会弹 SmartScreen「Windows 已保护你的电脑」：点「更多信息 → 仍要运行」。安装版与免安装版功能一致，只差是否写入系统目录。

### macOS

DMG 内把 `ProgressTracker.app` 拖进「应用程序」，**不要直接在挂载的 DMG 卷里双击运行**（卷是只读的，Gatekeeper 一拦会直接把 App 移进废纸篓）。

应用未做 Developer ID 签名与 Apple 公证，首次启动会被 Gatekeeper 拦截。macOS 26 上这类拦截走的是「已阻止恶意软件并移到废纸篓」分支，系统设置里**不会**出现「仍要打开」按钮，必须从文件属性上处理：

```sh
# 1. 如果已被移进废纸篓，先搬回来
sudo mv ~/.Trash/ProgressTracker.app /Applications/

# 2. 递归清除隔离标记
sudo xattr -dr com.apple.quarantine "/Applications/ProgressTracker.app"

# 3. 若提示「未签名」或「已损坏」，补一个 ad-hoc 签名
sudo codesign --force --deep --sign - "/Applications/ProgressTracker.app"

# 4. 打开
open "/Applications/ProgressTracker.app"
```

若第 2 步报 `Operation not permitted`，去「系统设置 → 隐私与安全性 → App 管理」把「终端」打开，再重跑。

验证是否处理干净：

```sh
xattr -l "/Applications/ProgressTracker.app" | grep quarantine     # 应无输出
codesign --verify --deep --strict "/Applications/ProgressTracker.app" && echo 签名完整
```

`spctl -a -vv` 显示 `rejected` 属正常现象：未公证的应用永远过不了 Gatekeeper 评估，只要没有隔离标记就不再被拦。不要为了绕过它去执行 `spctl --master-disable`，那是关掉整机的下载评估。

**每次发布新版本都会重新触发一次拦截**，因为 ad-hoc 签名按二进制内容计算，新构建等于新身份，旧的放行记录不继承。想彻底免掉这一步，只能走 Apple Developer ID 签名 + 公证。

### Android

安装 APK 时允许「安装未知来源应用」。debug 签名仅适合自用与内测，上架应用商店需要正式签名。

## 实时更新

应用内置了更新检查，下载源已写死，界面上没有任何需要填写的地址。

- 检查源：本仓库的最新 Release（`api.github.com/repos/Like6666666666/progress-tracker/releases/latest`），走公共接口，不需要令牌。
- 节奏：启动后 1.5 秒首检一次，之后每 15 分钟自动检查，切回窗口时补检一次。
- 入口：检测到更高版本时，顶栏出现「新版本 vX.Y.Z · 下载」按钮，按当前平台跳到对应安装包；没有新版本时按钮不出现。
- 手动：设置页「应用更新」面板提供「立即检查」与「打开下载页」，下方列出四平台直链模板。
- 降级：断网或接口不可用时静默跳过，只有手动检查失败才提示，不影响本地数据与操作。

下载链接使用固定模板 `https://github.com/Like6666666666/progress-tracker/releases/download/v<版本>/ProgressTracker-<版本>-<平台后缀>`，换仓库时改 `www/index.html` 里的 `UPDATE_SRC` 常量即可。

## 功能

- **五个领域模板**：阶段划分、任务骨架、计划生产步骤、默认更新周期
- **实时追踪**：进度、健康度（进度 / 交付 / 更新 / 成本）、偏差、Cost 预警逐项重算，时钟每秒刷新
- **更新周期**：日 / 周 / 双周 / 月，超期未更新自动进预警
- **计划生产步骤**：每道工序有计划区间、实际推进、责任人，可增删改，延期进预警；软件 7 道、建筑 / 硬件 / 制造 / 咨询各 8 道
- **悬浮录入窗**：右下角按钮或 `Ctrl+K`，随手记「开发方向 / 当前进展 / 备忘」，可关联项目与工序
- **开发流程画布**：思维导图式流程图，项目 → 阶段 → 工序三层自动生成；每个节点都标出所属阶段名；节点可自定义卡片样式（直角 / 圆角 / 胶囊 / 实心 / 极简竖条）与配色（8 色预设 + 自定义取色）；连线可选弧线 / 直线 / 直角折线 / 阶梯折线 / 虚线弧线 / 虚线直线，带箭头开关与四档粗细；支持拖动节点、悬停加子节点、编辑完成度与备注、滚轮缩放、双击空白建节点、一键排布、按计划步骤重建、导出 JSON
- **组合总览**：红黄绿分布、计划与实际对照散点、风险队列
- **GitHub 自动同步**：保存一次个人访问令牌后，按 15 / 30 / 60 / 180 分钟拉取账号下的仓库；新仓库自动建档，已追踪仓库只在推送时间变化时查最新提交与 Release，把变更写成「仓库动态」与更新记录，项目列表出现「GitHub 有更新」提示
- **GitHub 监测台**：独立页面看账号下全部仓库的健康状态——最近 30 天活跃度色条、最近提交、Issue / PR 待办、最新发版、最近一次 Actions 运行；可按「有更新 / 待办 / 停滞 / CI 失败 / 未关联 / 关注」筛选，按推送、待办、星标、名称排序，搜索仓库名、描述或语言；页面底部给出全部仓库近 30 天提交趋势
- **仓库管理**：一键把仓库关联到已有项目、或按仓库直接建档（排期 90 天、进度为 0），解除关联、加入关注、复制 clone 地址、跳转仓库 / Issues / PR / Actions / Releases；只读 GitHub 数据，不修改仓库内容
- **详情页**：阶段进度、工序清单、记录流、仓库动态（提交与发版）、GitHub 仓库直链
- **数据自持**：全部数据存本机 `localStorage`，支持导出 / 导入 JSON

## 首次启动

安装包内不含任何演示项目。首次启动时按内置的 GitHub 仓库清单（14 个仓库）生成初始项目：仓库名与描述作项目名、仓库地址作关联、创建与最近推送时间写入首条记录，排期从当天起算 90 天，进度与工序一律为 0，等待按实际填写。

「模板与数据 → GitHub 同步」或「GitHub 监测」页里粘贴一次个人访问令牌（需 `repo` 权限），点「保存令牌」即可。之后每次启动或到间隔时间会自动同步：新仓库自动建成项目，已追踪仓库拉取最新提交与 Release；也可在项目详情页对单个仓库点「拉取最新」。令牌只存在本机 `localStorage`，不进代码、不进导出的 JSON。

「GitHub 监测」页读取的数据比自动同步更全：仓库清单 1 次请求，每个仓库最多 4 次（近 30 天提交、open Issue/PR、最新 Release、最近一次 Actions）。接口配额不足时会提前收手，并在页头提示剩余配额。

## 目录结构

```
main.js                     Electron 主进程
mac-kit.js                  macOS 原生菜单 / 快捷键 / 窗口记忆
www/index.html              应用本体（单文件自包含，含内联 ECharts）
www/mac-skin.css|js         macOS 原生质感补丁（仅桌面壳内生效）
capacitor.config.json       Android 容器配置
build/icon.png              应用图标
.github/workflows/build.yml  GitHub Actions 三平台打包流水线
```

## 本地运行与打包

```bash
npm install
npm start          # Electron 本地运行
npm run dist:win   # Windows 打包
npm run dist:mac   # macOS 打包
```

推送 `main` 后流水线自动构建，三平台产物在 Actions 页面的 Artifacts 中；正式发布另建 Release 并上传资产。

## 数据与备份

数据存在本机 `localStorage`，换机、清缓存、卸载前请用「模板与数据 → 导出 JSON」备份。「清空全部项目」只清本地数据，可随时用「重新载入 GitHub 项目」重建。

## 相关仓库

- DSH（DeepSeek Harness）插件 `dsh-project-flow`：把项目拆成开发流程思维导图，工具名 `project_flow`，见 <https://github.com/Like6666666666/dsh-project-flow>

## 说明

- 安装包未做代码签名，macOS 与 Windows 首次运行需要手动放行，方法见上文。
- APK 为 debug 签名，仅供自用。
- 本项目不含内置的 AI 生成能力，需要模型参与时使用上面提到的 DSH 插件。

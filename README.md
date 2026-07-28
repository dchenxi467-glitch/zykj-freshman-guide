# 中原科技学院 · 新生入学指南（学生自制）

一个纯静态、离线可用、手机优先的新生指南网站。方案 A「暗黑半透明玻璃风」：深石墨底（#0F172A）+ 石墨玻璃卡（slate-900/60 + blur12）+ 1px 白 10% 微光边框 + hover 青色边缘发光 + Bento 便当盒网格 + Mesh 渐变背景，深/浅双主题。动效：苹果级贝塞尔与弹簧曲线、逐卡交错进场、桌面惯性滚动、移动端吸附滚动、背景微视差，全部 GPU 加速并尊重 prefers-reduced-motion。

## 文件结构

```
zykj-freshman-guide/
├── index.html              第一页：一分钟了解入学指南（倒计时 + 三段时间轴 + 探索与直达便当盒）
├── about.html              第二页：认识中原科技学院（简介 / 校区 / 数字亮点 / 校园生活 / FAQ）
├── landmarks.html          第三页：校园地标 + 校园导航（三维/二维/全景入口，#nav3d）
├── guide.html              第四页：新生导航（官方系统入口 + 必办清单打卡 + 重要电话）
└── assets/
    ├── css/style.css       全站样式（CSS 变量双主题 + Bento + 动效曲线，中文注释）
    ├── css/assistant.css   AI 学长助手样式（悬浮球 + 聊天面板）
    ├── js/main.js          全站交互（倒计时 / 数字滚动 / FAQ / 筛选 / 清单 / 主题 / 惯性滚动 / 视差 / 交错进场）
    └── js/assistant.js     AI 学长离线问答（62 条知识库 + 关键词匹配 + 会话记忆）
```

无任何外部依赖（无 CDN / 无外部字体 / 无框架 / 无 API），双击 HTML 或任意静态服务器即可运行。

## 本地预览

```bash
python -m http.server 8080 --directory zykj-freshman-guide
```

然后浏览器打开 http://localhost:8080

## AI 学长（离线问答助手）

- 右下角悬浮球打开；页面里任何带 `data-open-assistant` 属性的元素也能打开面板。
- **完全离线**：内置 62 条知识库（绩点/综测/学分/补考重修/保研等学习名词 + 宿舍/校园卡/军训等生活问答），不联网、无隐私风险；本校具体事实只取自站内已核实内容，其余均注明"以学校规定为准"。
- **改答案/加条目**：编辑 `assets/js/assistant.js` 顶部的 `const KB`，每条 `{q, keywords, answer, related}`；`related` 必须引用已存在条目的 `q` 原文。
- **想升级成真大模型**：需要一个后端中转（别把 API Key 放进前端代码！）。思路：租个函数计算/云函数转发到大模型 API（如 Anthropic Claude），把 `assistant.js` 里的本地匹配换成 fetch 你的中转接口，KB 内容可作为系统提示词注入。

## 校园导航（三维 / 二维 / 全景）

已核实的官方网页入口（landmarks.html#nav3d 区块已挂按钮）：

| 入口 | 地址 | 说明 |
|---|---|---|
| VR 校园全景 | https://dfeca3lcz.wasee.com/wt/dfeca3lcz?def_sid=3795076 | 官网「VR校园」按钮直链的蛙色 3DVR，约 90+ 场景，2025-12 更新 |
| 校园地图（二维+导航） | https://map.zykj.edu.cn/ | 「可视化位置服务平台」，免登录，校外段调用高德 |

待你补充：公众号内小程序的**确切名称与菜单路径**（网页端查不到，页面里已标【待核实】——你在微信里看一眼就能填上），以及二维码占位图。

## 上线前必改清单

1. **报到日期**：2026 级普通本专科报到日期官方尚未公布（截至 2026-07-26）。公布后修改 `assets/js/main.js` 顶部的 `REPORT_DATE` 常量，并同步更新 index.html 倒计时下方的说明文字。
2. **照片**：所有 `<div class="img-ph" data-label="替换：xxx">` 占位块，替换为真实照片（`<img>` 建议 4:3，加 `loading="lazy"`）。
3. **小程序信息**：landmarks.html #nav3d 区块的小程序名称、公众号菜单路径（【待核实】处）与二维码。
4. **待补充电话**：guide.html 电话表中标【待补充】的行；已填号码来自招生网入学须知，上线前人工再核对一遍。
5. **备案号**：页脚「豫ICP备XXXXXXXX号-X」占位。国内服务器需实际备案；GitHub Pages 等境外托管可删除该行。
6. **【待核实】标记**：全站搜索「待核实」，逐条与学校官方信息核对后去除标记。
7. **公众号二维码**：about.html 底部两个二维码占位图。

## 官方链接（构建时已逐一验证可访问）

| 名称 | 地址 |
|---|---|
| 学校官网 | https://www.zykj.edu.cn/ |
| 招生信息网（入学指南栏目） | https://zs.zykj.edu.cn/ |
| 教务处 | https://jwc.zykj.edu.cn/ |
| 教务系统登录 | https://jw.zykj.edu.cn/ （抓取时返回空白，疑为 JS 渲染登录页，请浏览器人工确认） |
| 图书馆 | https://tsg.zykj.edu.cn/ |
| 校园统一支付平台 | https://zf.zykj.edu.cn/xysf/ |
| VR 校园全景（蛙色） | https://dfeca3lcz.wasee.com/wt/dfeca3lcz?def_sid=3795076 |
| 校园地图 | https://map.zykj.edu.cn/ |

## 部署建议

- **GitHub Pages / Gitee Pages**：免费，推仓库开 Pages 即可（Gitee 在校内访问更快）。
- 建议把仓库开源，邀请下一届学弟学妹提 PR 更新内容（参考《上海交大生存手册》的换届维护模式）。

## 免责声明

本站为在校学生自制的非官方网站，所有信息仅供参考，请以中原科技学院官方通知为准。

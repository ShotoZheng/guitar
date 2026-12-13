# 吉他入门笔记站点 · 项目工作约定

> 给后续接手这个项目的 AI 或协作者的说明。先读这份，再看代码。

## 一句话概览

把《吉他.docx》笔记和公众号「老姚吉他 · 从零起步基础教学」的课程资料，做成一个**零依赖 Node 静态站点**，项目在 `/Users/tawson/IdeaProjects/guitar`。

## 技术形态

- 零依赖，`node build.mjs` 构建到 `dist/`，`--serve` 起 http://localhost:4321，`--watch` 监听重建
- 构建自带**站内链接与锚点自检**，坏链会非 0 退出
- 内容在 `src/content/`，页面组装 `src/pages.js`，block 渲染 `src/lib/render.js`，SVG 生成 `src/lib/diagram.js`，样式 `public/style.css`
- 站点是纯静态，可部署任意静态托管

## 课程编号约定（重要）

**第 N 节 ↔ 微信第 N 期，共 16 节（第 0 节 = 微信 00 先导集）。**

- 数据：`src/content/lessons.js` 的 `LESSONS`（课程正文）和 `EPISODES`（按期号存视频/音频/谱图/原文）+ `LESSON_EPISODES`（节→期，目前是严格 `N: ['NN']`）
- **不要按序号推算对应关系**，历史教训：曾因为忽略「00 先导集」导致前 7 节全部错位一期
- 微信文章里「滑音」等术语可能只在标题出现，正文没写，需要时按标准弹法补充，但要说明来源

## 图示：一律用构建时生成的 SVG

原则：**不再使用位图截图**（只有公众号谱图例外，见下）。所有图示由 `src/lib/diagram.js` 生成，颜色走 CSS 变量，亮暗主题自适应。

已有的生成器：

| 函数 | 用途 |
|---|---|
| `chordDiagram` / `chordDiagramParts` | 和弦指法图（后者返回片段，供嵌入） |
| `fretboardDiagram` | 音阶指板图 |
| `notationSample` | 简谱时值（支持附点、算式符号、并写） |
| `timeSignature` | 拍号 |
| `accidentalSample` / `accidentalExample` | 还原号、升降号谱例 |
| `tieSample` / `restSample` / `repeatSample` | 延音线、休止符、反复号 |
| `intervalSample` | 音程括线 |
| `arpeggioSample` | 琶音（和弦图 + 六线谱 + 简谱） |
| `tabSample` | 通用六线谱（和弦图 + 谱 + 简谱 + 歌词） |
| `voltaSample` / `voltaPairSample` | 房子（反复跳跃记号） |
| `graceNoteSample` | 装饰音 |
| `slideSample` / `slideNotationSample` | 滑音（指板 / 简谱写法） |

新增图示的流程：
1. 在 `diagram.js` 写 `xxxSample(spec)`，返回完整 `<svg>`
2. 在 `render.js` 加 `case 'xxx'`
3. 在 `lessons.js` 的 block 里用 `{ t: 'xxx', ... }`
4. 需要专属字号/颜色时加 CSS 类（`font: ... var(--font)` + `fill: var(--diagram-ink)`）
5. 截图验证亮暗两套主题

**iconfont 素材**（休止符、还原号、琶音、装饰音）：把 path 和实测包围盒存成常量，用 `transform="translate(x y) scale(s)"` 等比缩放定位。包围盒用 Chrome `getBBox()` 量。

## 公众号资料迁移

- 合集接口：`mp.weixin.qq.com/mp/appmsgalbum?action=getalbum&album_id=1408100853403418624&__biz=MzUyNjMyMzgzMg==&f=json`
  - **翻页必须重复传 `album_id`**，否则返回空
  - 首屏请求**不要带** `count/begin_msgid`，否则也返回空
- 正文抓取用桌面 UA + https，移动 UA 会被拦
- 谱图：`mmbiz.qpic.cn` 的 `data-w=1280/1080` 大图，存到 `public/images/songs/epNN-J.jpg`
- 视频：腾讯视频官方页 `v.qq.com/x/page/<vid>.html`
- 音频是微信 mpvoice，脱离微信无法播放 → 只保留「在微信原文中收听」的跳转，不托管

## 交互页（节拍器 / 鼓机）

- 都是纯前端 JS，放在 `public/*.js`，由 `pages.js` 里 `scripts: ['xxx.js']` 挂载
- 音频统一用 **Web Audio + 预调度（lookahead）**：`setInterval` 每 25ms 轮询，提前 100ms 排程，避免抖动
- 节拍器 `public/metronome.js`：特点是 `PATTERNS` 用「每拍 4 个十六分位置」的 4 位字符串描述节奏型（如 `1011` = 前八后十六），调度时逐位置判定是否打点；人声用 `speechSynthesis` 念中文数字
- 节奏型谱例 `rhythmSample()`：把同样的 4 位字符串按「音符占几个位置」推出减时线数（4→无、2→一条、1→两条），横线只在本拍内相连
- 调音器 `public/tuner.js`：麦克风 → `AnalyserNode.getFloatTimeDomainData` → **NSDF**（归一化平方差）找基频周期 → 抛物线插值细化 → 音名 + 音分。**不要用朴素自相关**，谐波会让它跳错八度（本项目实测过：A2 会被测成 22Hz）
- 鼓机 `public/drummachine.js`：16 步 × 3 轨，`PATTERNS` 里用 16 位字符串定义节奏型；音色全是合成（正弦下扫=底鼓、噪声+三角=军鼓、高通噪声=踩镲）
- 新增音色就在 `VOICES` 加一项 + 写对应的合成函数 + 加进 `PLAY`
- 验证方法：headless 里真实 AudioContext 在虚拟时间下几乎不推进，测调度逻辑要给 `window.AudioContext` 打桩成可推进的假时钟；测音高算法直接合成正弦波喂给算法最准
- 麦克风页面需要 **HTTPS 或 localhost**，`file://` 下 `getUserMedia` 不可用

## 样式约定

- 所有颜色用 CSS 变量（`--ink`、`--diagram-ink`、`--accent` 等），不要写死色值
- 暗色下 `.figure img` 会自动反相；白底谱图要加 `figure-keep` 免受影响
- 图示统一 `class="notation-svg"`，`width:100%; max-width:...; margin:0 auto`

## 验证习惯

1. `node build.mjs` 必须通过（自带链接自检）
2. 用 headless Chrome 截图核对，**暗色和亮色各截一次**
3. 大 JPEG 在 headless 截图里可能画不出来，用 `--run-all-compositor-stages-before-draw` 参数，或用 JS 检查 `naturalWidth` 确认加载
4. 改数据结构后跑一次全站核对脚本（节数、期数、每页区块数）

## 用户偏好

- 中文交流，回复简短，不要每步都汇报
- 交付前自己先验证（截图/构建），一次说清楚改了什么
- 用户会拿 iconfont 素材路径来指定样式，直接用，不要自己画
- 图示细节要求高：位置、粗细、大小都可能会微调多轮，按反馈改就行
- 不要自作主张加内容小节或扩写原文；缺内容要问

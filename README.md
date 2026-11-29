# 🇮🇹 Nuovo Espresso Plus 1 · 原书电子版

把用户上传的 PDF 教材《Nuovo Espresso Plus 1》（ALMA Edizioni，A1）按**原书页面布局**搬到网页上。

**在线地址：** https://realrentao.github.io/nuovo-espresso-plus/

---

## 设计原则

- **保留模板框架**：沿用 GitHub `realrentao/nuovo-espresso` 的配色、导航、hero、页脚等视觉组件（`assets/css/ne-styles.css`）。
- **清空旧内容**：移除模板自带的虚构课程页面，主体改为原书扫描页。
- **原书原布局**：PDF 全部 243 页以 WebP 图像呈现，页面版式、插图、排版与纸质书一致。

## 网站结构

```
nuovo-espresso-plus/
├── index.html                  ← 总导航页（多分册入口，后续分册已预留）
├── volume-1/
│   ├── index.html              ← 原书页面浏览器（目录 / 翻页 / 缩放 / 发音）
│   └── pages/
│       ├── p001.webp … p243.webp   ← 原书 243 页扫描图（2x 渲染）
│       └── index.json          ← 页序与文件映射
├── assets/
│   ├── css/ne-styles.css       ← 模板样式
│   └── js/ne-audio-player.js   ← 编号 mp3 音频接口（零 TTS）
├── pdf_content.json            ← 从 PDF 整理的 10 单元意中对照数据
└── audio/vol1/
    ├── manifest.json           ← 预留音频位清单
    └── README.md               ← 命名与上传说明
```

## 浏览功能

- 目录卡片直达 10 个单元、4 个 Facciamo il punto、语法总表、不规则动词表
- 上一页 / 下一页 / 页码跳转 / 键盘 ← → 翻页
- 点击页面图缩放，手机端自适应
- 发音练习区：从 PDF 整理的意语词条，点击走预录 mp3

## 音频接口（保留原有硬约束）

**不使用浏览器语音合成**（无 `SpeechSynthesis` / `SpeechSynthesisUtterance`）。
页面元素用 `data-audio="u01-vocab-001"` 绑定，点击加载：

```
audio/vol1/u{单元两位}/{类型}-{编号三位}.mp3
```

文件存在即播放，不存在显示「🔇 音频待上传」。按 `audio/vol1/manifest.json` 的 `file` 路径上传录音即可生效，无需改代码。

## 本地预览

```bash
cd nuovo-espresso-plus
python -m http.server 8000
# 打开 http://localhost:8000/
```

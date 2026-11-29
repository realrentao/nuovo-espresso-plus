# 🇮🇹 Nuovo Espresso Plus · 意大利语学习网站

面向中国意大利语学习者的互动学习站，基于 ALMA Edizioni《Nuovo Espresso Plus 1》（A1）教材结构整理。

**在线地址：** https://realrentao.github.io/nuovo-espresso-plus/

---

## 📁 网站结构

```
nuovo-espresso-plus/
├── index.html                  ← 总导航页（多分册入口，后续分册结构已预留）
├── volume-1/                   ← 第一册 A1
│   ├── index.html              ← 第一册主页（10 单元 + 补充资源）
│   ├── unita-1.html … unita-10.html   ← 10 个单元页
│   ├── facciamo-punto.html     ← 4 个复习单元
│   ├── grammatica.html         ← 语法总表（18 主题）
│   └── eserciziario.html       ← 练习册（50 题）
├── assets/
│   ├── css/style.css           ← 统一样式（响应式）
│   └── js/
│       ├── audio.js            ← 统一音频接口（核心）
│       └── main.js             ← 通用交互
└── audio/vol1/                 ← 录音音频目录
    ├── manifest.json           ← 450 个预留音频位清单
    ├── README.md               ← 命名与上传说明
    └── u00/ … u10/             ← 按单元分类的目录
```

## 🎧 音频系统（重要）

**本站不使用浏览器自带语音合成**（代码中无 `SpeechSynthesis` / `SpeechSynthesisUtterance`）。
所有意大利语词汇与句子的点击发音均通过**预录音频文件**实现。

### 命名规则

```
audio/vol1/u{单元号两位}/{类型}-{编号三位}.mp3
```

例如：
- `audio/vol1/u01/vocab-001.mp3` → 第 1 单元第 1 个词汇
- `audio/vol1/u03/dialog-012.mp3` → 第 3 单元第 12 句对话
- `audio/vol1/u00/gram-001.mp3` → 语法总表第 1 条例句

类型：`vocab`（词汇）、`num`（数字）、`alfabeto`（字母）、`dialog`（对话）、`gram`（语法例句）、`phrase`（其他）。

### 上传即生效

页面元素用 `data-audio="u01-vocab-001"` 绑定音频 ID。点击时加载对应 mp3：

- 文件存在 → 自动播放，词条高亮
- 文件不存在 → 显示「🔇 音频待上传」，不报错

**只需按 `audio/vol1/manifest.json` 中的 `file` 路径上传录音，无需修改任何页面代码。**
manifest 中每个条目含 `text`（意语原文）、`file`（目标路径）、`unit`、`type`、`num`、`pages`。

## 📖 内容特色

- **意中对照**：对话、词汇、语法例句均提供原文与中文释义
- **单元结构**：严格按教材 10 单元组织，每单元含交际目标、词汇、对话、语法、练习、文化角
- **复习与自测**：4 个复习单元 + 语法总表 + 50 道练习题
- **移动适配**：手机与桌面端均可舒适阅读

## 🚀 本地预览

```bash
cd nuovo-espresso-plus
python -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

> 直接双击打开 HTML 也可以，但部分浏览器对 `file://` 下的音频加载有限制，建议用本地服务器。

## 📌 后续分册

总导航页已为 A2–C2 五个分册预留卡片结构，后续可在本仓库根目录新建 `volume-2/` … `volume-6/`
并在 `index.html` 中启用对应链接即可。

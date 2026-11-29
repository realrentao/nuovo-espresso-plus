# 🎧 音频文件命名与上传说明

本目录存放 Nuovo Espresso Plus 1 的**预录发音音频**。网站**不使用**任何浏览器语音合成
（无 `SpeechSynthesis` / `SpeechSynthesisUtterance`），所有发音均来自这里的 mp3 文件。

## 目录结构

```
audio/vol1/
├── u00/                 ← 语法总表通用例句（gram）
├── u01/                 ← 第 1 单元
│   ├── vocab-001.mp3
│   ├── vocab-002.mp3
│   ├── dialog-001.mp3
│   └── ...
├── u02/ ... u10/
└── manifest.json        ← 全部音频位清单（含 ID、文本、目标路径）
```

## 命名规则

```
audio/vol1/u{单元号两位}/{类型}-{编号三位}.mp3
```

| 类型 | 含义 | 示例 |
|------|------|------|
| `vocab` | 核心词汇 | `u01/vocab-001.mp3` |
| `num` | 数字 | `u01/num-001.mp3` |
| `alfabeto` | 字母表 | `u01/alfabeto-001.mp3` |
| `dialog` | 对话句子 | `u03/dialog-001.mp3` |
| `gram` | 语法例句 | `u01/gram-001.mp3` |
| `phrase` | 其他短语 | `u01/phrase-001.mp3` |

## 自动生效机制

页面元素通过 `data-audio="u01-vocab-001"` 绑定音频 ID。点击时，播放器会加载
`audio/vol1/u01/vocab-001.mp3`：

- ✅ **文件存在** → 自动播放，词条高亮
- 🔇 **文件不存在** → 显示「音频待上传」提示，不报错、不影响页面

因此您只需按 `manifest.json` 中的 `file` 路径逐个上传录音，**无需修改任何页面代码**。
上传后刷新页面即可生效。

## manifest.json 示例

```json
{
  "u01-vocab-001": {
    "text": "ciao",
    "file": "audio/vol1/u01/vocab-001.mp3",
    "unit": 1,
    "type": "vocab",
    "type_zh": "词汇",
    "num": 1,
    "pages": ["unita-1.html"]
  }
}
```

共 **2287** 个预留音频位。

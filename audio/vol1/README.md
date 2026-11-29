# 🎧 音频文件命名与上传说明

本站不使用任何浏览器语音合成（无 `SpeechSynthesis` / `SpeechSynthesisUtterance`），
所有意大利语发音均来自 `audio/vol1/` 下的预录 mp3。

## 命名规则

```
audio/vol1/u{单元号两位}/{类型}-{编号三位}.mp3
```

| 类型 | 含义 |
|------|------|
| `vocab` | 核心词汇 |
| `phrase` | 短语 / 交际句 |
| `gram` | 语法例句 |
| `num` / `alfabeto` / `dialog` | 数字 / 字母 / 对话 |

页面元素通过 `data-audio="u01-vocab-001"` 绑定。点击时加载对应 mp3；
文件不存在则显示「音频待上传」，不报错。

完整清单见 `manifest.json`（含 ID、原文、目标路径、所在页面）。
共 **157** 个预留音频位。

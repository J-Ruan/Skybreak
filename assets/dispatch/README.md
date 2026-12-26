# 战术播报与中文击杀

[台本](script.json) 包括全部 66 条普通话录音，字段依次为台词、模型音色编号、语速。`pcm/` 中的 36 条战术指令、6 条剧情短句与 7 条中文击杀播报为单声道、24 kHz、小端有符号 16 位 PCM。另 17 条大厅语音在 [comms](../comms/)。语音与字幕从同一台本装配，战术语音首次播放时单条解码。旧版 `radio.mu`、`radio.json` 和 `tools/bake_radio.py` 只供历史版使用，不进入当前游戏。

## 离线重制

本次用 [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) 1.13.3、Kokoro v1.1-zh 及 NumPy、SciPy 制作。预置音色，无真人声线克隆。仅分发成品台词。[模型许可](../comms/KOKORO-LICENSE.txt) 为 Apache 2.0。[模型归档](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2) SHA-256 为 `b78e1ac42b852e839cceaafbe88f66806bf5860992d1d7b9a3f2ad1198427aed`。

普通构建无需重制，也无需语音引擎。若需重制，在仓库根目录运行 `python tools/master_voice.py --model /path/to/kokoro-multi-lang-v1_1`。这会重新合成并覆盖 66 条成品。模型推理可能存在变化，需复听。也可用 `--takes` 读取已审听的 24 kHz 单声道 WAV，每个文件以台本键命名。脚本处理去齿音、过长空白、动态、响度与首尾淡化，不会补录缺词。

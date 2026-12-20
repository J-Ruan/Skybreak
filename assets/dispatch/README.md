# 战术播报

36 条原创短句，两种普通话音色。复用[大厅对白的离线模型和许可](../comms/README.md)，Kokoro v1.1-zh 模型包 SHA-256 为 b78e1ac42b852e839cceaafbe88f66806bf5860992d1d7b9a3f2ad1198427aed。以 sherpa-onnx 2.0.4 合成，未使用玩家录音或其他游戏语音。可选重制命令为 `python tools/bake_radio.py /path/to/kokoro-multi-lang-v1_1`，使用 NumPy、SciPy 与 sherpa-onnx。

radio.mu 按 16000 Hz 单声道保存带符号 8 位对数幅度。解码时取符号乘 (256 的 abs(v)/127 次方减一) 再除以 255。radio.json 各项依次为字幕、起始字节、字节数、模型音色序号。构建直接内联字节串和索引，游戏首次播放对应短句时解码，保留至上下文结束。普通构建和离线运行均无需这些可选工具。

# 大厅对白

本轮所有 17 句保留原中文文案。使用 [Kokoro v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) 的 9 个普通话合成音色，由 sherpa-onnx 2.0.4 离线合成，未使用真人声线克隆或其他游戏录音。模型采用 [Apache 2.0](KOKORO-LICENSE.txt)。这里只分发本作台词的生成音频。游戏运行和普通构建均不需要语音模型、网络或设备 TTS。

- 新的 .s16 文件为 24,000 Hz、单通道、有符号小端 16 位 PCM。0 至 7 为选人，8 为机库通知，9 至 16 为解锁语音。使用原音高和统一响度目标，保留峰值余量。旧语音和生成脚本保存在 skybreak-beta-2 标签中。
- 可选重制需要 Python、sherpa-onnx、NumPy 和 SciPy。将 [模型包](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2) 解压到仓库外，在仓库根目录运行 `python tools/bake_dialogue.py /path/to/kokoro-multi-lang-v1_1`。模型包 SHA-256 为 b78e1ac42b852e839cceaafbe88f66806bf5860992d1d7b9a3f2ad1198427aed。

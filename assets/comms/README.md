# 基地对白

本次使用 Kokoro v1.1-zh 的预设普通话音色重录。0 至 7 为选人，8 为保留的地勤台词，9 至 16 为解锁台词。地勤台词不在大厅定时循环。每名干员的两条录音使用相同的音色。采用 24 kHz、单声道、小端有符号 16 位 PCM。

详见[统一台本](../dispatch/script.json)、[模型与重制说明](../dispatch/README.md)、[许可](KOKORO-LICENSE.txt)。当前版本使用 [master_voice.py](../../tools/master_voice.py)。旧版 `tools/bake_dialogue.py` 会覆盖本目录成品，仅供复现历史版本使用。

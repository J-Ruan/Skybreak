"""Bake the reviewed Mandarin script at 24 kHz. Optional, never run during build."""
import argparse
import json
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt, sosfiltfilt

ROOT = Path(__file__).resolve().parents[1]
RATE = 24000


def engine(folder):
    import sherpa_onnx as onnx
    def path(name):
        return str(folder / name)
    model = onnx.OfflineTtsKokoroModelConfig(
        model=path("model.onnx"), tokens=path("tokens.txt"), lang="zh",
        voices=path("voices.bin"), data_dir=path("espeak-ng-data"),
        lexicon=path("lexicon-zh.txt"))
    return onnx.OfflineTts(onnx.OfflineTtsConfig(
        model=onnx.OfflineTtsModelConfig(kokoro=model, num_threads=3)))


def rms(x, window):
    return np.sqrt(np.maximum(1e-10, uniform_filter1d(x*x, window)))


def master(samples, tactical):
    x = np.asarray(samples, dtype=np.float64)
    if x.ndim != 1 or not np.isfinite(x).all() or np.max(abs(x)) < .003:
        raise ValueError("Missing or invalid voice")
    x = sosfilt(butter(2, 74, fs=RATE, btype="highpass", output="sos"), x)
    x /= max(abs(x))
    # Preserve soft consonants while trimming leading/trailing model padding.
    points = np.flatnonzero(abs(x) > .003)
    x = x[max(0, points[0]-720):points[-1]+1440]
    # Only shorten true pauses in tactical commands. Keep natural operator timing.
    if tactical:
        silent = rms(x, 360) < .006
        edges = np.flatnonzero(np.diff(np.r_[False, silent, False].astype(int)))
        for start, end in reversed(edges.reshape(-1, 2)):
            if end-start > 5400:
                left, right = x[:start+1800], x[end-1800:]
                fade = np.linspace(0, 1, 240)
                x = np.r_[left[:-240], left[-240:]*(1-fade)+right[:240]*fade, right[240:]]
    # Split only for de-essing. Preserve clarity in voiced passages.
    high = sosfiltfilt(butter(2, 4700, fs=RATE, btype="highpass", output="sos"), x)
    excess = rms(high, 336) / rms(x, 336)
    reduction = gaussian_filter1d(np.clip((excess-.29)*.73, 0, .44), 80)
    x -= reduction*high
    # Light compression and active-speech leveling. Never boost a silent gap.
    env = rms(x, 1200)
    x *= np.maximum(1, env/.14)**(-.42)
    active = x[env > .022]
    target = .134 if tactical else .119
    x *= min(target/np.sqrt(np.mean(active**2)), .83/max(abs(x)))
    x[:144] *= np.linspace(0, 1, 144)
    x[-384:] *= np.linspace(1, 0, 384)
    if not np.isfinite(x).all() or not .25 < len(x)/RATE < 6:
        raise ValueError("Check speech duration and levels")
    return np.rint(32767*x).astype("<i2")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--model", type=Path)
    group.add_argument("--takes", type=Path, help="Reviewed float WAVs, one per script key")
    args = parser.parse_args()
    source = engine(args.model) if args.model else None
    assets = ROOT / "assets"
    script = json.loads((assets/"dispatch/script.json").read_text())
    rendered = {}
    for key, (line, speaker, speed) in script.items():
        if source:
            clip = source.generate(line, sid=speaker, speed=speed)
            sr, samples = clip.sample_rate, np.asarray(clip.samples, dtype=np.float32)
        else:
            sr, samples = wavfile.read(args.takes/(key+".wav"))
        if sr != RATE:
            raise ValueError(key+" requires 24 kHz")
        pcm = master(samples, not key.startswith("call"))
        print(key, len(pcm), round(len(pcm)/RATE, 2), round(max(abs(pcm))/32768, 2), line)
        rendered[key] = pcm.tobytes()
    for key, data in rendered.items():
        if key.startswith("call"):
            out = assets/"comms"/(key[4:]+".s16")
        else:
            out = assets/"dispatch/pcm"/(key+".s16")
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(data)


if __name__ == "__main__":
    main()

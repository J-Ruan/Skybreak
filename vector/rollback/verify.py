"""Check the published build, paired states and decoded video against take records."""
from pathlib import Path
import gzip, hashlib, json, subprocess, zipfile

base = Path(__file__).resolve().parent
package = base.parent
for line in (base / "SHA256SUMS").read_text().splitlines():
    sha, name = line.split()
    assert hashlib.sha256((package / name).read_bytes()).hexdigest() == sha, name
html = (package / "Skybreak.html").read_bytes()
with zipfile.ZipFile(package / "Skybreak.zip") as archive:
    assert archive.namelist() == ["Skybreak.html"]
    assert archive.read("Skybreak.html") == html

def states(build, gun):
    path = base / "states" / f"{build}-{gun:02}.json.gz"
    return json.loads(gzip.decompress(path.read_bytes()))

for gun in range(15):
    assert states("candidate", gun) == states("d641b72", gun), gun
print("PASS build, archive and 15 state pairs")
film = base / "range"
meta = json.loads((film / "takes.json").read_text())
assert meta["sha256"] == hashlib.sha256(html).hexdigest()
assert meta["fps"] == 20 and len(meta["takes"]) == 15
count, seen = 0, set()
for take in meta["takes"]:
    frames = take["frames"]
    gun = frames[0][0]
    assert gun not in seen and all(frame[0] == gun for frame in frames)
    seen.add(gun)
    assert take["first"] == count and frames[0][2] == 0
    # The first tick starts automatic dry reload at .001. The other four
    # ticks advance it before the first 20 Hz frame is captured.
    step = frames[1][1] - frames[0][1]
    assert step > 0 and abs(frames[0][1] - (.001 + .8 * step)) < 1e-9
    for n, (_, phase, ammo, chamber) in enumerate(frames):
        expected = .001 + (n + .8) * step
        assert abs(phase - (expected if expected < 1 else 0)) < 1e-9
        assert ammo == (0 if expected < .62 else frames[-1][2])
        assert chamber == (.62 <= expected < .87)
    assert frames[-1][1] == 0 and frames[-1][2] > 0 and not frames[-1][3]
    assert any(phase > .62 and chamber for _, phase, _, chamber in frames)
    for pose in ("ready", "reload"):
        assert (film / f"{gun:02}-{pose}.jpg").stat().st_size > 5000
    count += len(frames)
assert seen == set(range(15))
video = film / "reload.mp4"
info = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
    "-show_entries", "stream=width,height,avg_frame_rate,nb_read_frames", "-of", "json", video
]))["streams"][0]
assert (info["width"], info["height"], info["avg_frame_rate"]) == (640, 360, "20/1")
assert count == int(info["nb_read_frames"])
subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", video, "-f", "null", "-"], check=True)
print("PASS 15 reloads,", count, "decoded frames,", count / meta["fps"], "seconds")
print(hashlib.sha256(video.read_bytes()).hexdigest(), "reload.mp4")

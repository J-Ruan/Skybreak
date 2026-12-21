"""Continuous, silent compositor capture for two existing fixed-clock regressions.
Keep every action and result assertion in short7 and relay7. No game-file writes.
Run separately from the cost gates."""
import base64
from contextlib import contextmanager
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
import sys

import rig8

folder, group = Path(sys.argv[1]),sys.argv[2]
assert group in ("gate","short","encode")
if group!="encode":
    folder.mkdir(parents=True)
source = rig8.root / "Skybreak.html"
data = dict(html=hashlib.sha256(source.read_bytes()).hexdigest(), mode=group, frames=[])
old_rig = rig8.rig


@contextmanager
def recording(*args, **kwargs):
    with old_rig(*args, **kwargs) as (page, evaluate, snap):
        cdp = page.context.new_cdp_session(page)
        frame_times = data["frames"]
        def record(ev):
            cdp.send("Page.screencastFrameAck", {"sessionId":ev["sessionId"]})
            (folder/f"{len(frame_times):05d}.jpg").write_bytes(base64.b64decode(ev["data"]))
            frame_times.append(ev["metadata"]["timestamp"])
        cdp.on("Page.screencastFrame",record)
        evaluate("""()=>{
          window.inputTape=[];
          for(const kind of ['pointerdown','pointerup','pointercancel','click','keydown','keyup']){
            addEventListener(kind,e=>{
              const b=e.target.closest?.('button');
              inputTape.push([Date.now(),kind,e.pointerId,e.key||b?.dataset.key||b?.dataset.do||b?.id||e.target.id,e.clientX,e.clientY,state,panel,s.mode])
            },true)
          }
        }""")
        cdp.send("Page.startScreencast",dict(format="jpeg", quality=90,everyNthFrame=1))
        page.wait_for_timeout(200)
        def observed(expr,*a):
            result=evaluate(expr,*a)
            if group=="gate" and (expr.startswith("step4(") or expr=="room6()" or expr=="read6()"):
                # The fixture advances simulation without a draw. Show this state
                # while holding the same simulation tick until the next input.
                evaluate("render(.016)")
                page.wait_for_timeout(180)
            return result
        try:
            yield page, observed, snap
        finally:
            page.wait_for_timeout(350)
            cdp.send("Page.stopScreencast")
            data["events"]=evaluate("inputTape")
            (folder/"clock.json").write_text(json.dumps(data,ensure_ascii=False))
    encode(folder, data, folder/"actions.mp4")


def encode(folder, data, target):
    # CDP may deliver a compositor frame a few milliseconds out of order.
    # Preserve delivery timestamps in the JSON. Use capture time for playback.
    frame_times=data["frames"]
    assert len(frame_times)>5 and data["events"]
    ordered=sorted(enumerate(frame_times),key=lambda pair:pair[1])
    with (folder/"chronology.txt").open("x") as f:
        for (i,x),(_,y) in zip(ordered,ordered[1:]):
            print(f"file '{i:05d}.jpg'\noption framerate 1000\nduration {max(.001,y-x):.6f}",file=f)
        print(f"file '{ordered[-1][0]:05d}.jpg'\noption framerate 1000\nduration 0.067",file=f)
        print(f"file '{ordered[-1][0]:05d}.jpg'\noption framerate 1000",file=f)
    subprocess.run(["ffmpeg","-loglevel","error","-nostdin","-f","concat","-safe","0",
                    "-i","chronology.txt","-vf","fps=15,format=yuv420p","-c:v","libx264","-threads","2",
                    "-crf","18","-movflags","+faststart",str(target.resolve())],check=True,cwd=folder)
    print(data["mode"],len(frame_times),len(data["events"]),ordered[-1][1]-ordered[0][1])


if group=="encode":
    encode(folder,json.loads((folder/"clock.json").read_text()),Path(sys.argv[3]))
    sys.exit(0)


rig8.rig=recording
if group=="gate":
    sys.argv=["tests/relay7.py","edges6",str(folder/"checks")]
else:
    sys.argv=["tests/short7.py",str(folder/"checks")]
runpy.run_path(sys.argv[0],run_name="__main__")

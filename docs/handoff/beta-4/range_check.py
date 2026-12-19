"""Reproduce B3-22 by keyboard. Run at the repository root in a disposable checkout.
Read the visible report in addition to the underlying practice data.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path.cwd() / "tests"))
from rig8 import rig, root

# label, target, cover, actual contact, HP loss, points absorbed
CASES = [
    ("木板防具", 3, 1, 1, 0, 2),
    ("钢板防具", 3, 2, 0, 0, 0),
    ("无遮挡防具", 3, 0, 1, 1, 3),
    ("木板人体", 0, 1, 1, 2, 0),
    ("无遮挡人体", 0, 0, 1, 4, 0),
]


def run(path, expect):
    result = {"html": hashlib.sha256((root / "Skybreak.html").read_bytes()).hexdigest(), "cases": []}
    failures = []
    with rig((1280, 720), auto=False) as (page, js, _):
        page.add_init_script("""window.seedLead=41;
            Math.random=()=>((seedLead=Math.imul(1664525,seedLead)+1013904223>>>0)/4294967296)""")
        page.reload()
        page.keyboard.press("Enter")
        page.wait_for_selector("#introGate", state="detached")
        js("""async()=>{
          pref.mute=true;pref.quality='low';pref.shake=pref.assist=false;
          await manifest.refresh();await prepare();resize();
          front.hidden=true;overlay.hidden=false;state='play';
          resetGame('range',{practice:true,seed:41,id:7,cfg:{}});
        }""")
        ledger = js("[manifest.data.book.serial,manifest.data.coins]")
        for label, kind, cover, contact, loss, soak in CASES:
            js("""([type,cover])=>{
              Object.assign(s.lab,{id:7,cfg:{},type,helmet:3,vest:5,plate:1,distance:25,cover,noAssist:true});
              s.time=0;resetLab();advance8(70);input.aim=true;advance8(65);window.seedLead=63
            }""", [kind, cover])
            page.keyboard.down("j")
            js("advance8(1)")
            page.keyboard.up("j")
            js("advance8(36)")
            row = js("""()=>{
              const r=labRecord(), c=s.confirmation;
              return {shots:r.shots,hits:r.hits,rate:r.rate,pellets:r.pellets,marks:r.marks,
                groups:r.groups,loss:s.lab.total,soak:s.lab.last?.absorbed||0,plate:!!c?.plate,
                wound:!!c?.wound,hp:enemies[0].hp,ammo:p.ammo[p.mode],
                ledger:[manifest.data.book.serial,manifest.data.coins]}
            }""")
            page.keyboard.press("Tab")
            page.wait_for_selector("#modal[data-screen=lab]")
            ui = page.locator("#content").inner_text()
            row.update(label=label, ui=ui)
            result["cases"].append(row)
            page.keyboard.press("Tab")
            # A single shot, with either zero or one pellet reaching the target.
            for key, v in dict(shots=1, hits=contact, pellets=contact, loss=loss, soak=soak,
                               hp=100-loss, ammo=19, ledger=ledger, wound=loss>0, plate=soak>0).items():
                if row.get(key) != v:
                    failures.append((label, key, v, row.get(key)))
            misses = [int(v) for v in re.findall(r"脱靶\s*(\d+)", ui)]
            expected = [1, 0] if expect == "before" and label == "木板防具" else [1-contact]*2
            if misses != expected:
                failures.append((label, "group/footer misses", expected, misses))
            if label == "木板防具":
                if expect == "before" and "未命中" not in ui:
                    failures.append((label, "expected B3-22"))
                if expect == "after" and ("未命中" in ui or "吸收" not in ui
                                         or not re.search(r"首发偏移\s*\d+(?:\.\d+)?\s*cm", ui)):
                    failures.append((label, "absorption / first offset"))
            print(label, "HP loss", row["loss"], "miss counts", misses)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
        f.write("\n")
    if failures:
        raise SystemExit(str(failures))
    print("PASS", expect, "fixture and report checks. Inspect points, labels and mixed shots separately.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--expect", choices=("before", "after"), required=True)
    args = parser.parse_args()
    if args.out.exists():
        parser.error("choose an unused output path")
    run(args.out, args.expect)

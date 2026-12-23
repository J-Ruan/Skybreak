"""Load the former main game and its saved profile, then reopen the exact ZIP payload."""
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from rig8 import rig, root


def fields(profile):
    return {k: profile[k] for k in ("stock", "kit", "insured", "coins", "book", "workshop",
                                    "plans", "order", "capacity", "operator", "inbox")}


def compare(js, expected):
    actual = fields(js("manifest.data"))
    assert actual == expected, [k for k in expected if expected[k] != actual[k]]


def open_profile(page):
    page.click("#enterGame")
    page.wait_for_selector("#introGate", state="detached")
    assert page.evaluate("manifest.refresh()")


def main():
    example = Path(__file__).with_name("fixtures") / "test8.json"
    with TemporaryDirectory() as workspace:
        old = Path(workspace) / "beta2.html"
        old.write_bytes(subprocess.check_output(
            ["git", "show", "skybreak-beta-2:vector/Skybreak.html"], cwd=root))
        with ZipFile(root / "Skybreak.zip") as z:
            new = z.read("Skybreak.html")
        assert new == (root / "Skybreak.html").read_bytes()
        with rig((960, 540), source=old, auto=False) as (page, js, _):
            open_profile(page)
            packet = js("""async text => {
                await manifest.restore(manifest.preview(text), manifest.data.rev);
                // Let the old game itself settle the fixture's expired daily tasks.
                if (!await manifest.refresh()) throw Error("Beta 2 refresh failed");
                return archive.pack(manifest.data)
            }""", example.read_text(encoding="utf-8"))
            expected = fields(json.loads(packet))
            assert len(expected["stock"]) == 4
            page.route(page.url, lambda r: r.fulfill(content_type="text/html;charset=utf-8", body=new))
            for _ in range(2):
                page.reload()
                open_profile(page)
                compare(js, expected)
                assert not js("manifest.memory || manifest.blocked")
        with rig((960, 540), auto=False) as (page, js, _):
            open_profile(page)
            js("raw => manifest.restore(manifest.preview(raw), manifest.data.rev)", packet)
            page.reload()
            open_profile(page)
            compare(js, expected)
    print("PASS Beta 2 to current ZIP, same-origin reload, exported profile in a fresh browser")


if __name__ == "__main__":
    main()

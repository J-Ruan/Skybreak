"""One round trip per mode in a fresh, offline profile. Run with optional mode names."""
import sys

from rig9 import click, enter, rig


def start(page, mode):
    if mode == "range":
        click(page, "warmup")
    elif mode in ("defuse", "royale"):
        click(page, "creative")
        click(page, "mode-" + mode)
        click(page, "practice")
        click(page, "trial9-10" if mode == "defuse" else "trial9-16")
    else:
        click(page, "mode-" + mode)
        page.click("#start")
        if mode == "raid":
            click(page, "launchRaid")
    page.wait_for_function("state==='play'")


def smoke(mode):
    with rig((960, 540), auto=False) as (page, js, _):
        enter(page)
        start(page, mode)
        assert js("s.mode") == mode
        if mode == "royale":
            page.keyboard.press("Space")
            js("advance8(1500)")
        if mode == "defuse":
            js("s.match.skip()")
        js("advance8(45)")
        shots = js("s.bullets")
        page.keyboard.press("j")
        js("advance8(10);render(.016)")
        assert js("state==='play' && s.bullets") > shots, mode
        assert js("!display.getContext().getError() && display.info.render.calls>0")
        page.keyboard.press("p")
        page.wait_for_function("state==='paused'")
        assert not js("modal.classList.contains('shore')"), mode
        if mode in ("defuse", "royale"):
            click(page, "quit9")
        page.click("#modal [data-do=menu]")
        if mode == "raid":
            click(page, "abandonRun")
            page.click("#modal [data-do=menu]")
        assert js("state==='menu'&&!manifest.data.active&&!manifest.data.flight&&!s.match&&!modal.open")
    print("PASS", mode, flush=True)


if __name__ == "__main__":
    for name in sys.argv[1:] or ["classic", "team", "raid", "range", "defuse", "royale"]:
        smoke(name)

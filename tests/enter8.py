"""Enter the packaged game through its start button, including after reloads."""
def enter8(page):
    page.click('#enterGame',timeout=45000)
    page.wait_for_selector('#introGate',state='detached',timeout=45000)

"""Optional smoke test of the bundled WebView HTML using local Chromium/Playwright.
Pass an executable and assembled preview HTML as arguments (see MainActivity asset injection).
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=str(Path(sys.argv[1]).resolve()),headless=True,args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1280,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(Path(sys.argv[2]).resolve().as_uri())
    assert page.locator('.page.active').get_attribute('id')=='atlas'
    assert page.locator('#imGaugeValue').inner_text()=='—'
    page.locator('#imModeSelect').select_option('nahawand')
    assert page.locator('#imOriginName').inner_text()=='نهاوند'
    assert page.locator('#imModeSelect').bounding_box()['height']>=39
    page.locator('#imSuggested button').nth(1).click()
    assert 'Kurd' in page.locator('#imNotice').inner_text()
    page.locator('#imLanguage').click()
    assert page.locator('[data-im-tr=Origin]').first.inner_text()=='المقام الأصلي'
    page.locator('#imLanguage').click()
    page.screenshot(path='.build/v5-landscape-final.png',full_page=True)
    page.locator('#imDemo').click()
    page.wait_for_timeout(3500)
    assert page.locator('#imCurrentNote').inner_text()!='—'
    assert page.locator('#imGaugeValue').inner_text()!='—'
    page.wait_for_timeout(6500)
    assert page.locator('#imRecord').inner_text().endswith('Écouter')
    assert page.locator('#imPlay').is_enabled()
    page.locator('#imPlay').click()
    page.wait_for_timeout(400)
    page.locator('#imPlay').click()
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path='.build/v5-mobile-final.png',full_page=True)
    assert page.evaluate('document.documentElement.scrollWidth')<=390
    page.locator('#imOpenNavigator').click()
    assert page.locator('.page.active').get_attribute('id')=='parcours'
    page.locator('[data-page=exercise]').click()
    assert page.locator('.page.active').get_attribute('id')=='exercise'
    page.locator('[data-page=history]').click()
    assert page.locator('.page.active').get_attribute('id')=='history'
    assert not errors,errors
    print('PASS: atlas initial empty score, real model paths, bilingual interface, replay simulated measured notes, responsive 390px, access to exercises/history/advanced navigator, no uncaught errors.')
    b.close()

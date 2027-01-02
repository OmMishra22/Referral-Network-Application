"""Time a practice run using four independent Chromium sessions on loopback."""
import os
from time import monotonic
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

def button(page, name):
    page.get_by_role('button',name=name,exact=True).first.click()

def choose(box, name):
    box.click()
    box.page.get_by_role('option',name=name,exact=False).first.click()

def inbox(page):
    page.reload()
    button(page,'Inbox')
    page.locator('.case-row').first.click()

def send(page, advance):
    page.reload()
    button(page,'Workspace')
    form=page.locator('form').filter(has=page.get_by_text('Send referral request',exact=True))
    choose(form.get_by_role('combobox').nth(0),'Ben Taylor')
    choose(form.get_by_role('combobox').nth(2),'Backend engineer')
    if advance:
        form.locator('[value=advance]').check()
    button(form,'Send referral request')

def forward(page, recipient, label, vouch=False):
    dialog=page.locator('dialog')
    choose(dialog.get_by_role('combobox').first,recipient)
    if vouch:
        dialog.locator('[name=vouch]').fill('We built the fictional release together.')
    button(dialog,label)

with sync_playwright() as driver:
    browser=driver.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    pages=[]
    for name in ['candidate','first','second','hr']:
        page=browser.new_page()
        page.set_default_timeout(10000)
        page.route('**/*',lambda route: route.continue_() if urlsplit(route.request.url).netloc=='127.0.0.1:3015' else route.abort())
        page.on('dialog',lambda d:d.accept())
        page.goto('http://127.0.0.1:3015/login')
        labels={'candidate':'Candidate · Asha Patel','first':'Referrer 1 · Ben Taylor','second':'Referrer 2 · Noor Ali','hr':'HR · Maya Shah'}
        button(page,labels[name])
        page.get_by_role('button',name='Profile',exact=True).first.wait_for()
        pages.append(page)
    c,r,s,h=pages
    h.set_viewport_size({'width':360,'height':740})
    c.set_viewport_size({'width':360,'height':740})
    button(h,'Connections')
    h.get_by_text('Credibility 52 · Rank',exact=False).first.wait_for()
    print('Judge HR sees computed credibility 52 on the connected list')
    start=monotonic()
    for two in [False,True]:
        send(c,two)
        inbox(r)
        button(r,'Accept referral')
        if two:
            button(r,'Via Referrer 2')
            forward(r,'Noor Ali','Send to Referrer 2',True)
            inbox(s)
            button(s,'Accept referral')
            forward(s,'Maya Shah','Send to HR')
        else:
            forward(r,'Maya Shah','Ask candidate for approval',True)
            inbox(c)
            approval=c.get_by_role('button',name='Approve and send to HR')
            assert approval.evaluate('el => getComputedStyle(el).whiteSpace === "nowrap" && el.scrollWidth <= el.clientWidth')
            button(c,'Approve and send to HR')
        h.reload()
        button(h,'Workspace')
        h.get_by_text('Priority 3',exact=True).first.wait_for()
        counts=h.locator('.work-counts button b')
        assert abs(counts.nth(0).bounding_box()['x']-counts.nth(1).bounding_box()['x'])<1
        h.locator('.work-row .person').first.click()
        h.locator("dialog .path li").first.wait_for()
        assert h.locator('dialog .path li').count()==(4 if two else 3)
        button(h,'Start screening')
        button(h,'Shortlist')
        inbox(c)
        button(c,'Withdraw')
        c.get_by_text('Withdrawn',exact=False).first.wait_for()
    elapsed=monotonic()-start
    assert elapsed<=240
    print('Four-account browser rehearsal',round(elapsed,1),'seconds after login')

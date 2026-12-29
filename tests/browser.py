"""End-to-end tests for the standalone HTML in an offline Chrome profile."""
import json
from pathlib import Path
import re

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src"


def reload_game(page):
    page.reload()
    page.wait_for_selector("#start", state="attached")


def run(browser, test):
    context = browser.new_context(viewport={"width": 1366, "height": 768}, offline=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda m: errors.append(m.text[:160]) if m.type == "error" else None)
    page.on("request", lambda r: errors.append(r.url[:100]) if r.url.startswith("http") else None)
    page.set_default_timeout(5000)
    try:
        page.goto((ROOT / "index.html").as_uri())
        page.wait_for_selector("#start", state="attached")
        test(page)
        assert not errors, errors
    finally:
        context.close()


def station_sets(p):
    ev=p.evaluate
    p.set_viewport_size(dict(width=1280,height=720))
    def c(s):
        ev("s=>{let b=document.querySelector(s);if(!b)throw Error('missing '+s+' on '+document.body.className);b.click()}",s)
    def get(k):return ev("k=>JSON.parse(localStorage.getItem('express3-v1-'+k))",k)
    def put(k,x):ev("a=>localStorage['express3-v1-'+a[0]]=JSON.stringify(a[1])",[k,x])
    def count(s):return p.locator(s).count()
    def pick(k):c('[data-kind="'+str(k)+'"]')
    def checked():return ev("""()=>Array.from(document.querySelectorAll('[data-kind][aria-pressed="true"]')).map(b=>+b.dataset.kind)""")
    def checkmap(want):
        s=get(key);assert s['allowed']==want
        assert all(node['kind'] in want for node in s['nodes'])
        assert count('.node')==13
    def words():
        c('#duel');c('#begin');p.wait_for_selector('body:not(.intro)',state='attached')
        clue=p.locator('.scene .centre p').first.inner_text()
        assert clue in ['Unscramble the letters','What word connects these three clues?'],clue
        p.keyboard.press('s');c('#checkWord');c('#yesWord');c('#next')
    for n in (2,3):
        key='party2' if n==2 else 'party'
        c('#count'+str(n));c('#start')
        assert ev('document.body.scrollHeight<=innerHeight+1')
        assert ev("document.querySelector('#tools').getBoundingClientRect().bottom<document.querySelector('.startup').getBoundingClientRect().top")
        assert len(checked())==16
        c('#clearStations');assert not checked() and p.locator('#launch').is_disabled()
        p.keyboard.press('Enter');assert count('.routeSetup')
        c('#allStations');assert len(checked())==16
        c('#clearStations');pick(2);c('#ru')
        assert checked()==[2];assert p.locator('#stationTitle').inner_text()=='Виды станций'
        c('#en');c('#launch');checkmap([2])
        c('[data-node="0"]');assert not count('#change')
        words();checkmap([2]);reload_game(p);c('#start');checkmap([2])
        c('#how');assert 'switch tracks' not in p.locator('#veil').inner_text()
        c('#close');c('#menuBtn');c('#new');assert checked()==[2]
        pick(8);c('#launch');c('#cancel');assert checked()==[2,8]
        assert get(key)['allowed']==[2]
        c('#launch');c('#yes');checkmap([2,8])
        s=get(key);i=next(i for i,node in enumerate(s['nodes']) if node['kind']==8)
        c('[data-node="'+str(i)+'"]');c('#change')
        assert count('.choice')==1
        c('#swap2');words();checkmap([2,8])
        assert get(key)['passes'][s['first']]==0
        i=next(i for i,node in enumerate(get(key)['nodes']) if node['kind']==2)
        c('[data-node="'+str(i)+'"]');words();checkmap([2,8])
        assert get(key)['nodes'][i]['kind']==8
        c('#menuBtn');c('#new')
        for k in [0,5,11,14]:pick(k)
        assert checked()==[0,2,5,8,11,14]
        c('#launch');c('#yes');checkmap([0,2,5,8,11,14])
        c('[data-node="0"]');c('#change');assert count('.choice')==5
        c('#close');c('#menuBtn');c('#arcade');assert count('[data-kind]')==0;c('#prev')
        old=get(key);del old['allowed'];put(key,old)
        reload_game(p);c('#start');c('[data-node="0"]');c('#change');assert count('.choice')==15
        c('#close');c('#menuBtn')
        print(n,'players, all/clear/none, single, swap, rollover, rules, EN/RU, preferences, old saves OK')


def campaign(p):
    ev=p.evaluate
    p.add_init_script("""(()=>{let callbacks=[],time=performance.now();window.requestAnimationFrame=cb=>callbacks.push(cb);
    window.runFrames=(seconds,dt=.05)=>{for(let k=0;k<seconds/dt;k++){time+=dt*1000;let batch=callbacks.splice(0);batch.forEach(cb=>cb(time))}}
    })()""")
    p.set_viewport_size(dict(width=1280,height=720));reload_game(p)
    def c(s):
        ev("s=>{let b=document.querySelector(s);if(!b)throw Error('missing '+s+' on '+document.body.className+' / '+document.body.innerText.slice(0,200));b.click()}",s)
    def get(k):return ev("k=>JSON.parse(localStorage.getItem('express3-v1-'+k))",k)
    def put(k,x):ev("a=>localStorage['express3-v1-'+a[0]]=JSON.stringify(a[1])",[k,x])
    txt=lambda s:p.locator(s).inner_text()
    for n in (3,2):
        key='party2' if n==2 else 'party'
        turns=10 if n==2 else 9
        c('#count'+str(n));c('#start')
        p.fill('#name0','<M & "Z">')
        c('[data-total="'+str(turns)+'"]');c('#launch')
        g=get(key);assert g['total']==turns
        assert txt('.score b >> nth=0')=='<M & "Z">'
        c('#menuBtn')
        g['nodes'][0]['kind']=1;put(key,g)
        reload_game(p)
        for lang in ('en','ru'):
            c('#'+lang);assert ev('document.body.scrollHeight<=innerHeight+1')
        c('#start');c('#standings');c('#en');c('#close')
        assert ev('document.querySelectorAll(".node").length')==13
        c('[data-node="0"]');c('#change');c('#swap2');c('#duel');c('#retreat')
        assert get(key)['passes']==[1]*n
        c('#duel');c('#begin');p.wait_for_selector('body:not(.intro)',state='attached');p.keyboard.press('ArrowDown');c('#checkWord');c('#yesWord')
        assert get(key)['passes'][g['first']]==0
        c('#next');c('#menuBtn')
        g=get(key);g['turn']=turns-1;g['nodes'][6]['kind']=8;g['nodes'][6]['owner']=-1;put(key,g)
        reload_game(p);c('#start');c('[data-node="6"]');c('#duel');c('#begin');p.wait_for_selector('body:not(.intro)',state='attached')
        p.keyboard.press('a');p.keyboard.press('d');ev('runFrames(3)');c('#ru')
        assert txt('#metres0').startswith('2 ')
        if n==2:
            p.keyboard.press('g');assert txt('#metres1').startswith('0 ')
        ev('runFrames(9)');c('#next')
        assert get(key)==None
        assert ev('document.body.className')=='final'
        c('#en');assert txt('h2').startswith('Winner')
        c('#again');c('#prev')
        print(n,'saved map / selection / swap / word / sprint / final / restart OK')
    c('#start');c('#launch');g=get('party2');g['nodes'][6]['kind']=0;put('party2',g)
    put('deck-general',{'bag':[],'size':464,'recent':[461,459]})
    reload_game(p);c('#start');c('[data-node="6"]');c('#duel');c('#begin');p.wait_for_selector('body:not(.intro)',state='attached')
    state=get('deck-general');assert state['size']==928 and len(state['bag'])==463 and min(state['bag'])>=464
    ev('runFrames(2.2);window.ref=document.querySelector(".ask")')
    p.keyboard.press('a');assert txt('#status0')=='Locked in'
    before=txt('.ask');clock=txt('#clock').split()[0]
    c('#ru');assert txt('#clock').split()[0]==clock and txt('#status0')=='Ответ принят'
    assert ev('ref===document.querySelector(".ask")')
    assert get('deck-general')==state
    c('#pause');c('#en');ev('runFrames(5.5)');c('#resume')
    assert txt('.ask')==before and txt('#clock').split()[0]==clock
    p.keyboard.press('ArrowRight');assert p.locator('.answer.correct').count()==1
    c('#ru');assert p.locator('.answer.correct').count()==1
    print('old quiz / live answer / frozen timer / DOM / language switch OK')
    c('#pause');c('#leave')
    c('#arcade');c('#launch');c('#begin');p.wait_for_selector('body:not(.intro)',state='attached')
    ev('runFrames(3.2);window.ring=document.querySelector("#fightCanvas")');p.keyboard.down('s');ev('runFrames(.8)');p.keyboard.up('s');ev('runFrames(1.2)')
    hp=txt('#hp1')
    c('#en');assert ev('ring===document.querySelector("#fightCanvas")') and txt('#hp1')==hp and int(hp)<100
    print('fight live switch OK',hp)


def challenges(p):
    net=[]
    p.on('request',lambda r:net.append(r.url[:70]) if r.url.startswith('http') else None)
    p.add_init_script("""(()=>{let callbacks=[],time=performance.now();window.requestAnimationFrame=cb=>callbacks.push(cb);
    window.runFrames=(seconds,dt=.08)=>{for(let k=0;k<seconds/dt;k++){time+=dt*1000;let batch=callbacks.splice(0);batch.forEach(cb=>cb(time))}}
    window.keyHit=(code)=>{for(let type of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))}
    })()""")
    ev=p.evaluate
    reload_game(p)
    c=lambda sel:ev("s=>{let b=document.querySelector(s);if(!b)throw Error('missing '+s+' on '+document.body.className+' / '+document.body.innerText.slice(0,200));b.click()}",sel)
    adv=lambda t:ev('runFrames('+str(t)+')')
    key=lambda s:ev('keyHit("'+s+'")')
    count=lambda sel:p.locator(sel).count()
    text=lambda q='#root':ev('q=>document.querySelector(q).innerText',q)
    store=lambda k:ev('k=>JSON.parse(localStorage["express3-v1-"+k])',k)
    def assertUI():
        en=ev("document.documentElement.lang")
        assert en=='en'
        a=ev("""()=>[document.body.innerText,...Array.from(document.querySelectorAll('#root *,#veil *,#tools *')).flatMap(e=>['aria-label','placeholder','title'].map(n=>e.getAttribute(n)))].filter(Boolean).join(' ')""")
        assert not re.search(r'[\ue000-\ue004]|undefined|NaN|TARGET|\[object Object\]',a),a
        if re.search('[а-яА-ЯёЁ]',a):print('!! CYR',a[:500],flush=True)
        prior=ev("document.body.innerText")
        c('#ru')
        assert ev('document.documentElement.lang')=='ru'
        assert re.search('[а-яА-ЯёЁ]',text()),text()
        c('#en')
        assert prior==ev('document.body.innerText'),(prior,ev('document.body.innerText'))
        assert ev("""()=>{let b=document.querySelector('#ru').getBoundingClientRect();return !!document.elementFromPoint(b.x+5,b.y+5).closest('#ru')}""")
    assertUI()
    for players in (2,3):
        c('#count'+str(players));c('#rules');assertUI();c('#close')
        c('#start');assertUI()
        assert count('.picker input')==players
        c('#launch');assertUI()
        party='party2' if players==2 else 'party'
        game=store(party)
        assert len(game['names'])==players
        keys=['KeyA']+(['KeyH'] if players==3 else [])+['ArrowRight']
        def answer():
            for a in keys:key(a)
        def prep(k,sign):
            ev("""([k,signal,key,game])=>{game.nodes[6].kind=k;localStorage['express3-v1-'+key]=JSON.stringify(game);
            localStorage['express3-v1-deck-signal']=JSON.stringify({size:3,bag:[signal]});
            localStorage['express3-v1-deck-wordstyle']=JSON.stringify({size:2,bag:[signal%2]})}""",[k,sign,party,game])
            reload_game(p);c('#start');c('[data-node="6"]');c('#duel')
        for k in range(16):
            for s in (range(3) if k==4 else range(2) if k==2 else [0]):
                prep(k,s);assertUI()
                name=text('h2')
                c('#begin');p.wait_for_selector('body:not(.intro)',state='attached');assertUI()
                c('#pause');assertUI();adv(1);c('#resume')
                if k in (0,1,12):
                    assert count('.answers .answer')==3
                    for r in range({0:3,1:1,12:2}[k]):
                        answer();assertUI()
                        assert count('.correct')>=1
                        adv({0:2.1,1:2.65,12:3.2}[k])
                elif k==2:
                    assert ['Unscramble the letters','What word connects these three clues?'][s] in text()
                    key('KeyS');assertUI();c('#miss');key('ArrowDown');assertUI();c('#checkWord');assertUI();c('#yesWord')
                elif k==3:
                    assert count('.banned span')==3;c('#hideWord');assertUI();c('#found');assertUI();c('#who'+str((game['first']+1)%players))
                elif k==4:
                    adv(3);assertUI()
                    if s!=2:
                        for a in ['KeyS']+(['KeyH'] if players==3 else [])+['ArrowDown']:key(a)
                    else:adv(5);answer()
                    adv(28)
                elif k==5:
                    adv(3.1)
                    p.keyboard.down('s');adv(.8);p.keyboard.up('s');adv(1.7)
                    assert min(int(text('#hp'+str(i))) for i in range(players))<100
                    adv(35)
                elif k in (6,9,13):
                    for r in range(4 if k==6 else 5):
                        answer();assertUI();adv(2.4)
                    if k==9:adv(25)
                else:
                    answer();assertUI();adv(1)
                    if k==7:key('KeyW')
                    if k==10:key('ArrowUp')
                    if k==8:key('KeyD')
                    if k==14:
                        for j in range(5):answer()
                    adv(60)
                if count('#next')!=1:raise Exception((players,name,s,text()))
                assertUI()
                assert count('.place')==players and count('.resultRow')==players+1
                assert store(party)['turn']==1
                if k in (2,13):assert store(party)['nodes'][6]['owner']==players-1
                if k==3:assert store(party)['bonus'][game['first']]==2
                print(players,name,s,'OK',flush=True)
        c('#next');c('#menuBtn');assertUI()
        c('#arcade');c('#launch');c('#begin');p.wait_for_selector('body:not(.intro)',state='attached');adv(39);assertUI();c('#rematch');assert count('.hud .player')==players;c('#pause');c('#leave')
    assert store('party2')['turn']==store('party')['turn']==1
    print('All map and free fight checks, external requests:',len(net));assert not net


def side_decks(p):
    net=[]
    p.on('request',lambda r:net.append(r.url[:70]) if r.url.startswith('http') else None)
    ev=p.evaluate
    def click(s):
        ev("s=>{const el=document.querySelector('#'+s);if(!el)throw Error('missing '+s);el.click()}",s)
        if s in ("dilemmas","team","estimates"):p.wait_for_selector(".saloon",state="attached")
    def get(k):return ev("k=>JSON.parse(localStorage['express3-v1-'+k])",k)
    def put(k,x):ev("a=>localStorage['express3-v1-'+a[0]]=JSON.stringify(a[1])",[k,x])
    def txt(q):return p.locator(q).inner_text()
    assert ev('document.documentElement.lang')=='en'
    click('start');click('launch');party=get('party');click('menuBtn')
    for k,name in enumerate(['dilemmas','team','estimates']):
        cards=json.loads((SOURCE / (name+'.ru.json')).read_text(encoding='utf-8'))
        en=json.loads((SOURCE / (name+'.en.json')).read_text(encoding='utf-8'))
        size=len(cards)//2
        def old(n):
            return dict(order=list(range(size)),n=n,points=[1,2,3],correct=21,picks=[],shown=False,showing=True,players=['А','Б','В'] if k==2 else None)
        key='lounge'+str(k)
        state=old(42)
        if k==1:state['shown']=True
        if k==2:state['picks']=[456,77]
        put(key,state);reload_game(p);click(name)
        saved=get(key)
        assert len(saved['order'])==len(set(saved['order']))==len(cards)
        assert saved['order'][:42]==list(range(42)) and saved['order'][42]>=size
        assert saved['n']==(43 if k==0 else 42)
        assert saved['picks']==state['picks'] and saved['points']==[1,2,3] and saved['correct']==21
        if k==1:
            assert txt('.sideAnswer h3')==en[41][2]
            click('ru');assert txt('.sideAnswer h3')==cards[41][2];click('en')
            click('yesSide');assert get(key)['correct']==22
        if k==2:
            p.fill('#guess','15,16');p.click('#ru');assert ev("document.activeElement.id")=='guess' and p.input_value('#guess')=='15,16'
            p.click('#en');assert p.input_value('#guess')=='15,16'
            click('submitSide');assert sum(get(key)['points'])>6
            pts=get(key)['points'];reload_game(p);click(name);assert get(key)['points']==pts
            click('nextSide')
        assert txt('.sideQ')==en[saved['order'][42]][1],txt('.sideQ')
        click('ru')
        assert txt('.sideQ')==cards[saved['order'][42]][1]
        assert get(key)['n']==43
        put(key,old(size+1));reload_game(p);assert ev('document.documentElement.lang')=='ru';click(name)
        assert get(key)['n']==size+1 and get(key)['order'][size]>=size
        click('resetSide');click('en');click('cancelSide');click('resetSide');click('clearSide')
        if k==2:click('goSide')
        unique=ev("""async ([k,n])=>{let set=new Set();const click=id=>document.getElementById(id).click();for(let i=0;i<n;i++){
            await Promise.resolve();
            const q=document.querySelector('.sideQ').textContent;
            if(/[а-яёА-ЯЁ\ue000-\ue004]/.test(q))throw Error('lang issue '+i+' '+q);
            set.add(q);
            if(k===1){click('revealSide');click('yesSide')}
            else{if(k===2)for(let j=0;j<3;j++){document.querySelector('#guess').value='33';click('submitSide')}click('nextSide')}
        }return set.size}""",[k,len(cards)])
        assert unique==len(cards),unique
        assert p.locator('#doneSide').count()==1
        if k==2:assert get(key)['points']==[300]*3
        if k==1:assert get(key)['correct']==300
        click('doneSide');assert get('party')==party
        print(name,unique,'fresh / migrated / exhausted OK',flush=True)
    click('count2');click('estimates')
    p.fill('#guest0','TeStX');click('ru');assert p.input_value('#guest0')=='TeStX'
    click('goSide');click('en');assert 'TeStX' in txt('#root')
    key='lounge2-duo';cards=json.loads((SOURCE / 'estimates.en.json').read_text(encoding='utf-8'))
    for n in range(6):
        correct=cards[get(key)['order'][n]][2]
        for j in range(2):
            p.fill('#guess',str(correct+(j*2)));click('submitSide')
            if j==0:assert get(key)['picks']==[correct]
        assert get(key)['points']==[(n+2)//2,(n+1)//2],get(key)['points']
        click('ru');click('en');click('nextSide')
    click('exitSide')
    assert get('lounge2')['points']==[300]*3
    click('count3');click('estimates');assert p.locator('#doneSide').count()==1
    print('duo guess / rotating player / score / switch OK')
    assert not net
    print('offline OK')


def offline_fallback(page):
    # Exercise the atob decoder and session storage fallback without altering the file.
    page.add_init_script("""Object.defineProperty(window, 'localStorage', {
        get() { throw new Error('test: storage unavailable') }
    });
    Object.defineProperty(Uint8Array, 'fromBase64', {value: undefined});""")
    reload_game(page)
    page.click("#dilemmas")
    page.wait_for_selector(".sideQ")
    question = page.inner_text(".sideQ")
    page.click("#nextSide")
    assert page.inner_text(".sideQ") != question
    page.click("#exitSide")
    page.click("#start")
    page.click("#clearStations")
    page.click('[data-kind="0"]')
    page.click("#launch")
    page.click('[data-node="6"]')
    page.click("#duel")
    page.click("#begin")
    page.wait_for_selector(".ask")
    page.click("#pause")
    page.click("#leave")
    page.click("#start")
    assert page.locator(".node").count() == 13
    print("Offline session fallback and atob decoder OK")


if __name__ == "__main__":
    with sync_playwright() as driver:
        chrome = driver.chromium.launch(channel="chrome", headless=True, chromium_sandbox=True)
        try:
            for check in (station_sets, campaign, challenges, side_decks, offline_fallback):
                run(chrome, check)
        finally:
            chrome.close()

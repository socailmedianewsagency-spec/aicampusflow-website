"""Public site plus a private, durable outbox. Use a single Uvicorn worker."""
import asyncio, json, os, re, smtplib, sqlite3, ssl, sys, time
from contextlib import asynccontextmanager, contextmanager
from email.message import EmailMessage
from email.utils import formatdate
from pathlib import Path
from urllib.parse import parse_qs

from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

MAILBOX = 'optisignalspark@gmail.com'
SUBJECT = 'AI Campus Flow Query'
ORIGINS = {'https://aicampusflow.com', 'https://www.aicampusflow.com'}
DATA = Path(os.getenv('DATA_DIR', '/data'))
FIELDS = {'name':100, 'school':180, 'phone':28, 'email':160, 'address':400,
          'city':100, 'students':32, 'message':2000}
BANDS = {'1,000–1,500','1,501–3,000','3,001–5,000','Over5,000','Under1,000'}
USER = os.getenv('SMTP_USER') or MAILBOX
HOST = os.getenv('SMTP_HOST') or 'smtp.gmail.com'
PORT = int(os.getenv('SMTP_PORT') or '465')
PASSWORD = os.getenv('SMTP_PASSWORD', '')
SENDER = os.getenv('SMTP_FROM') or USER
WAIT = [60, 300, 900, 3600, 14400]
wake = asyncio.Event()

@contextmanager
def db():
    con = sqlite3.connect(DATA/'requests.sqlite3', timeout=5)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys=ON")
    try:
        with con:
            yield con
    finally:
        con.close()

def init():
    os.umask(0o077)
    DATA.mkdir(exist_ok=True)
    if os.getenv('REQUIRE_VOLUME') == '1':
        mounts = Path('/proc/self/mountinfo').read_text().splitlines()
        if not any(line.split()[4] == str(DATA) for line in mounts):
            raise RuntimeError('Mount a persistent Coolify volume at /data before deployment')
    with db() as c:
        c.execute("""CREATE TABLE IF NOT EXISTS leads(
            id TEXT PRIMARY KEY, created INTEGER NOT NULL, payload TEXT NOT NULL)""")
        c.execute("""CREATE TABLE IF NOT EXISTS outbox(
            id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE, kind TEXT NOT NULL,
            status TEXT DEFAULT 'queued', tries INTEGER DEFAULT 0,
            due INTEGER DEFAULT 0, reason TEXT DEFAULT '', PRIMARY KEY (id,kind))""")
        c.execute('CREATE INDEX IF NOT EXISTS schedule ON outbox(status,due)')
        c.execute('CREATE INDEX IF NOT EXISTS dates ON leads(created)')

def validate(body):
    form = parse_qs(body.decode('utf-8'), keep_blank_values=True, max_num_fields=12, errors='strict')
    if any(len(v)!=1 for v in form.values()) or form.get('_honey',[''])[0]:
        raise ValueError()
    key = form['rid'][0]
    data = {k:form[k][0].strip() for k in FIELDS}
    if not re.fullmatch('[a-f0-9]{32}', key): raise ValueError()
    for k,v in data.items():
        if (not v and k!='message') or len(v)>FIELDS[k] or '\0' in v: raise ValueError()
        if k not in ('message','address') and len(v.splitlines())>1: raise ValueError()
    if not re.fullmatch(r"[a-zA-Z0-9._%+'-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}",data['email']): raise ValueError()
    if not re.fullmatch(r'\+?[0-9 ().-]+',data['phone']) or not 7<=len(re.sub(r'\D','',data['phone']))<=15: raise ValueError()
    if ''.join(data['students'].split()) not in BANDS: raise ValueError()
    return key, json.dumps(data,ensure_ascii=False)

def store(key,payload):
    now=int(time.time())
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        previous=c.execute('SELECT payload FROM leads WHERE id=?',(key,)).fetchone()
        if previous: return 'saved' if previous[0]==payload else 'invalid'
        if c.execute('SELECT count(*) FROM leads WHERE created>?',(now-60,)).fetchone()[0]>=10:
            return 'busy'
        if c.execute("SELECT count(*) FROM leads WHERE created>? AND json_extract(payload,'$.email')=? COLLATE NOCASE",
                     (now-3600,json.loads(payload)['email'])).fetchone()[0]>=3: return 'busy'
        c.execute('INSERT INTO leads(id,created,payload) VALUES(?,?,?)',(key,now,payload))
        c.executemany('INSERT INTO outbox(id,kind) VALUES(?,?)',[(key,'team'),(key,'customer')])
    print('saved',key[:10].upper(),flush=True)
    return 'saved'

async def request_demo(request):
    if request.headers.get('origin') not in ORIGINS or request.headers.get('x-campus-form')!='demo':
        return JSONResponse({'status':'invalid'},403)
    if request.headers.get('content-type','').split(';')[0]!='application/x-www-form-urlencoded':
        return JSONResponse({'status':'invalid'},415)
    try:
        body=bytearray()
        async for chunk in request.stream():
            if len(body)+len(chunk)>32768: return JSONResponse({'status':'invalid'},413)
            body.extend(chunk)
        key,payload=validate(body)
        state=await asyncio.to_thread(store,key,payload)
    except (KeyError,ValueError):
        return JSONResponse({'status':'invalid'},400)
    except sqlite3.Error:
        return JSONResponse({'status':'unavailable'},503)
    if state!='saved': return JSONResponse({'status':state},429 if state=='busy' else 409)
    wake.set()
    return JSONResponse({'saved':True,'rid':key},202,headers={'Cache-Control':'no-store'})

def smtp(message=None):
    if not PASSWORD: raise RuntimeError('Missing SMTP_PASSWORD')
    ctx=ssl.create_default_context()
    if PORT==465: server=smtplib.SMTP_SSL(HOST,PORT,timeout=10,context=ctx)
    elif PORT==587: server=smtplib.SMTP(HOST,PORT,timeout=10)
    else: raise ValueError('SMTP_PORT must be 465 or 587')
    try:
        if PORT==587: server.starttls(context=ctx)
        server.login(USER,PASSWORD)
        if message is not None:
            server.send_message(message,from_addr=SENDER,to_addrs=[str(message['To'])])
    finally:
        server.close()

def send_one():
    now=int(time.time())
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        row=c.execute("""SELECT * FROM leads JOIN outbox USING(id) WHERE status IN ('queued','sending')
                     AND due<=? ORDER BY created, kind DESC LIMIT 1""",(now,)).fetchone()
        if not row: return False
        key,kind=row['id'],row['kind']
        c.execute("UPDATE outbox SET status='sending',due=? WHERE id=? AND kind=?",(now+300,key,kind))
    fields=json.loads(row['payload'])
    tries=row['tries']+1
    reason=''; due=0
    try:
        msg=EmailMessage()
        ref=key[:10].upper()
        msg['From']='AI Campus Flow <'+SENDER+'>'
        msg['Date']=formatdate(row['created'],usegmt=True)
        msg['Message-ID']=f'<demo-{kind}-{key}@aicampusflow.com>'
        if kind=='team':
            msg['To']=MAILBOX
            msg['Reply-To']=fields['email']
            msg['Subject']=SUBJECT
            msg.set_content(SUBJECT+'\nReference '+ref+'\n\n'+'\n\n'.join(
                k.title()+'\n'+(v or '-') for k,v in fields.items()))
        else:
            msg['To']=fields['email']
            msg['Reply-To']=MAILBOX
            msg['Subject']='We received your demo request | AI Campus Flow'
            msg.set_content("Thank you for contacting AI Campus Flow.\n\n"
                "We've received your demo request. Our team will contact you as soon as possible, within 24 hours.\n\n"
                f"Reference: {ref}\n\n"
                "If you have a question, reply to this email.\n\n"
                "AI Campus Flow\nhttps://aicampusflow.com/\n\n"
                "If you did not request a demo, you can ignore this email.")
        smtp(msg)
        state='accepted'
    except Exception as err:
        state='queued' if tries<=len(WAIT) else 'review'
        if state=='queued': due=int(time.time())+WAIT[tries-1]
        reason=type(err).__name__+' '+str(getattr(err,'smtp_code',''))
    with db() as c:
        c.execute('UPDATE outbox SET status=?,tries=?,due=?,reason=? WHERE id=? AND kind=?',(state,tries,due,reason,key,kind))
    print('mail',key[:10].upper(),kind,state,reason,flush=True)
    return True

async def worker(stop):
    purge_at=0
    if not PASSWORD: print('SMTP_PASSWORD missing. Requests will remain queued.',flush=True)
    while not stop.is_set():
        wake.clear()
        try:
            if time.time()>=purge_at:
                with db() as c:
                    c.execute("DELETE FROM leads WHERE created<? AND NOT EXISTS (SELECT 1 FROM outbox WHERE outbox.id=leads.id AND status!='accepted')",(int(time.time())-30*86400,))
                purge_at=time.time()+86400
            if PASSWORD and await asyncio.to_thread(send_one):
                await asyncio.sleep(0.5)
                continue
        except sqlite3.Error as exc:
            print('Outbox storage error:',type(exc).__name__,flush=True)
        try: await asyncio.wait_for(wake.wait(),timeout=10)
        except TimeoutError: pass

@asynccontextmanager
async def lifespan(app):
    init()
    stop=asyncio.Event()
    task=asyncio.create_task(worker(stop))
    app.state.worker=task
    try: yield
    finally:
        stop.set()
        wake.set()
        await task

async def health(request):
    try:
        with db() as c: c.execute('SELECT 1 FROM leads LIMIT 1')
        if not request.app.state.worker.done(): return JSONResponse({'ok':True})
    except sqlite3.Error: pass
    return JSONResponse({'ok':False},503)

app=Starlette(lifespan=lifespan,routes=[
    Route('/api/demo',request_demo,methods=['POST']),
    Route('/healthz',health),
    Mount('/',app=StaticFiles(directory=Path(__file__).parent/'site',html=True))])

if __name__=='__main__':
    init()
    cmd=sys.argv[1:]
    with db() as c:
        if cmd==['check']:
            try: smtp()
            except Exception as ex:
                sys.exit(f'SMTP unavailable: {type(ex).__name__} {getattr(ex,"smtp_code","")}. Check runtime settings.')
            print('SMTP authentication OK. No message sent.')
        elif cmd==['status']:
            print('SMTP configured:',bool(PASSWORD))
            for r in c.execute('SELECT kind,status,count(*) FROM outbox GROUP BY kind,status'): print(*r)
            for r in c.execute("SELECT datetime(created,'unixepoch'),upper(substr(id,1,10)),kind,status,tries,reason FROM leads JOIN outbox USING(id) ORDER BY created DESC LIMIT 40"): print(*r)
        elif cmd==['retry']:
            print('Requeued:',c.execute("UPDATE outbox SET tries=0,due=0,status='queued' WHERE status IN ('queued','review')").rowcount)
        elif len(cmd)==2 and cmd[0]=='show' and re.fullmatch('[A-Fa-f0-9]{10}',cmd[1]):
            for r in c.execute("SELECT payload FROM leads WHERE substr(id,1,10)=?",(cmd[1].lower(),)): print(r[0])
        else: sys.exit('Use check, status, retry, or show REFERENCE from the private container terminal.')

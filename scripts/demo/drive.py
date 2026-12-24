# Sends keys and clicks to the window that start.py opened, then takes a picture. Run it in the demo folder.
# python3 u.py out.png|- actions: s:secs k:ctrl+a t:text T:text(slow) c:"x y" d:"x y"(double) r:"x y" w:N W:N(up) m:"x y"
import ctypes as C,sys,time,subprocess,os,json
ST=json.load(open('state.json')); os.environ['DISPLAY']=ST['display']; WID=str(ST['windows'][0]['id'])
X=C.CDLL('libX11.so.6'); X.XOpenDisplay.restype=C.c_void_p
d=C.c_void_p(X.XOpenDisplay(ST['display'].encode()))
M={'shift':1,'ctrl':4,'alt':8}; SH='~!@#$%^&*()_+{}|:"<>?'
def lock(m): X.XkbLockModifiers(d,0x100,13,m); X.XSync(d,0); time.sleep(.012)
def xd(*a): subprocess.run(['xdotool',*map(str,a)],check=True)
def typ(t,dl):
    cur=0
    for ch in t:
        if ch=='\n': lock(0); cur=0; xd('key','Escape'); time.sleep(.12)
        m=1 if (ch.isupper() or ch in SH) else 0
        if m!=cur: lock(m); cur=m
        n={' ':'space',"\n":'Return'}.get(ch) or 'U%04X'%ord(ch)
        # use the unshifted key so xdotool adds no modifier of its own
        base=dict(zip(SH,"`1234567890-=[]\\;',./")).get(ch,ch.lower())
        n={' ':'space','\n':'Return'}.get(ch) or {'-':'minus','=':'equal','`':'grave','[':'bracketleft',']':'bracketright','\\':'backslash',';':'semicolon',"'":'apostrophe',',':'comma','.':'period','/':'slash'}.get(base,base)
        xd('key',n); time.sleep(dl)
    lock(0)
def key(s):
    p=s.split('+'); lock(sum(M[q] for q in p[:-1])); xd('key',p[-1]); time.sleep(.03); lock(0)
for a in sys.argv[2:]:
    k,v=a.split(':',1)
    if k=='s': time.sleep(float(v))
    elif k=='k': key(v)
    elif k=='t': typ(v,.004)
    elif k=='T': typ(v,.035)
    elif k in 'crmd':
        xd('mousemove',*v.split()); time.sleep(.1)
        if k=='c': xd('click',1)
        if k=='d': xd('click','--repeat',2,'--delay',80,1)
        if k=='r': xd('click',3)
    elif k in 'wW': xd('click','--repeat',v,'--delay',60,5 if k=='w' else 4)
    time.sleep(.2)
if sys.argv[1]!='-': subprocess.run(['maim','--hidecursor','-i',WID,sys.argv[1]],check=True)

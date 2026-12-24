"""Cuts take1.mkv (ffmpeg x11grab of the window) and still pictures into refund.mp4 and refund.gif.
Run it in the demo folder. The cut times and crops belong to the recording of 2026-12-25: adjust them for a new one."""
import subprocess,os
os.makedirs('ed',exist_ok=True)
R='/usr/share/fonts/inter/InterVariable.ttf'
B=[f for f in ['/usr/share/fonts/noto/NotoSans-Bold.ttf'] if os.path.exists(f)][0]; N='/usr/share/fonts/noto/NotoSans-Regular.ttf'
BG='#07090d'; PK='#e3a5d3'
def sh(*a): subprocess.run(a,check=True)
def cap(n,t,right=''):
    sh('magick','-size','1440x64','xc:'+BG,'-font',B,'-pointsize','27','-fill','#f2f3f5','-gravity','West','-annotate','+28+0',t,'-font',N,'-pointsize','20','-fill','#9aa3b0','-gravity','East','-annotate','+28+0',right,f'ed/c{n}.png')
def full(n,ss,to,speed,t,right=''):
    cap(n,t,right)
    sh('ffmpeg','-loglevel','error','-y','-ss',str(ss),'-to',str(to),'-i','take1.mkv','-i',f'ed/c{n}.png','-filter_complex',f'[0:v]setpts=(PTS-STARTPTS)/{speed},fps=20[a];[1:v][a]vstack,format=yuv420p,setsar=1[v]','-map','[v]','-r','20','-c:v','libx264','-crf','14','-preset','fast',f'ed/{n}.mp4')
def card(n,src,y,h,secs,head,sub,x=1008,w=424):
    s=min(800/w,880/h); W=int(w*s);H=int(h*s)
    sh('magick','-size','1440x964','xc:'+BG,
       '(',src,'-crop',f'{w}x{h}+{x}+{y}','+repage','-filter','Lanczos','-resize',f'{W}x{H}!','-bordercolor','#2b303b','-border','2',')','-gravity','East','-geometry','+40+0','-composite',
       '(','-background','none','-gravity','West','-fill','#f2f3f5','-font',B,'-pointsize','50','-interline-spacing','2','-size','500x','caption:'+head,')','-gravity','NorthWest','-geometry','+44+270','-composite',f'ed/t.png')
    hh=int(subprocess.check_output(['magick','-background','none','-font',B,'-pointsize','50','-interline-spacing','2','-size','500x','caption:'+head,'-format','%h','info:']))
    sh('magick','ed/t.png','(','-background','none','-gravity','West','-fill','#b4bcc8','-font',N,'-pointsize','27','-size','490x','caption:'+sub,')','-gravity','NorthWest','-geometry',f'+46+{270+hh+22}','-composite','-fill',PK,'-draw','rectangle 46,236 110,242',f'ed/{n}.png')
    sh('ffmpeg','-loglevel','error','-y','-loop','1','-t',str(secs),'-i',f'ed/{n}.png','-vf',f'fade=in:0:5:color={BG},format=yuv420p,setsar=1','-r','20','-c:v','libx264','-crf','14','-preset','fast',f'ed/{n}.mp4')
full('01',0,9.3,2.2,'Refunds jumped, returns did not. Ask NexQL Bot why.','typing sped up')
full('02',9.3,47.4,7,'It reads the schema and runs its own read-only queries','38 s, sped up')
card('03','i7.png',128,402,5.5,'Some refunds were paid up to four times','Its queries point to slow webhook answers, repeat deliveries and no unique constraint.')
card('04','i2.png',100,540,5,'What it cost: 207,105.21','262 refunds affected, 517 extra payouts. Returns are in line, so the warehouse saw nothing.')
full('05',148.5,174,6,'Follow-up: did a release cause it?','26 s, sped up')
card('06','g6.png',108,446,5.5,'Yes: release 4.18.0, that afternoon','It lines up the release log with the webhook times, and corrects its first answer.')
full('07',213.5,254,6,'Now fix the records: Agent and WRITE mode','40 s, sped up')
card('08','a3.png',448,420,5.5,'Nothing changes until you allow it','You see the exact SQL, the database and the access mode first.',x=522,w=464)
full('09',295.4,311.8,5,'517 rows updated','16 s, sped up')
card('10','e2.png',138,312,5,'Then it checks its own work','517 marked, one paid refund left for each reference, and the SQL to undo it.')
open('ed/l.txt','w').write(''.join(f"file '{i:02d}.mp4'\n" for i in range(1,11)))
sh('ffmpeg','-loglevel','error','-y','-f','concat','-i','ed/l.txt','-c:v','libx264','-crf','24','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','-an','refund.mp4')
sh('ffmpeg','-loglevel','error','-y','-i','refund.mp4','-vf','fps=1/1.6,scale=720:-1,tile=5x6','-frames:v','1','sheet.png')

sh('ffmpeg','-loglevel','error','-y','-i','refund.mp4','-vf','fps=6,scale=900:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','refund.gif')

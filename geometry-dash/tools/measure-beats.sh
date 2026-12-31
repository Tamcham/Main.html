# Paste into the Terminal of the Mac that has the song in Jukebox. Only reads: prints every kick, snare and hat with its time (2 ms steps) and copies the text
python3 - <<'E' 2>&1 | tee /dev/tty | pbcopy
import os,json,wave,array,math,subprocess,shutil
J=os.path.expanduser('~/Library/Application Support/GeometryDash/geode/mods/fleym.nongd/');R=16000
print('GRISTLE-BEATS, Moment',flush=True)
j=json.load(open(J+'manifest/945695.json'))
print('Aktiv:',', '.join(x['name'] for x in [j['default']]+j['locals']+j['youtube']+j['hosted'] if x['unique_id']==j['active']))
p=J+'nongs/song-file-hub-index-64f54c6ceba5efcdadf78b01.mp3';b=open(p,'rb').read();i=0;f=[]
if b[:3]==b'ID3': i=10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9])
while i+4<len(b):
  v=b[i+1]>>3&3;k=b[i+2]>>4;s=b[i+2]>>2&3
  if b[i]<255 or b[i+1]<224 or v==1 or k in(0,15) or s==3: break
  o=v==3;sr=[44100,48000,32000][s]>>(0 if o else 1 if v==2 else 2);kb=([0,32,40,48,56,64,80,96,112,128,160,192,224,256,320] if o else [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160])[k]
  f.append((i,kb));i+=(144000 if o else 72000)*kb//sr+(b[i+2]>>1&1)
h=b[f[0][0]:f[1][0]];x=max(h.find(b'Xing'),h.find(b'Info'));sp=(1152 if o else 576)/sr;T=len(f)*sp;K=[k for _,k in f]
print('MP3',h[x:x+4] if x>0 else '-',len(f),sr,min(K),max(K),'%.3f'%T,'Delay',(h[x+141]<<4|h[x+142]>>4) if x>0 and len(h)>x+143 else '-')
at=lambda y:sum(1 for a,_ in f if a<y)*sp;a0=f[0][0];n=i-a0
for t in (34,63):
  q=t/T*100;c=h[x+16:x+116];m=int(q);u=(c[m]+(c[min(99,m+1)]-c[m])*(q-m))/256 if x>0 and h[x+7]&4 else 0
  print('Sprung',t,'%.3f %.3f'%(at(a0+u*n),at(a0+t/T*n)))
a='/tmp/gr%d.mp3'%os.getpid();w=a[:-3]+'wav';shutil.copy(p,a);subprocess.run(['afconvert','-f','WAVE','-d','LEI16@16000',a,w],check=True)
z=wave.open(w);c=z.getnchannels();d=array.array('h',z.readframes(z.getnframes()));os.remove(a);os.remove(w);d=[sum(d[i:i+c])/c/32768 for i in range(0,len(d)-c+1,c)]
print('Laenge %.3f'%(len(d)/R));A=30*R;d=d[A:int(104.5*R)]
def lp(x,g):
  g=1-math.exp(-2*math.pi*g/R);y=0;r=[]
  for s in x: y+=g*(s-y);r.append(y)
  return r
sub=lambda x,y:[a-b for a,b in zip(x,y)]
l=lp(lp(d,130),130);m=lp(sub(d,lp(d,900)),2600);e=sub(d,lp(d,4500));e=sub(e,lp(e,4500));Z='0123456789abcdefghijklmnopqrstuvwxyz'
for name,x in (('K',l),('S',m),('H',e)):
  E=[sum(s*s for s in x[i:i+32]) for i in range(0,len(x)-31,32)];g=sorted(E)[int(len(E)*.97)]*.02+1e-9;P=[0]
  for v in E: P.append(P[-1]+v)
  D=[0]*12+[math.log((P[i+10]-P[i]+10*g)/(P[i]-P[i-12]+12*g)*1.2) for i in range(12,len(E)-10)];r='';y=0
  for i in range(500,len(D)-14):
    if D[i]>.55 and D[i]==max(D[i-13:i+14]):
      while i-y>1295: r+='zz0';y+=1295
      r+=Z[(i-y)//36]+Z[(i-y)%36]+str(min(9,int(D[i]*2.5)));y=i
  print(name+':'+r)
print('ENDE')
E

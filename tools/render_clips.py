"""Original, data-drawn six-second silent observation clips. Not real footage.
Rebuild: python render_clips.py (Pillow and ffmpeg; Japanese font via RIKA_FONT).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math, os, subprocess, json, hashlib, base64, zipfile
OUT=Path(__file__).resolve().parent
W,H,FPS,DUR=480,270,15,6
FONT=os.getenv('RIKA_FONT','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
fonts={n:ImageFont.truetype(FONT,n,index=0) for n in [12,13,14,15,16,17,18,20,22,24]}
INK='#183d4b'; TEAL='#176577'; BG='#e9f4f5'; BLUE='#2b789f'; GOLD='#bc8b37'; RED='#a45539'; LINE='#b9d1d6'; LIGHT='#f9fdfd'
def text(d,xy,s,n=16,color=INK,anchor='mm'):d.text(xy,s,font=fonts[n],fill=color,anchor=anchor)
def rect(d,xy,fill=LIGHT,outline=LINE,r=9,width=1):d.rounded_rectangle(xy,radius=r,fill=fill,outline=outline,width=width)
def arrow(d,a,b,color=TEAL,width=3):
 d.line([a,b],fill=color,width=width);ang=math.atan2(b[1]-a[1],b[0]-a[0]);d.polygon([b,(b[0]-9*math.cos(ang-.5),b[1]-9*math.sin(ang-.5)),(b[0]-9*math.cos(ang+.5),b[1]-9*math.sin(ang+.5))],fill=color)
def dashed(d,a,b,color=LINE,step=10):
 L=math.dist(a,b)
 if L==0:return
 for n in range(0,int(L),step):
  i=n/L;j=min(n+step*.55,L)/L;d.line([(a[0]+(b[0]-a[0])*i,a[1]+(b[1]-a[1])*i),(a[0]+(b[0]-a[0])*j,a[1]+(b[1]-a[1])*j)],fill=color,width=1)
def frame(title,sub):
 im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im);d.rectangle((0,0,W,39),fill=TEAL);text(d,(14,20),title,20,'white','lm');text(d,(W-12,20),'観察モデル',13,'white','rm');text(d,(W/2,252),sub,15);return im,d
def panels(d):
 for x in [12,246]:rect(d,(x,48,x+222,232))
def pendulum(t):
 im,d=frame('ふりこの長さをくらべよう','長いふりこほど、１往復に時間がかかる');panels(d)
 for x,L,col in [(123,.2,BLUE),(357,.8,GOLD)]:
  T=2*math.pi*math.sqrt(L/9.8);length=118*L/.8;px,py=x,80;ang=math.radians(10)*math.cos(2*math.pi*t/T);bx,by=px+length*math.sin(ang),py+length*math.cos(ang)
  d.line([(x-54,72),(x+54,72)],fill='#73929e',width=6);d.ellipse((x-4,py-4,x+4,py+4),fill=INK);dashed(d,(x,py),(x,py+length),LINE);d.line([(px,py),(bx,by)],fill=INK,width=2);d.ellipse((bx-10,by-10,bx+10,by+10),fill=col,outline=INK,width=1)
  text(d,(x,59),f'{round(L*100)} cm',16);text(d,(x,220),f'１往復 約{T:.2f}秒',14)
 text(d,(123,155),'同じおもり・振り幅',13);return im

def lever(t):
 im,d=frame('てこ：距離を変える','おもりの重さはそのまま。右の距離だけ変更');panels(d)
 # two fixed model states, reveal by moving right weight in the right panel; the tilt is schematic.
 p=max(0,min(1,(t-1.1)/1.6));p=p*p*(3-2*p)
 for x,dist,tilt,label in [(123,20,0,'つり合う'),(357,20-10*p,-.14*p,'左が下がる' if p>.9 else '右の位置を変える')]:
  y=142; scale=4.1;d.polygon([(x,y),(x-26,193),(x+26,193)],fill='#87aab3',outline=INK);d.rectangle((x-36,193,x+36,198),fill=INK)
  # left lower: positive screen y for negative x.
  co,si=math.cos(tilt),math.sin(tilt)
  def tr(v):return (x+v*co,y+v*si)
  d.line([tr(-91),tr(91)],fill='#997748',width=7);d.ellipse((x-4,y-4,x+4,y+4),fill=INK)
  for dx,m,c in [(-10,100,BLUE),(dist,50,GOLD)]:
   a,b=tr(dx*scale);d.line([(a,b),(a,b+11)],fill=INK,width=2);d.rectangle((a-13,b+11,a+13,b+11+(20 if m==100 else 14)),fill=c,outline=INK);text(d,(a,b-14),str(m)+'g',13)
  text(d,(x,62),'10cm と '+(str(int(round(dist)))+'cm'),15);text(d,(x,221),label,14)
 return im

def dissolution(t):
 im,d=frame('もののとけ方：水の量','同じ温度・ミョウバン60gでくらべる');panels(d)
 # Fixed equilibrium data from LabCore (40 C, 60 g). Animate only the reveal; no rate is implied.
 for x,water,val,res in [(123,50,11.9,48.1),(357,200,47.6,12.4)]:
  text(d,(x,63),f'水 {water}g',16); text(d,(x,83),'40℃・仮想モデル',13)
  left,right=x-47,x+47;bot=172;level=bot-(17+water*.25);rect(d,(left,95,right,bot),fill='white',outline='#7c9faa',r=4,width=2);d.rectangle((left+3,level,right-3,bot-3),fill='#abd9e6')
  # height of residue icon proportional to mass, not volume, deliberately not a measurement scale
  if t>=1.6:
   rh=5+res*.29;d.rounded_rectangle((left+5,bot-rh-4,right-5,bot-4),radius=3,fill='#f7f5e7',outline='#9b9a82');text(d,(x,192),f'とけた量 {val:g}g',15);text(d,(x,211),f'とけ残り {res:g}g',14)
  else:text(d,(x,196),'60g 加える設定',14)
 text(d,(240,236),'十分に時間がたった後の計算値（速さは表さない）',12);return im

def refraction(t):
 im,d=frame('光のまがり方をくらべよう','同じ入射角ではガラスの方が法線に近い');panels(d)
 for x,n,name,c in [(123,1.33,'水', '#d5edf6'),(357,1.50,'ガラス','#d8e9e0')]:
  y=132;ang=math.asin(math.sin(math.pi/4)/n);d.rectangle((x-100,y,x+100,207),fill=c);d.line([(x-100,y),(x+100,y)],fill='#6c97a5',width=2);dashed(d,(x,76),(x,206),'#8398a0',8)
  text(d,(x,60),'空気 → '+name,16);text(d,(x-76,118),'空気',13);text(d,(x-76,151),name,13)
  # incidence and refraction angles from normal; keep same 45-degree incidence.
  a=(x-55,y-55);b=(x,y);end=(x+math.tan(ang)*68,y+68);arrow(d,a,b,RED,3)
  q=max(0,min(1,(t-.6)/1.1));p=(x+(end[0]-x)*q,y+(end[1]-y)*q)
  if q>.02:arrow(d,b,p,RED,3)
  if q>.95:text(d,(x+5,220),f'屈折角 約{math.degrees(ang):.1f}°',14)
  else:text(d,(x,220),'入射角 45°',14)
 return im

def sound(t):
 im,d=frame('音の高さ：振動の回数','同じ時間なら、高い音ほど振動の回数が多い');panels(d)
 for x,f,col in [(123,220,BLUE),(357,440,RED)]:
  text(d,(x,63),str(f)+' Hz',18);text(d,(x,87),'ひくい音' if f==220 else 'たかい音',15)
  a,b=x-97,x+97;mid=145;d.line([(a,mid),(b,mid)],fill=LINE,width=1)
  # Time-domain pressure wave over 1/110 s, two/four cycles; slowed phase display.
  points=[(a+i,mid-30*math.sin(2*math.pi*(f/110*i/(b-a)-t*.6))) for i in range(b-a+1)];d.line(points,fill=col,width=3)
  text(d,(x,198),f'約9.1msに {f//110}回',14);text(d,(x,218),'時間波形・ゆっくり表示',12)
 return im
CLIPS={'pendulum':pendulum,'lever':lever,'dissolution':dissolution,'refraction':refraction,'sound':sound}
meta=[]
for id,fn in CLIPS.items():
 p=OUT/(id+'.mp4');cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf','31','-pix_fmt','yuv420p','-movflags','+faststart',str(p)]
 proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 for i in range(FPS*DUR):proc.stdin.write(fn(i/FPS).tobytes())
 proc.stdin.close();assert proc.wait()==0
 # the first frame is a representative static illustration for users who do not play the clip
 poster=OUT/(id+'.webp');fn(3.8 if id!='pendulum' else 0).save(poster,'WEBP',quality=82,method=6)
 for file in [p,poster]:
  b=file.read_bytes();meta.append(dict(id=id,path='assets/clips/'+file.name,bytes=len(b),sha=hashlib.sha1(('blob '+str(len(b))+'\0').encode()+b).hexdigest(),width=W,height=H,duration=DUR if file.suffix=='.mp4' else None,base64=base64.b64encode(b).decode()))
(OUT/'manifest.json').write_text(json.dumps([{k:v for k,v in x.items() if k!='base64'} for x in meta],ensure_ascii=False,indent=2))
# Separate transfer files, split into short lines to preserve byte fidelity.
for id in CLIPS:
 (OUT/(id+'-transfer.md')).write_text('\n'.join('ENTRY '+json.dumps({k:v for k,v in e.items() if k!='base64'})+'\n'+'\n'.join(e['base64'][i:i+192] for i in range(0,len(e['base64']),192))+'\nEND' for e in meta if e['id']==id))
with zipfile.ZipFile(OUT/'rika-lab-clips-v025.zip','w',zipfile.ZIP_DEFLATED) as z:
 for e in meta:z.write(OUT/Path(e['path']).name,e['path'])
 z.write(__file__,'render_clips.py');z.write(OUT/'manifest.json','manifest.json')
print([(e['path'],e['bytes'],e['sha']) for e in meta])

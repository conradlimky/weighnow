"""Builds one shop: blender -b --factory-startup -P art/shops.py -- <shop> [--look] [--quick] [--detail]
Shops: yangguofu gongyuan zhangliang yochi sogurt yogeek ahcai ocd piaoxiang. Looks are taken from public photos of each outlet."""
import os, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *

def yangguofu(): # Bugis+: open front, orange fascia, blond timber, orange booths, yellow bamboo lanterns
    OR=mat('or','#e4581c','#ea6522',5); ORD=mat('ord','#cf4a14'); OAKP=mat('oakp','#d9ab72','#e6be88',4,(5,5,1)); GREY=mat('grey','#b3aea7','#c2bdb5',2.4,brick=(1.2,1.2,.006,'#8f8a83',(0,0,0))); CEIL=mat('ceil','#e8e1d6'); DARK=mat('dark','#3a3430','#453e39',4); SLAT=mat('slat','#7a5537','#8d6543',5,(1,9,1)); TOP=mat('top','#e3b97f','#efcb97',5,(1,8,1)); PALE=mat('pale','#f3e4cc')
    shell(GREY,OAKP,OAKP,DARK,CEIL,'#8d8a87')
    use('room')
    for i in range(17): y=.5+i*.55; lohi((X-.012,y-.004,0),(X,y+.004,H),SLAT); lohi((-X,y-.004,0),(-X+.012,y+.004,H),SLAT)
    lohi((-X,0,0),(-X+.03,Y1,.10),SLAT); lohi((X-.03,0,0),(X,Y1,.10),SLAT)
    # dark raft of timber slats floating under the ceiling
    for i in range(22): y=1.1+i*.31; lohi((-1.5,y,3.02),(1.9,y+.07,3.16),SLAT)
    for a,b in (((-1.56,1.0),(-1.5,7.9)),((1.9,1.0),(1.96,7.9))): lohi((*a,3.0),(*b,3.2),SLAT); lohi((a[0],a[1],3.2),(b[0],b[1],H),DARK)
    lohi((-1.5,1.0,3.24),(1.9,7.9,3.29),DARK); spots([(x,y) for x in (-3.4,3.2) for y in (1.4,3.4,5.4,7.4)]+[(-1,8.5),(1.4,8.5)])
    # shop front: orange band with a woven key pattern
    lohi((-7,-.22,2.58),(7,0,H+.55),OR); lohi((-7,-.25,2.54),(7,-.0,2.60),ORD)
    use('detail')
    for i in range(58):
        for j in range(5):
            x=-6.9+i*.24+(.12 if j%2 else 0); z=2.72+j*.24
            if -4.5<x<4.5: continue
            tube([(x-.08,-.222,z),(x,-.222,z+.08),(x+.08,-.222,z),(x,-.222,z-.08),(x-.05,-.222,z-.03)],.007,ORD,4)
    use('room')
    for s in (-1,1): lohi((s*4.1,-.2,0),(s*7,0,2.56),OAKP)
    # low orange wall with the logo, and timber booths behind it
    use('props'); BX0,BX1=-.55,1.05
    lohi((BX0-.06,1.45,0),(BX1+.06,1.57,1.12),OR); lohi((BX0-.08,1.43,1.12),(BX1+.08,1.59,1.17),TOP)
    for y0 in (1.57,4.02):
        lohi((BX0,y0,0),(BX1,y0+.46,.30),OAKP); lohi((BX0,y0+.02,.30),(BX1,y0+.50,.46),OR,bev=.03); lohi((BX0,y0,.46),(BX1,y0+.10,.98),OR,bev=.03)
        table((BX0+BX1)/2,y0+1.03,1.45,.66,TOP)
        lohi((BX0,y0+1.6,0),(BX1,y0+2.06,.30),OAKP); lohi((BX0,y0+1.56,.30),(BX1,y0+2.04,.46),OR,bev=.03); lohi((BX0,y0+1.96,.46),(BX1,y0+2.06,.98),OR,bev=.03); lohi((BX0-.06,y0+2.06,0),(BX1+.06,y0+2.18,1.24),OAKP); lohi((BX0-.08,y0+2.04,1.24),(BX1+.08,y0+2.20,1.28),TOP)
    lohi((BX0-.06,3.75,0),(BX1+.06,4.02,1.24),OAKP); solid(BX0-.1,BX1+.1,1.4,6.2)
    # bench down the left wall, tables and spindle chairs
    lohi((-X+.03,1.3,0),(-X+.55,8.0,.30),OAKP); lohi((-X+.03,1.3,.30),(-X+.62,8.0,.46),OR,bev=.03)
    for i in range(11): lohi((-X+.02,1.3+i*.609,.50),(-X+.14,1.3+i*.609+.60,1.02),OR,bev=.03)
    LT=[2.1,3.7,5.3,6.9]
    for y in LT: table(-3.45,y,.64,1.15,TOP); [hoop(-2.80,y+d,-PI/2+R.uniform(-.1,.1),TOP,OR) for d in (-.28,.28)]
    for y in (2.6,4.4,6.0): table(3.55,y,1.25,.75,TOP); [hoop(3.55+dx,y+d*.62,(0 if d>0 else PI)+R.uniform(-.1,.1),TOP,OR) for dx in (-.3,.3) for d in (-1,1)]
    solid(-4.6,-2.5,1.2,8.0); solid(2.6,4.6,1.7,6.95); solid(-7,-4.0,-.1,.4); solid(4.0,7,-.1,.4); wall(-7,-4.05,0,2.62,-.28,.1); wall(4.05,7,0,2.62,-.28,.1); wall(-7,7,2.5,4,-.36,.1)
    # round woven discs on the left wall, a pale relief panel with the name on the right wall
    use('detail')
    for y,z,r in ((2.0,1.95,.30),(3.2,2.15,.22),(6.2,2.1,.24),(7.3,1.95,.30)):
        for k in range(4): tube([(-X+.03,y+cos(a)*r*(1-k*.22),z+sin(a)*r*(1-k*.22)) for a in [i/24*2*PI for i in range(25)]],.012,(TOP,SLAT)[k%2],5)
        for k in range(10): a=k/10*PI; tube([(-X+.03,y-cos(a)*r,z-sin(a)*r),(-X+.03,y+cos(a)*r,z+sin(a)*r)],.006,SLAT,4)
    use('props'); lohi((X-.05,2.9,1.35),(X,6.1,2.35),PALE,bev=.01); lohi((X-.07,2.85,1.30),(X-.01,6.15,1.35),TOP)
    use('detail')
    for k in range(5):
        m=mat('hill%d'%k,('#f0c79a','#eeb27a','#e89a58','#e48444','#de6c2c')[k]); n=26; z0=1.95-.13*k; V=[]
        for i in range(n+1): y=2.95+3.1*i/n; V+=[(X-.053-.002*k,y,1.36),(X-.053-.002*k,y,z0+.10*sin(i*.45+k*1.7)+.05*sin(i*1.1+k))]
        mesh(V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],m)
    # yellow bamboo lanterns
    BAM=mat('bam','#f2b90f'); LIT=mat('lit','#ffd66a',emit=3)
    LP=[(-3.45,y,2.28) for y in LT]+[(3.55,y,2.28) for y in (2.6,4.4,6.0)]+[(.25,2.6,2.45),(.25,5.05,2.45)]
    for x,y,z in LP:
        tube([(x,y,H),(x,y,z+.2)],.005,BLK,4)
        for k in range(12): a=k/12*2*PI; tube([(x+cos(a)*r,y+sin(a)*r,z+h) for r,h in ((.03,.20),(.10,.15),(.17,.02),(.15,-.08),(.08,-.14))],.005,BAM,4)
        for r,h in ((.10,.15),(.17,.02),(.15,-.08),(.08,-.14)): tube([(x+cos(a)*r,y+sin(a)*r,z+h) for a in [i/20*2*PI for i in range(21)]],.006,BAM,4)
        ell((x,y,z),(.055,.055,.07),LIT,sub=1); light('POINT',(x,y,z-.18),6,'#ffcf7e',(.05,))
    chiller(WHT,DARK,OR,WHT,mat('s_wh','#ffffff'),('LEAFY GREENS','TOFU & NOODLES','MEAT & EGGS','SEAFOOD'),[mat('tubc','#b4bdbd')]*4)
    weigh(OAKP,TOP,None,OR); use('signs'); W=mat('s_wh','#ffffff'); text('WEIGH HERE',.21,(3.42,Y1-.09,2.50),FR,W,.004); text('S$2.88 PER 100G',.135,(3.42,Y1-.09,2.24),FR,W,.004)
    use('room'); lohi((-X,Y1-.04,2.56),(X,Y1,H),OAKP); lohi((-X,Y1-.10,2.55),(2.4,Y1-.02,2.60),LEDW)
    S1=mat('souA','#c23b16','#e0682a',30); S2=mat('souB','#e8542c','#f28a52',30); B1=mat('bo','#e8681f'); B2=mat('bi','#f07a2e')
    for x,y,s in ((-3.60,2.1,S1),(-3.28,1.82,S2),(-3.28,3.98,S1),(-3.60,3.8,S2),(-.05,2.45,S1),(.55,2.75,S2),(.55,4.9,S1),(3.25,4.22,S2),(3.85,4.58,S1)): bowl(x,y,.755,B1,B2,s)
    for x,y,a,c,ps,ht,lf in ((-4.01,2.1,-PI/2,'#f3c23c','rest','bow',0),(-2.82,1.82,PI/2,'#6fb7e8','eat','mushroom',.025),(-2.82,3.98,PI/2,'#ef7fa2','cheer','beanie',.025),(-4.01,3.8,-PI/2,'#79c46a','eat','sprout',0),(-.05,1.93,0,'#ff9a4d','rest','chilli',0),(.55,3.27,PI,'#9a8df0','eat',None,0),(.55,4.38,0,'#4fc3b4','cheer','bow',0),(3.25,3.80,0,'#f58f7c','rest','mushroom',.025),(3.85,5.0,PI,'#5d9fe6','eat','sprout',.025)): person(x,y,a,c,ps,ht,lift=lf)
    person(2.93,9.56,PI,'#e4581c','wave','cap',True,.42); stack(CX0-.28,9.25,B1,B2)
    for x,y in ((-1.75,.45),(1.95,.45)): plant(x,y,DARK,1.25,150)
    solid(-1.95,-1.55,.2,.7); solid(1.75,2.15,.2,.7)
    brand('mark',-3.05,-.255,3.22,.72,raised=1); brand('latin',.35,-.255,3.47,3.9,raised=1); brand('han',.35,-.255,2.99,1.45,raised=1); brand('mark',.25,1.448,.80,.34); brand('han',.25,1.448,.42,.85); brand('latin',X-.065,4.5,2.12,2.3,'left')
    chiller_light(); sky(); common_lights('#ffe2bd')

def gongyuan(): # AMK Hub: hanging llama sign, slatted timber counter with menu screens, navy noren, pale floor
    PINE=mat('pine','#dcb182','#e8c69c',5,(1,1,8)); PINEX=mat('pinex','#dcb182','#e8c69c',5,(8,1,1)); PINEY=mat('piney','#d8ab7a','#e6c296',5,(1,8,1)); PEACH=mat('peach','#e9c5a5'); NAVY=mat('navy','#1d2740'); SLATE=mat('slate','#3a4048','#454c55',5); TILE=mat('tile','#d9d3ca','#e6e1d9',2.2,brick=(1.2,.6,.005,'#b3aca2',(0,0,0))); CEIL=mat('ceilg','#d7cbbb'); TOP=mat('topg','#e2b988','#efcfa4',5,(8,1,1)); SEAT=mat('seatg','#e0bb8c'); WH=mat('whg','#f4f1ea')
    shell(TILE,SLATE,PEACH,SLATE,CEIL,'#b7b2aa','#96918a')
    use('room')
    for i in range(52): x=-X+.06+i*.172; lohi((x,.0,3.02+.10*sin(i*.28)),(x+.05,8.7,3.16+.10*sin(i*.28)),PINEY)
    lohi((-X,0,0),(-X+.03,Y1,.95),PINE); lohi((-X,0,.95),(-X+.05,Y1,.99),PINEY); lohi((X-.03,0,0),(X,Y1,.10),PINEY)
    # shop front: timber brow with the boxed sign, slatted counter with two lit menus
    for i in range(62): x=-7+i*.2285; lohi((x,-.30,2.78),(x+.10,.0,H+.5),PINE)
    lohi((-7,-.22,2.80),(7,.02,H+.5),CEIL); lohi((-7,-.34,2.70),(7,.04,2.79),PINEX); lohi((-7,-.31,2.695),(7,-.27,2.705),LEDW)
    lohi((-3.55,-.46,2.86),(3.55,-.30,3.74),NAVY,bev=.01); 
    for a,b in (((-3.62,-.48,3.74),(3.62,-.28,3.80)),((-3.62,-.48,2.80),(3.62,-.28,2.86)),((-3.62,-.48,2.80),(-3.55,-.28,3.80)),((3.55,-.48,2.80),(3.62,-.28,3.80))): lohi(a,b,PINEX)
    for s in (-1,1): lohi((s*4.45,-.2,0),(s*7,0,2.72),PINE)
    use('props'); KX0,KX1=-4.35,-1.25; lohi((KX0,.15,.07),(KX1,.75,.98),PEACH); lohi((KX0-.05,.08,.98),(KX1+.05,.82,1.03),PINEX,bev=.01); lohi((KX0+.05,.2,0),(KX1-.05,.7,.07),BLK); lohi((KX0+.03,.16,.045),(KX1-.03,.20,.06),LEDW)
    for i in range(38): x=KX0+i*(KX1-KX0-.04)/37; lohi((x,.10,.08),(x+.045,.16,.98),PINE)
    SCR=mat('scr','#f2f6fb',emit=1.1)
    for x in (-3.65,-2.0): box((x,.34,1.18),(1.28,.05,.70),BLK,rot=(-.55,0,0),bev=.01); box((x,.315,1.185),(1.18,.02,.60),SCR,rot=(-.55,0,0))
    use('detail')
    for x0 in (-3.65,-2.0):
        for r in range(2):
            for k in range(4):
                M=Matrix.Translation((x0,.315,1.185))@Euler((-.55,0,0)).to_matrix().to_4x4(); c=M@Vector((-.40+k*.27,-.014,.12-r*.26)); SS=mat('mn%d'%((k+r*4)%6),('#b92d17','#d9a53c','#cf5f2a','#8aa845','#ecd9b0','#e8502c')[(k+r*4)%6]); V=[c]+[M@Vector((-.40+k*.27+cos(a)*.085,-.014,.12-r*.26+sin(a)*.05)) for a in [i/14*2*PI for i in range(14)]]; mesh(V,[(0,1+i,1+(i+1)%14) for i in range(14)],SS); box(M@Vector((-.40+k*.27,-.014,.035-r*.26)),(.16,.002,.016),BLK,rot=(-.55,0,0))
    for x in (-.85,.9,2.6,4.2): tube([(x,.42,0),(x,.42,.98)],.022,STEEL,8); lathe([(.001,0),(.14,0),(.14,.015),(.03,.03)],(x,.42,0),STEEL,14)
    for a,b in ((.9,2.6),(2.6,4.2)): tube([(a+(b-a)*t,.42,.92-.10*sin(t*PI)) for t in [i/8 for i in range(9)]],.016,NAVY,6)
    solid(-4.6,-1.15,.0,.9); solid(-7,-4.35,-.1,.4); solid(4.35,7,-.1,.4); solid(.8,4.4,.36,.48); wall(-7,-4.4,0,2.8,-.28,.1); wall(4.4,7,0,2.8,-.28,.1); wall(-7,7,2.62,4,-.5,.1)
    # loose timber tables with ladder-back chairs
    T4=[(-3.45,2.2),(-3.45,5.3),(-3.45,7.0),(-1.0,3.0),(-1.0,5.2),(3.35,2.2),(3.35,4.1),(3.35,6.0)]
    for x,y in T4:
        if x<-2: table(x,y,.80,1.15,TOP,PINE,4); [ladder(x+s*.68,y+d,PI/2*-s+R.uniform(-.1,.1),PINE,SEAT) for d in (-.28,.28) for s in ((-1,1))]
        elif x<0: table(x,y,.75,.75,TOP,PINE,4); [ladder(x,y+s*.66,0 if s>0 else PI,PINE,SEAT) for s in (-1,1)]
        else: table(x,y,1.5,.75,TOP,PINE,4); [ladder(x+d,y+s*.66,(0 if s>0 else PI)+R.uniform(-.1,.1),PINE,SEAT) for d in (-.36,.36) for s in (-1,1)]
    solid(-4.6,-2.5,1.45,7.75); solid(-1.5,-.5,2.1,6.1); solid(2.45,4.6,1.2,6.9)
    # white line drawing of the llama mountain on the slate wall
    use('detail'); LN=mat('ln','#eef0ee'); lx=-X+.012
    for k in range(9): tube([(lx,1.3+6.0*i/40,1.30+.05*k+(.55-.05*k)*abs(sin(i/40*PI*2.2+.12*k))**1.3+.02*sin(i*.9+k)) for i in range(41)],.006,LN,4)
    def llama(y,z,s):
        for P in ([(0,0),(0,.35),(-.05,.75),(-.02,.95),(.06,1.02),(.16,1.0),(.20,.92),(.30,.88),(.30,.80),(.17,.76),(.16,.55),(.30,.48),(.62,.46),(.74,.38),(.72,0)],[(.02,1.0),(0,1.14),(.06,1.04)],[(.12,1.02),(.13,1.15),(.17,1.01)],[(.16,0),(.16,.25)],[(.58,0),(.58,.25)]): tube([(lx+.004,y+a*s,z+b*s) for a,b in P],.011,LN,5)
        box((lx+.006,y+.13*s,z+.90*s),(.006,.13*s,.05*s),LN)
    llama(2.0,1.12,.95); llama(5.7,1.10,1.10); llama(4.0,1.12,.62)
    # lit bowl pictures on the peach wall
    for i in range(6):
        y=1.7+i*1.02; use('props'); lohi((X-.05,y-.30,1.65),(X,y+.30,2.25),WH,bev=.008); use('detail'); c=('#c63a1c','#e0a63a','#efe0b8','#86a83f','#e8562e','#b92d17')[i]
        for r,m,o in ((.235,BLK,.052),(.205,mat('pb%d'%i,c),.056)): V=[(X-o,y,1.95)]+[(X-o,y+cos(a)*r,1.95+sin(a)*r) for a in [j/28*2*PI for j in range(28)]]; mesh(V,[(0,1+(j+1)%28,1+j) for j in range(28)],m)
        for j in range(8): a=R.uniform(0,6.28); r=R.uniform(0,.15); ell((X-.06,y+cos(a)*r,1.95+sin(a)*r),(.004,.035,.028),R.choice((EGG,GRN,CRM,REDF)),sub=1)
        light('AREA',(X-.12,y,2.42),1.6,'#ffe9c8',(.05,.4),(0,math.radians(20),0))
    # navy noren hanging over the chiller
    for i in range(10):
        x=CX0+.30+i*.565; use('detail'); n=8; V=[]
        for a in range(n+1): t=a/n; V+=[(x+(t-.5)*.50,FY-.30+.02*sin(t*9+i),2.98),(x+(t-.5)*.50,FY-.30+.035*sin(t*9+i+.6),2.60)]
        mesh(V,[(2*a,2*a+2,2*a+3,2*a+1) for a in range(n)],NAVY,None,True); ell((x,FY-.335,2.79),(.11,.006,.07),WH,sub=2,cut=((0,0,.0),(0,0,1))); tube([(x-.11,FY-.34,2.79),(x+.11,FY-.34,2.79)],.008,REDF,5)
        for d in (-.05,.0,.05): tube([(x+d,FY-.34,2.82),(x+d+.015,FY-.34,2.85),(x+d,FY-.34,2.88)],.005,WH,4)
    tube([(CX0-.05,FY-.30,2.985),(CX1+.1,FY-.30,2.985)],.014,PINE,8)
    for x in (CX0+.1,(CX0+CX1)/2,CX1): tube([(x,FY-.30,2.98),(x,FY-.30,H)],.006,BLK,4)
    GREEN=mat('green','#4a8f3c'); chiller(GREEN,BLK,PINE,NAVY,mat('s_nv','#1d2740'),('VEGETABLES','TOFU & NOODLES','MEAT & EGGS','SEAFOOD'),[mat('tubk','#1d1c1e')]*4)
    weigh(PEACH,TOP,PINE,NAVY); use('signs'); W=mat('s_cr','#ffe3c2'); text('WEIGH HERE',.21,(3.42,Y1-.09,2.50),FR,W,.004); text('S$3.28 PER 100G',.135,(3.42,Y1-.09,2.24),FR,W,.004)
    for x,y in [(x,y) for x,y in T4]: use('detail'); globe(x,y,2.35,.13)
    for x,y in T4: light('POINT',(x,y,2.14),5,'#ffdca8',(.06,))
    K=mat('bk','#19181a'); S1=mat('souA','#b8391a','#d8601f',30); S2=mat('souC','#eedcb0','#f6ead0',30); S3=mat('souB','#e8542c','#f28a52',30)
    for x,y,s in ((-3.62,2.48,S1),(-3.28,1.95,S2),(-1.0,2.82,S3),(-1.0,3.2,S1),(-1.0,5.0,S2),(3.0,2.02,S1),(3.7,2.4,S3),(3.0,4.28,S2),(3.7,3.92,S1),(-3.28,7.25,S3)): bowl(x,y,.755,K,K,s)
    for x,y,a,c,ps,ht in ((-4.11,2.48,-PI/2,'#f7b03a','eat','beanie'),(-2.79,1.92,PI/2,'#ef7fa2','rest','bow'),(-1.0,2.36,0,'#66a6f0','cheer','sprout'),(-1.0,3.64,PI,'#f58f7c','eat','mushroom'),(-1.0,4.56,0,'#79c46a','rest',None),(2.99,1.56,0,'#b28df2','eat','chilli'),(3.71,2.84,PI,'#4fc3c7','rest','bow'),(2.99,4.74,PI,'#ffd23f','cheer','beanie'),(3.71,3.46,0,'#ff9a4d','eat',None),(-2.79,7.28,PI/2,'#58bd86','eat','mushroom')): person(x,y,a,c,ps,ht,lift=.015)
    person(2.93,9.56,PI,'#2b3a63','wave','cap',True,.42); stack(CX0-.28,9.25,K,K)
    spots([(x,y) for x in (-2.2,1.2) for y in (1.4,4.2,7.0)],3.0)
    brand('badge',-2.75,-.475,3.30,.82,raised=1); brand('han',.45,-.475,3.40,2.8,raised=1); brand('latin',.45,-.475,2.94,2.8,raised=1); brand('badge',X-.02,7.65,1.95,.95,'left')
    chiller_light(); sky(1.0); common_lights('#ffe6c6',1.05)

def zhangliang(): # Bugis Junction: black stone front, glass, orange ceiling ribbon, marble tables, plants. The chiller runs down the right wall, as in the
    # chain's own interior photos (Rendezvous); no Bugis interior shot shows it, so this follows the chain.
    ST=mat('st','#17171a','#26262b',7); WOODF=mat('woodf','#b98a5e','#c99b6e',4,(1.2,9,1),brick=(.18,2.0,.003,'#8e673f',(0,0,0))); OR=mat('or','#f05a1e','#f4672c',3); WALLW=mat('wallw','#f3eee6'); CEIL=mat('ceilz','#efebe4'); GLOW=mat('glow','#ffb04a',emit=7); MARB=mat('marb','#f4f2ee','#dcd9d6',3); BRK=mat('brk','#2b2a2b','#38363a',6,brick=(.42,.21,.006,'#111111',(PI/2,0,0))); GREYC=mat('greyc','#a7a49b','#b5b2a8',8); LEG=mat('leg','#2a2624'); SHELF=mat('shelf','#e6cfa8','#f0ddbd',5,(1,9,1)); RED=mat('redz','#c8321c')
    shell(WOODF,WALLW,WALLW,BRK,CEIL,'#6f6e70','#4c4b4d')
    use('room')
    # ceiling: a lower orange plane with a glowing edge that bends down the room
    for a,b in (((-X,0.2),(-1.2,8.2)),): lohi((*a,2.98),(*b,3.10),OR); lohi((b[0]-.02,a[1],2.94),(b[0]+.10,b[1],3.00),WALLW); lohi((b[0]+.10,a[1],2.96),(b[0]+.13,b[1],2.99),GLOW)
    lohi((-1.2,7.3,2.98),(X,8.2,3.10),OR); lohi((-1.07,7.27,2.96),(X,7.30,2.99),GLOW)
    use('props')
    for x0 in (.4,2.2):
        for j in range(5): lohi((x0+j*.18,1.0,3.18),(x0+j*.18+.03,6.6,3.28),LEG)
    # shop front: stone wall with the big sign, glass doors, black mullions
    use('room'); lohi((-7,-.24,0),(-1.35,.0,H+.5),ST); lohi((-1.35,-.24,2.62),(7,.0,H+.5),ST); lohi((-7,-.26,0),(-1.35,-.23,.10),BLK)
    for x in (1.45,2.85,4.25): lohi((x-.035,-.14,0),(x+.035,-.04,2.62),BLK)
    lohi((1.45,-.14,0),(4.45,-.04,.10),BLK); lohi((1.45,-.12,1.02),(4.45,-.06,1.07),BLK); lohi((4.45,-.2,0),(7,0,2.62),ST); lohi((-1.35,-.16,0),(-1.28,0,2.62),BLK)
    lohi((-X,.0,0),(-1.30,.06,H),WALLW)
    solid(-7,-1.2,-.2,.04); solid(1.38,7,-.2,.0); solid(-1.26,-1.18,-1.1,0); solid(1.36,1.44,-1.1,0); wall(-7,-1.3,0,H,-.28,.1); wall(4.45,7,0,2.62,-.2,.1); wall(-7,7,2.6,4,-.3,.1)
    for s in (-1,1): use('props'); lohi((s*.0+(-1.24 if s<0 else 1.38),-1.10,0),((-1.20 if s<0 else 1.42),-.06,2.35),BLK); 
    # long marble tables
    for x,y,w in ((-3.45,1.9,2),(-3.45,3.6,2),(-3.45,5.3,2),(-3.45,7.0,2)): table(x,y,.80,1.25,MARB,LEG); [shellchair(x+s*.70,y+d,PI/2*-s,GREYC,LEG) for d in (-.30,.30) for s in (-1,1)]
    for y in (1.75,3.65,5.55): table(.35,y,2.0,.75,MARB,LEG); [shellchair(.35+dx,y+s*.62,0 if s>0 else PI,GREYC,LEG) for dx in (-.62,0,.62) for s in (-1,1)]
    solid(-4.6,-2.5,1.2,7.75); solid(-.75,1.45,.75,6.6)
    use('props')
    for y in (1.9,3.6,7.0): lohi((-X,y-.32,1.45),(-X+.04,y+.32,2.35),LEG,bev=.006)
    use('detail')
    for y,c in ((1.9,'#f05a1e'),(3.6,'#d9a53c'),(7.0,'#c8321c')):
        M8=8; V=[(-X+.045,y,1.9)]+[(-X+.045,y+cos(a)*.24,1.9+sin(a)*.24) for a in [(i+.5)/M8*2*PI for i in range(M8)]]; mesh(V,[(0,1+i,1+(i+1)%M8) for i in range(M8)],OR); V=[(-X+.049,y,1.9)]+[(-X+.049,y+cos(a)*.20,1.9+sin(a)*.20) for a in [(i+.5)/M8*2*PI for i in range(M8)]]; mesh(V,[(0,1+i,1+(i+1)%M8) for i in range(M8)],mat('zs'+c,c))
        for j in range(11): a=R.uniform(0,6.28); r=R.uniform(0,.15); ell((-X+.052,y+cos(a)*r,1.9+sin(a)*r),(.004,.035,.028),R.choice((EGG,GRN,CRM,REDF)),sub=1)
    XW,YW=X-1.05,4.3; CM=(CX0+CX1)/2; FRM=dict(x=XW,z=-YW,yaw=-PI/2)
    framed(lambda:chiller(STEEL,BLK,RED,WHT,mat('s_wh','#ffffff'),('SEAFOOD','MEAT & EGGS','TOFU & NOODLES','VEGETABLES'),[mat('tubs','#a9b0b3')]*4),bayM(FRM)@Matrix.Translation((-CM,0,0)))
    LAYOUT['bays']=[dict(x=XW,z=-(YW-(1.5-b)*BAY),yaw=-PI/2) for b in range(4)]; solid(XW-.3,X,YW-2.95,YW+2.95)
    light('AREA',(XW+.12,YW,2.06),40,'#f3f8ff',(.08,5.6),(0,math.radians(-18),0)); light('AREA',(XW-.5,YW,2.5),42,'#fff8ee',(.2,5.6),(0,math.radians(-48),0))
    # the back wall: two glass drinks fridges and a sauce counter
    use('props')
    for x in (-3.9,-3.05): lohi((x-.4,Y1-.7,0),(x+.4,Y1,2.05),BLK); lohi((x-.36,Y1-.72,.12),(x+.36,Y1-.70,1.95),mat('frg','#cfe8ff',emit=1.4)); [lohi((x-.34,Y1-.69,z_),(x+.34,Y1-.1,z_+.02),STEEL) for z_ in (.5,.9,1.3,1.7)]
    lohi((-2.5,Y1-.55,0),(1.9,Y1,.9),BLK); lohi((-2.53,Y1-.58,.9),(1.93,Y1,.95),MARB,bev=.01); solid(-4.6,2.1,8.6,10)
    weigh(OR,MARB,None,BLK); use('signs'); W=mat('s_wh','#ffffff'); text('WEIGH HERE',.21,(3.42,Y1-.09,2.50),FR,W,.004); text('S$2.98 PER 100G',.135,(3.42,Y1-.09,2.24),FR,mat('s_or','#ff7a3a'),.004)
    OUTB=mat('zo','#1d1b1c'); INB=mat('zi','#f0611f'); S1=mat('souA','#c8461c','#e8843a',30); S2=mat('souB','#e8542c','#f28a52',30); S3=mat('souM','#d9b581','#c79c64',30)
    for x,y,s in ((-3.62,1.62,S1),(-3.28,2.2,S2),(-3.28,3.3,S3),(-3.62,3.9,S1),(-.27,1.58,S1),(.35,1.92,S3),(.97,1.58,S2),(-.27,3.82,S2),(.35,3.48,S1),(.97,5.38,S3),(-3.62,7.3,S2)): bowl(x,y,.755,OUTB,INB,s,14)
    for x,y,a,c,ps,ht in ((-4.13,1.6,-PI/2,'#ff7aa0','eat','bow'),(-2.77,2.2,PI/2,'#62b4ee','rest','beanie'),(-2.77,3.3,PI/2,'#f7c23c','cheer','sprout'),(-4.13,3.9,-PI/2,'#7ac46c','eat','mushroom'),(-.27,1.16,0,'#a58df0','rest','beanie'),(.35,2.34,PI,'#ff9a4d','eat',None),(.97,1.16,0,'#4fc3b4','cheer','bow'),(-.27,4.24,PI,'#ef6f5a','eat','chilli'),(.35,3.06,0,'#e7e2d8','rest','mushroom'),(.97,4.96,0,'#66a6f0','eat','sprout'),(-4.13,7.3,-PI/2,'#f2a6c0','rest',None)): person(x,y,a,c,ps,ht,lift=.04)
    person(2.93,9.56,PI,'#2d292b','wave','cap',True,.42); stack(XW+.3,YW-3.25,OUTB,INB,14)
    plant(-1.75,-.62,WHT,1.75,260,.30,.24,.48); plant(4.0,.6,WHT,1.6,220,.28,.2,.4)
    spots([(x,y) for x in (-3.4,-2.0) for y in (1.4,3.4,5.4,7.2)],2.98); spots([(x,y) for x in (1.8,4.0) for y in (1.4,3.4,5.4)]+[(-.2,2.4),(-.2,5.0)])
    brand('mark',-3.85,-.265,2.10,1.15,raised=1); brand('han',-3.85,-.265,1.22,2.5,raised=1); brand('latin',-3.85,-.265,.92,2.5); brand('han',2.1,-.265,3.16,2.4,raised=1); brand('mark',-.35,Y1-.02,2.88,.40); brand('han',.95,Y1-.02,2.90,1.7)
    light('AREA',(-1.1,4.2,2.93),30,'#ff9a4a',(.10,7.5),(0,math.radians(-20),0)); light('AREA',(-5.0,-1.6,3.4),70,'#ffffff',(3,.4),(math.radians(40),0,0))
    sky(1.0,'#e6eef5'); common_lights('#fff0dc',1.05)

def wave_tiles(a,b,pos,w=.066,h=.088,amp=.020,skip=(),at=None):
    """Two-colour tiles whose side edges ripple, like the wall round Yo-Chi's machines. pos(u,v) gives the place."""
    use('detail'); u0,u1,v0,v1=at; nu,nv=round((u1-u0)/w),round((v1-v0)/h); S=4; Vv=[];Fv=[]
    off=lambda j,t:amp*sin(t*PI)*(1 if j%2 else -1)
    for j in range(nv):
        for i in range(nu):
            if (i+j)%2: continue
            x=u0+i*w; z=v0+j*h
            if any(x+w/2>s[0] and x+w/2<s[1] and z+h/2>s[2] and z+h/2<s[3] for s in skip): continue
            k=len(Vv)
            for q in range(S+1): t=q/S; o=off(j,t); Vv+=[pos(max(u0,x+o),z+t*h),pos(min(u1,x+w+o),z+t*h)]
            Fv+=[(k+2*q,k+2*q+1,k+2*q+3,k+2*q+2) for q in range(S)]
    mesh(Vv,Fv,a)

def yochi(): # Orchard Central: concrete brow with the big lit name, pale timber, mural, rippled tiles, globe lamps. A long room: the island runs most of it.
    CON=mat('con','#8f8f8e','#a3a2a0',3); FLR=mat('flr','#d3a56c','#e0b780',3,(9,1.2,1),brick=(2.0,.16,.003,'#b38653',(0,0,0))); CREAM=mat('creamy','#ead9c4'); CEIL=mat('ceily','#efe4d4'); TIM=mat('tim','#cf9d68','#deb181',5,(9,9,1)); TIMY=mat('timy','#cf9d68','#deb181',5,(1,9,1)); TOP=mat('topy','#d9aa74','#e7c193',5,(6,1,1)); BR=mat('brown','#8c3f1f'); CR=mat('crt','#f6ece0'); STONE=mat('stoney','#ddd8d0','#c4beb5',2.5); W=mat('why','#ebe7e0')
    shell(FLR,CREAM,CREAM,STONE,CEIL,'#7f7d7a','#605e5b')
    use('room'); lohi((-X,0,0),(-X+.03,Y1,.10),TIMY); lohi((X-.04,0,0),(X,Y1,1.0),TIM)
    # curved timber ceiling fold over the left
    n=14; V=[]
    for i in range(n+1): t=i/n; V+=[(-X+.02+2.3*t,.1,2.55+.70*sin(t*PI/2)),(-X+.02+2.3*t,Y1-.1,2.55+.70*sin(t*PI/2))]
    mesh(V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],TIMY,None,True); mesh([V[0],(V[0][0],.1,H),(V[-2][0],.1,H)]+[V[2*i] for i in range(n,0,-1)],[tuple(range(n+3))],TIM)
    wall(-X,-X+1.15,2.5,H+.1,.1,Y1); wall(-X+1.15,-X+2.3,2.95,H+.1,.1,Y1) # the camera stays under the fold
    # shop front: concrete brow and columns, open in the middle
    lohi((-7,-.34,2.62),(7,0,H+.62),CON); lohi((-7,-.36,2.58),(7,.0,2.63),BLK); lohi((-X+.2,-.32,2.57),(X-.2,-.28,2.585),LEDW)
    for s in (-1,1): lohi((s*(X-.25),-.34,0),(s*7,0,2.6),CON)
    solid(-7,-X+.35,-.1,.45); solid(X-.35,7,-.1,.45); wall(-7,-X+.3,0,2.7,-.4,.1); wall(X-.3,7,0,2.7,-.4,.1); wall(-7,7,2.52,4,-.42,.1)
    use('props'); lohi((-X+.45,-.95,2.78),(-X+1.75,-.87,3.10),W,bev=.03,seg=3) # blade sign
    # mural on the left wall, our own drawing in the spirit of theirs, twice along the long wall
    use('detail'); mx=-X+.012
    for oy in (0,7.0):
        def shape(P,c,o): k=len(P); mesh([(mx+o,y+oy,z) for y,z in P],[tuple(range(k))],mat('mu'+c,c))
        arc=lambda cy,cz,r,a0=0,a1=PI,n=20,s=1:[(cy+cos(a0+(a1-a0)*i/n)*r*s,cz+sin(a0+(a1-a0)*i/n)*r) for i in range(n+1)]
        shape([(1.0,1.06),(8.0,1.06),(8.0,2.52),(1.0,2.52)],'#f9dfae',0)
        for k,c in enumerate(('#ef5a3c','#f7a23b','#ffd65c','#7fc08a','#4f9fc4','#f9dfae')): shape(arc(2.35,1.42,1.02-k*.15),c,.002+k*.002)
        for cy,r,c,o in ((1.5,.55,'#4d9a67',.016),(3.4,.75,'#2f7d5d',.018),(5.0,.95,'#7fc08a',.020),(6.7,.8,'#4d9a67',.022),(7.5,.55,'#2f7d5d',.024)): shape(arc(cy,1.06,r,s=1.15),c,o) if r+1.06<2.5 else None
        shape(arc(6.3,2.02,.30,0,2*PI,24),'#ef5a3c',.010); shape(arc(6.3,2.02,.21,0,2*PI,24),'#f7a23b',.012)
        def heart(cy,cz,s,c,o): shape([(cy+s*.062*16*sin(t)**3/16*1.0,cz+s*.062*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16) for t in [i/28*2*PI for i in range(28)]],c,o)
        heart(4.3,1.95,5.2,'#f48aa6',.014); heart(4.3,1.95,3.4,'#fff3e0',.016); heart(4.3,1.95,1.9,'#ef5a3c',.018)
        for cy,z,s,c in ((3.5,1.12,.34,'#1f6b52'),(3.75,1.12,.26,'#2f8a68'),(5.6,1.12,.40,'#1f6b52'),(5.95,1.12,.30,'#2f8a68'),(7.15,1.12,.36,'#1f6b52')): [shape([(cy-s*.45*(1-q*.22),z+s*.5*q+.10),(cy+s*.45*(1-q*.22),z+s*.5*q+.10),(cy,z+s*.5*q+.10+s*.8)],c,.028+q*.002) for q in range(3)]
        for cy,cz,c in ((5.25,1.95,'#f48aa6'),(5.5,2.25,'#ffd65c'),(7.4,2.2,'#4f9fc4'),(3.45,2.3,'#4f9fc4'),(7.0,1.95,'#f48aa6')): [shape(arc(cy+cos(a)*.07,cz+sin(a)*.07,.05,0,2*PI,10),c,.030) for a in [i/5*2*PI for i in range(5)]]+[shape(arc(cy,cz,.04,0,2*PI,10),'#fff3e0',.034)]
        for cy in (1.85,6.05): shape(arc(cy,1.50,.15,0,2*PI,18),'#b9794a',.036); shape(arc(cy-.13,1.62,.06,0,2*PI,12),'#b9794a',.036); shape(arc(cy+.13,1.62,.06,0,2*PI,12),'#b9794a',.036); shape([(cy-.17,1.06),(cy+.17,1.06),(cy+.12,1.42),(cy-.12,1.42)],'#b9794a',.036); shape(arc(cy,1.45,.07,0,2*PI,14),'#f3d9b5',.040); [shape(arc(cy+d,1.54,.018,0,2*PI,8),'#2a1a12',.042) for d in (-.06,.06)]
    # cream bench along the mural, round tables, timber stools
    use('props'); BE=13.5; lohi((-X+.03,1.2,0),(-X+.58,BE,.34),TIM); lohi((-X+.03,1.2,.34),(-X+.62,BE,.46),W,bev=.035,seg=2)
    for k in range(3): lohi((-X+.03,1.2,.50+k*.16),(-X+.20-.02*k,BE,.655+k*.16),W,bev=.04,seg=2)
    LT=[2.3,4.1,5.9,7.7,9.5,11.3,13.0]
    for y in LT: round_table(-3.95,y,.40,TOP,TIM); [stool(-3.30,y+d,TIM) for d in (-.26,.26)]
    solid(-5.1,-3.05,1.2,BE)
    # right: round tables along the wall under globe lamps
    RT=[1.9,3.6,5.3,7.0,8.7,10.4,12.1]
    for yy in RT: round_table(4.1,yy,.40,TOP,TIM); [stool(x_,yy,TIM) for x_ in (3.45,4.7)]
    solid(3.2,5.1,1.4,12.6)
    for yy in RT: globe(4.1,yy,2.35,.17); light('POINT',(4.1,yy,2.12),4,'#ffe7c6',(.1,))
    SIL=mat('disco','#cfd5da','#8e979f',40,hard=True); globe(2.1,1.1,2.62,.20,SIL)
    light('POINT',(.1,1.0,2.5),6,'#ffe3c0',(.2,))
    GK=mat('koala','#a9a39c'); GW=mat('koalaw','#efe9e0'); GN=mat('koalan','#3a3330'); kx,ky=-2.6,.85
    for c,r,m in (((0,0,.48),(.27,.23,.36),GK),((0,-.10,.46),(.18,.15,.27),GW),((0,-.01,1.02),(.27,.24,.24),GK),((-.27,.02,1.18),(.13,.07,.13),GK),((.27,.02,1.18),(.13,.07,.13),GK),((-.27,-.035,1.17),(.085,.04,.085),GW),((.27,-.035,1.17),(.085,.04,.085),GW),((0,-.235,1.00),(.052,.045,.075),GN),((-.10,-.215,1.08),(.023,.02,.028),GN),((.10,-.215,1.08),(.023,.02,.028),GN),((-.13,-.08,.12),(.12,.17,.11),GK),((.13,-.08,.12),(.12,.17,.11),GK),((-.26,-.12,.62),(.085,.17,.09),GK),((.26,-.12,.62),(.085,.17,.09),GK)): ell((kx+c[0],ky+c[1],c[2]),r,m,sub=3)
    PINK=mat('pk','#f48aa6'); cup(kx,ky-.30,.60,W,PINK,(REDF,EGG),2.0); solid(kx-.38,kx+.38,ky-.40,ky+.32)
    # the buffet: every machine along the back wall, one strip of toppings down each side of the island, weigh and pay across its door end
    CF=1.9; buffet(CR,W,W,mat('mfc','#ebe7e0','#f4f1ec',4),TIM,W,W,ceil=2.0,cards=('','',''),ink=mat('s_tc','#8c3f1f'),back=True,strip=.38,ixe=1.6,ys=3.4,yn=11.6,cf=CF,pitch=1.0,cashiers=('#f6efe4','#ffd9c2','#f6efe4'),floor=mat('ifl_y','#d8c3a6','#e2cfb4',3))
    # inside the island: a trolley of spare toppings and someone topping up
    use('props'); TY=6.6; lohi((-.32,TY-.28,.12),(.32,TY+.28,.15),STEEL); lohi((-.32,TY-.28,.62),(.32,TY+.28,.65),STEEL)
    for x_ in (-.3,.3):
        for y_ in (TY-.26,TY+.26): lohi((x_-.012,y_-.012,.04),(x_+.012,y_+.012,.65),STEEL); lathe([(.001,0),(.035,.0),(.035,.04),(.001,.04)],(x_,y_,0),BLK,8)
    for k,c in enumerate(('#f48aa6','#ffd65c','#7fc08a','#3a2013')): lohi((-.27+k*.14,TY-.12,.65),(-.15+k*.14,TY+.12,.75),W,bev=.01); lohi((-.26+k*.14,TY-.11,.70),(-.16+k*.14,TY+.11,.752),mat('tr%d'%k,c))
    person(.2,9.9,PI/2,'#ffe7a8','wave','cap',True,.0)
    # SHARE THE CHI: fat letters standing along the top of the machine wall, in the mural's colours
    puffy('SHARE THE CHI',.9,Y1-.36,2.0,('#ef5a3c','#f7a23b','#f48aa6','#4f9fc4','#7fc08a'),F('Supplemental/Arial Rounded Bold.ttf'))
    light('AREA',(0,Y1-1.5,3.05),38,'#ffe2c4',(7.4,.4),(math.radians(52),0,0))
    # the price, hanging over the checkout
    use('props'); lohi((-1.05,CF+.30,2.30),(1.05,CF+.34,2.72),W,bev=.01); [tube([(x,CF+.32,2.72),(x,CF+.32,H)],.006,BLK,4) for x in (-.8,.8)]
    use('signs'); K=mat('s_bk','#1a1716'); text('WEIGH HERE',.17,(0,CF+.295,2.58),FR,K,.004); text('S$3.50 PER 100G',.11,(0,CF+.295,2.40),FR,K,.004)
    YG=[mat('yg%d'%i,c) for i,c in enumerate(('#fdf4e2','#ffc24a','#f7a7bb','#b9cf7d','#6a3550','#6b4028'))]; TT=(REDF,EGG,GRN,mat('choc','#3a2013'))
    for x,y in ((-4.08,2.2),(-3.8,2.5),(-3.82,5.75),(-4.08,6.05),(-3.8,9.4),(-4.05,11.2),(4.0,1.75),(4.25,2.05),(4.05,5.2),(4.2,8.6),(4.0,12.0)): cup(x,y,.755,W,R.choice(YG),TT)
    for x,y,a,c,ps,ht in ((-4.48,2.3,-PI/2,'#f48aa6','eat','bow'),(-3.36,2.66,PI/2,'#7fc08a','rest','sprout'),(-3.36,5.6,PI/2,'#f7a23b','cheer','beanie'),(-4.48,5.95,-PI/2,'#6fb7e8','eat','mushroom'),(-4.48,9.5,-PI/2,'#ef7f6a','eat',None),(-3.36,11.1,PI/2,'#b18be0','rest','bow'),
                          (3.48,1.9,-PI/2,'#ef7f6a','rest','sprout'),(4.68,1.9,PI/2,'#6fb7e8','eat','beanie'),(3.48,5.3,-PI/2,'#f7a7bb','eat',None),(4.68,8.7,PI/2,'#7fc08a','cheer','mushroom'),(3.48,12.1,-PI/2,'#f7a23b','eat','bow')): person(x,y,a,c,ps,ht)
    LAYOUT['table']=[-3.95,.755,-7.7] # the free table you sit at
    for y in (1.0,13.7): plant(-4.6,y,W,1.15,150)
    plant(4.55,.95,W,1.5,200,.26,.2,.4); solid(4.15,5.1,.6,1.3); solid(-5.1,-4.3,.7,1.2); solid(-5.1,-4.3,13.45,13.95)
    use('props')
    for cx in (-3.9,-3.6,3.6,3.9): [lathe([(.04,0),(.058,.07),(.062,.07),(.056,.066)],(cx,Y1-.85,.83+i*.018),W,16) for i in range(10)] # cups on the ledges either end of the machines
    spots([(x,y) for x in (-2.4,2.4) for y in (1.4,3.4,5.4,7.4,9.4,11.4)]+[(x,13.2) for x in (-3,-1,1,3)])
    brand('name',0,-.37,3.46,2.8,raised=1); brand('line',0,-.37,2.86,2.2,raised=1); brand('dark',-X+1.1,-.955,2.95,.86)
    sky(.8); common_lights('#fff0d8',.66)
    for y in (9.5,12.5): light('AREA',(-2.6,y,3.2),50,'#fff0d8',(1.8,3)); light('AREA',(3.5,y,3.2),40,'#fff0d8',(1.4,3))

def sogurt(): # One Holland Village #02-23/24, from Eatbook and HungryGoWhere opening photos: five machines evenly along the back wall in white lit bays on burl wood,
    # round cup holders between them, ten flavour lightboxes on pale pink slats above, a copper soffit. Two long terrazzo counters run parallel to it with a lane
    # between; the till closes the lane's far end. Terracotta walls with green-lined booth niches, timber benches, a deck outside the glass front.
    TER=mat('ter','#b4532f','#bf5d37',3); TERD=mat('terd','#8f3d22'); COP=mat('cop','#b5672f','#c97a3c',3,(1,5,1)); TILE=mat('stile','#ece7df','#d9d2c6',14,hard=False); BURL=mat('burl','#d9c3a0','#e8d6b6',9,(1,1,1)); GRNW=mat('grnw','#3f6e45','#4a7d50',4); CRE=mat('cre','#e9dcc5'); OAKT=mat('oakt','#d2a874','#e0bb8a',5,(6,1,1)); WHT_=mat('sw','#f6f4f0'); PUR=mat('pur','#c9b6ff',emit=.9); TZB=mat('tzb','#b9765a','#c88a6c',40,hard=False); SLAT=mat('slat','#ecd9d6','#f4e6e3',4,(1,1,1)); STG=mat('stg','#7d9a5a','#93ad70',30,hard=False); DUCT=mat('duct','#b9bcbf','#cfd2d4',3,(1,20,1)); CEIL=mat('sceil','#3b3a3c'); DECK=mat('deck','#a8825a','#b8946a',5,(1,9,1))
    PINK=mat('spk','#f3a6b5'); YEL=mat('sye','#f6c945'); BLU=mat('sbl','#6f8fd8'); MAR=mat('smr','#7a2a3a'); ORG=mat('sor','#ef7d3a'); BRN=mat('sbr','#6b4028')
    shell(TILE,TER,TER,SLAT,CEIL,'#a39c92','#837c73')
    use('room'); lohi((-X,0,-.04),(X,.12,.002),OAKT); lohi((-X,0,0),(-X+.03,Y1,.12),TERD); lohi((X-.03,0,0),(X,Y1,.12),TERD)
    # open ceiling: silver ducts, light wood beams; a copper soffit over the machines
    use('detail')
    for x in (-2.6,1.8): tube([(x,0,3.0),(x,Y1-1.5,3.0)],.16,DUCT,14)
    use('props')
    for x in (-3.8,-1.3,1.0,3.4): lohi((x-.07,0,2.92),(x+.07,Y1-1.6,2.98),OAKT)
    lohi((-X,Y1-1.6,2.98),(X,Y1,3.05),COP)
    # shop front: terracotta brow, two glass double doors, a checkerboard of colours between them
    use('room'); lohi((-7,-.24,2.6),(7,0,H+.55),TER); lohi((-7,-.27,2.56),(7,0,2.62),TERD)
    for s_ in (-1,1): lohi((s_*X,-.22,0),(s_*7,0,2.58),TER)
    use('props'); FRM=mat('sfrm','#2a2a2a'); C=(PINK,YEL,BLU,MAR,ORG,BRN)
    for x in (-X+.02,-3.8,-1.4,1.4,3.8,X-.02): lohi((x-.03,-.03,0),(x+.03,.03,2.6),FRM)
    lohi((-X,-.03,2.54),(X,.03,2.62),FRM); [lohi((a,-.03,1.05),(b,.03,1.09),FRM) for a,b in ((-X,-3.8),(3.8,X))]
    for r in range(3):
        for i in range(16): x_=(-3.8 if i<8 else -1.0)+i*.3; lohi((x_,-.02,r*.3),(x_+.3,.02,(r+1)*.3),C[(i+r*2)%6])
    for i in range(24): x_=(-3.8 if i<12 else -1.0)+i*.2; lohi((x_,-.02,2.0),(x_+.2,.02,2.54),C[(i*2+i//3)%6])
    for a,b in ((-3.8,-1.4),(1.4,3.8)): lohi((a,-.025,.9),(b,.025,.94),FRM); lohi((a,-.025,1.96),(b,.025,2.0),FRM)
    solid(-X,-1.4,-.06,.06); solid(1.4,X,-.06,.06); wall(-7,-X+.02,0,2.62,-.28,.1); wall(X-.02,7,0,2.62,-.28,.1); wall(-7,7,2.5,4,-.36,.1)
    # outside: the timber deck with steel tables and stools
    use('room'); lohi((-6.5,-2.6,0),(6.5,-.05,.05),DECK)
    STL=mat('sstl','#b8bcbf','#cfd3d6',3,(1,1,14))
    for tx in (-5.2,-3.1,3.1,5.2):
        use('props'); lohi((tx-.35,-1.65,.72),(tx+.35,-.95,.75),STL,bev=.006); lohi((tx-.03,-1.33,.05),(tx+.03,-1.27,.72),STL)
        for d in (-1,1): lathe([(.001,.44),(.17,.44),(.17,.46),(.001,.46)],(tx+d*.6,-1.3,0),STL,16); tube([(tx+d*.6,-1.3,.05),(tx+d*.6,-1.3,.44)],.02,STL,6)
        solid(tx-.85,tx+.85,-1.8,-.8)
    # left: a terracotta wall with two green-lined booth niches, a timber bench and small round tables in each
    NX=-X+1.2
    def block(y0,y1,side,holes):
        """A terracotta wall block 1.2 m deep against the side wall, with green-lined booth niches cut into it."""
        e=-X if side<0 else X; f=e-side*1.2; lo,hi=sorted((e,f)); use('room'); ys=[y0]+[v for a,b in holes for v in (a,b)]+[y1]
        for a,b in zip(ys[::2],ys[1::2]): lohi((lo,a,0),(hi,b,3.0),TER)
        for a,b in holes:
            lohi((lo,a,2.5),(hi,b,3.0),TER); bl,bh=sorted((e,e-side*.03)); lohi((bl,a,0),(bh,b,2.5),GRNW); lohi((lo,a,2.47),(hi,b,2.5),GRNW)
            for y in (a,b-.03): lohi((lo,y,0),(hi,y+.03,2.5),GRNW)
            use('props'); bx0,bx1=sorted((e-side*.03,e-side*.45)); lohi((bx0,a+.05,0),(bx1,b-.05,.44),OAKT,bev=.02); cx0,cx1=sorted((e-side*.03,e-side*.11)); lohi((cx0,a+.05,.44),(cx1,b-.05,.9),OAKT,bev=.02)
            for y in (a+.42,b-.42): round_table(e-side*.8,y,.22,OAKT,BLK); lathe([(.001,0),(.17,0),(.15,.44),(.001,.44)],(e-side*1.2,y,0),STG,16)
            use('room')
        solid(lo-(0 if side<0 else .3),hi+(.3 if side<0 else 0),y0,y1)
    block(.4,4.5,-1,((.6,2.2),(2.7,4.3))); block(.9,3.4,1,((1.1,3.2),))
    use('props'); lohi((X-.05,3.7,1.2),(X-.03,4.6,2.35),CRE,bev=.006)
    use('detail'); px=X-.055
    for k,(y0,z0,y1,z1,m) in enumerate(((3.72,1.22,4.15,1.78,PINK),(4.15,1.22,4.58,1.78,YEL),(3.72,1.78,4.15,2.33,STG),(4.15,1.78,4.58,2.33,TER))): mesh([(px,y0,z0),(px,y1,z0),(px,y1,z1),(px,y0,z1)],[(0,1,2,3)],m)
    mesh([(px-.003,4.15+.36*sin(t)**3,1.8+.025*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))) for t in [i/36*2*PI for i in range(36)]],[tuple(range(36))],TERD)
    use('room'); lohi((X-.03,3.4,0),(X,Y1,3.0),TER)
    # freestanding timber benches in the middle of the front
    use('props')
    for bx,by in ((-2.1,2.6),(2.1,2.6)): lohi((bx-.8,by-.2,0),(bx+.8,by+.2,.44),OAKT,bev=.04,seg=2); solid(bx-.85,bx+.85,by-.25,by+.25)
    # back wall: five machines, each in its own white lit bay on burl wood, round cup holders between, lightboxes above
    plan=PLAN[NAME]; PIT=1.45; nM=len(plan['machines']); MB=[dict(x=(k-(nM-1)/2)*PIT,z=-(Y1-(YB-FY)),yaw=0,pitch=PIT) for k in range(nM)]
    CUPY=mat('cupy','#ffd23e')
    def holders(g):
        use('props')
        for z in (1.08,1.42): lathe([(.075,0),(.075,.03),(.001,.03)],(g,FW-.065,z),BLK,20,rot=(PI/2,0,0)); lathe([(.05,0),(.056,.05),(.047,.05),(.042,.012),(.001,.012)],(g,FW-.09,z),CUPY,16,rot=(PI/2,0,0))
        for z in (.55,1.78): lathe([(.1,0),(.1,.012),(.001,.012)],(g,FW-.065,z),mat('disc','#b8986e'),20,rot=(PI/2,0,0))
    for fr in MB: framed(lambda:machine_bay(1,BURL,WHT_,PUR,mat('mf','#c8ccd0','#dadde0',4),1.95,None,TERD,None,PIT,holders,True),bayM(fr))
    use('props'); e=nM*PIT/2; fy=Y1-(YB-FY)
    for a,b in ((-X,-e),(e,X)): lohi((a,Y1-(YB-FW),0),(b,Y1,1.95),BURL); lohi((a,fy+.02,0),(b,Y1-(YB-FW),.80),BURL); lohi((a,fy+.17,.80),(b,Y1-(YB-FW)+.03,.83),WHT_,bev=.008)
    lohi((-X,Y1-(YB-FW),1.95),(X,Y1,3.0),SLAT)
    for i in range(9): z=2.0+i*.11; lohi((-X,Y1-(YB-FW)-.012,z),(X,Y1-(YB-FW),z+.012),mat('slatl','#d9c4c0'))
    names=[('ORIGINAL TART','#fff6d8'),('GREEN APPLE TART','#e8ef7a'),('STRAWBERRY TART','#ffd0b8'),('ORIGINAL TART','#fff6d8'),('PEACH MANGO TART','#ffb765'),('CHOCOLATE','#f0d6a8'),('PINK GUAVA SORBET','#ffb3a8'),('ACAI','#f6a8b8'),('MATCHA','#d8ec7a'),('BLACK SESAME','#e0dccc')]
    for k,(t,c) in enumerate(names):
        mx=MB[k//2]['x']+(-.33 if k%2==0 else .33); y_=Y1-(YB-FW)-.03
        lohi((mx-.27,y_-.03,2.08),(mx+.27,y_,2.82),mat('lbx','#e8e2da'),bev=.01); lohi((mx-.24,y_-.035,2.11),(mx+.24,y_-.03,2.79),mat('lb%d'%k,c,emit=1.1))
        use('signs'); [text(w,.05 if len(w)<9 else .038,(mx,y_-.04,2.5-q*.075),FR,mat('s_lb','#5a3a1e'),.002) for q,w in enumerate(t.split())]; use('props')
    solid(-X-.1,X+.1,fy-.05,Y1)
    # two terrazzo counters parallel to the machines, a lane between them; the bowls face the lane
    TOP=TZB; C1,C2=6.55,5.3; DEP=.72; XA,XB=-2.3,1.75; XF,W0,W1=X-.04-DEP,4.75,7.5 # the third counter stands against the right wall, so there is a wide way round both ends
    for y0,y1 in ((C1,C1+DEP),(C2-DEP,C2)):
        lohi((XA,y0,0),(XB,y1,ISLE_Y-.035),TZB,bev=.02); lohi((XA-.03,y0-.03,ISLE_Y-.035),(XB+.03,y1+.03,ISLE_Y),TOP,bev=.012)
        lohi((XA,y0-.005,0),(XB,y1+.005,.08),STL)
    lohi((XF,W0,0),(X-.04,W1,ISLE_Y-.035),TZB,bev=.02); lohi((XF-.03,W0-.03,ISLE_Y-.035),(X-.04,W1+.03,ISLE_Y),TOP,bev=.012); lohi((XF-.005,W0,0),(X-.04,W1,.08),STL)
    isle=plan['island']; sauce=lambda c,i: c['name']=='Sauces'; gp=[(.36 if c['name']=='Sauces' else .38) for c in isle]; wd=[len(c['items'])*g for c,g in zip(isle,gp)]
    k1=2; IB=along_x(C1,-1,XA+.1,XB-.1,wd[:k1],gp[:k1],'left')+side_bays(XF,-1,W0+.05,W1-.05,wd[2:3],gp[2:3],'back')+along_x(C2,1,XA+.1,XB-.1,wd[3:],gp[3:],'right')
    # along_x puts customers on the low side for face=1; the lane is above counter 2 and below counter 1, so swap
    for fr in IB[:k1]: fr['yaw']=0; fr['z']=-C1
    for fr in IB[3:]: fr['yaw']=PI; fr['z']=-C2
    for fr,c in zip(IB,isle): framed(lambda:isle_bay(['f' if sauce(c,i) else 'b' for i in c['items']],c['name'],WHT_,STL,mat('fdark','#3a3634'),TERD,None,fr.get('gap'),DEP),bayM(fr))
    solid(XA-.05,XB+.05,C1-.05,C1+DEP+.05); solid(XA-.05,XB+.05,C2-DEP-.05,C2+.05); solid(XF-.05,X+.1,W0-.05,W1+.05)
    # the till across the lane's far end, turned to face down the lane; the brick-red shelf behind it
    KX=-3.7; KY=(C1+C2)/2; lohi((KX-.6,C2-.3,0),(KX,C1+.6,.9),WHT_); lohi((KX-.62,C2-.32,.9),(KX+.03,C1+.62,.95),WHT_,bev=.01)
    MX,MY=KX-.24,KY; framed(lambda:till(3.17,8.62),placeM(MX,MY,PI/2,3.17,8.86))
    use('props'); lohi((-X+.03,C1-.2,0),(-X+.4,C1+1.0,2.6),mat('brick','#a8452c','#b8553a',8,(1,1,4)))
    for q,t in enumerate(('MADE GOOD','TASTES GOOD','FEELS GOOD')): use('signs'); text(t,.06,(-X+.42,C1+.4,2.2-q*.16),(PI/2,0,PI/2),CRE,.002); use('props')
    person(-4.7,KY-.6,-PI/2,'#f6c945','wave','cap',True,.3); solid(-X,KX+.05,C2-.35,C1+.65)
    # people in the niches and on the deck
    YG=[mat('yg%d'%i,c) for i,c in enumerate(('#fdf4e2','#cfe07a','#f58aa0','#ffbf6b','#3b3a3e','#6b4028'))]; TT=(REDF,EGG,GRN,mat('choc','#3a2013')); PC=mat('pcup','#f58fb0')
    for x,y in ((-X+.8,.95),(-X+.8,3.05),(X-.8,1.45),(-X+.8,3.95)): cup(x+R.uniform(-.06,.06),y+R.uniform(-.05,.05),.7525,R.choice((CUPY,PC)),R.choice(YG),TT)
    for x,y,a,c,ps,ht in ((-X+.25,.95,-PI/2,'#ffd65c','eat','beanie'),(-X+.25,3.05,-PI/2,'#7fc0a0','cheer','mushroom'),(-X+1.2,3.95,PI/2,'#ff9a4d','eat',None),(X-.25,1.45,PI/2,'#6fb7e8','eat','bow'),(X-1.2,2.85,-PI/2,'#a58df0','cheer','sprout'),(-4.6,-1.3,-PI/2,'#ef7f6a','eat','bow'),(4.6,-1.3,PI/2,'#8fd0c0','rest',None)): person(x,y,a,c,ps,ht)
    for x,y in ((-5.05,-1.25),(5.05,-1.35)): cup(x,y,.75,R.choice((CUPY,PC)),R.choice(YG),TT)
    LAYOUT['table']=[-X+.8,.7525,-1.85] # a table nobody is using
    LAYOUT['bays']=[dict(fr) for fr in MB+IB]; LAYOUT['checkout']=dict(x=MX,z=-MY,yaw=PI/2,walk=0)
    for x,y in ((-4.0,8.0),(4.5,8.25)): plant(x,y,CRE,1.5,200,.26,.2,.4)
    spots([(x,y) for x in (-3.0,-.6,1.6,3.6) for y in (1.4,3.4,5.9)]+[(x,Y1-1.3) for x in (-3,-1.5,0,1.5,3)],2.97)
    brand('name',0,-.275,3.22,2.7,raised=1)
    light('AREA',(0,5.9,2.9),40,'#fff3e6',(7,2)); light('AREA',(0,Y1-1.4,2.9),26,'#fff4e2',(8,.5),(math.radians(30),0,0)); light('AREA',(0,2.4,2.9),30,'#ffe9d2',(8,3)); sky(.9); common_lights('#ffe6c8',.74)

def yogeek(): # 65 Haji Lane, from Eatbook and HungryGoWhere photos: a narrow shophouse. A white stucco porch with blue stools down both walls (the only seats),
    # then the glass front; a rounded plaster till just inside; on the right a plaster pier with two arched machine niches and a cups niche, then a curved
    # plaster counter on A-frame trestles running back and round, an open kitchen behind it, a reed-screened skylight over the machines.
    PL=mat('pl','#f7f4ef','#e8e2d8',7); PLD=mat('pld','#ece6dc','#ddd5c9',7); FLR=mat('yfl','#d9a77c','#e6b98f',12,(1,1,1)); PEB=mat('ypeb','#ece6dc','#d6cdbf',60,hard=False); REED=mat('reed','#d8b98a','#e8cfa4',6,(1,12,1)); WOOD=mat('ywd','#c08a52','#d29d63',5,(1,1,8)); BEAM=mat('ybeam','#5a3a22','#6b4529',5,(9,1,1)); BLU=mat('yblu','#2f57b8'); NAVY=mat('navy','#1f3f8f','#24479b',3); INK=mat('s_ink','#1b1b1d'); GLOW=mat('nich','#fff1d8',emit=1.4); FRM=mat('yfr','#ffffff')
    P=2.6 # porch depth: the glass front stands this far back from the lane
    shell(FLR,PL,PL,PL,PL,'#8f8a84','#6d6862')
    use('room'); lohi((-X,0,-.04),(X,P,.002),PEB)
    # shop front on the lane: a plaster brow over the porch opening, the name on it
    lohi((-7,-.3,2.62),(7,0,H+.6),PL); lohi((-7,-.32,2.58),(7,0,2.64),PLD)
    for s_ in (-1,1): lohi((s_*X,-.28,0),(s_*7,0,2.6),PL)
    solid(-7,-X+.05,-.1,.3); solid(X-.05,7,-.1,.3); wall(-7,-X+.02,0,2.62,-.3,.1); wall(X-.02,7,0,2.62,-.3,.1); wall(-7,7,2.5,4,-.36,.1)
    # the glass front with its door, a little left of centre
    use('props'); D0,D1=-.95,.1
    for x in (-X+.02,-1.6,D0,D1,1.2,X-.02): lohi((x-.03,P-.03,0),(x+.03,P+.03,2.62),FRM)
    lohi((-X,P-.03,2.56),(X,P+.03,2.64),FRM); lohi((-X,P-.03,0),(D0,P+.03,.08),FRM); lohi((D1,P-.03,0),(X,P+.03,.08),FRM)
    for x0_,x1_ in ((-X,D0),(D1,X)): lohi((x0_,P-.02,1.05),(x1_,P+.02,1.09),FRM) # a transom bar: the glass itself is left clear
    solid(-X,D0,P-.06,P+.06); solid(D1,X,P-.06,P+.06)
    lohi((-X,P,2.64),(X,P+.1,H),PL)
    # porch: blue-topped bentwood stools down both walls, an olive tree, an arched mirror with blue louvred shutters, the opening-hours board
    for s_,ys in ((-1,(.5,1.2,1.9)),(1,(.5,1.2,1.9))):
        for y in ys: stool(s_*(X-.3),y,BLU,.16,.45)
        solid(s_*X-.0 if s_<0 else X-.52,-X+.52 if s_<0 else X,.2,2.45)
    wx=X-.02; y0=1.3; lohi((wx-.02,y0-.33,1.5),(wx,y0+.33,2.3),mat('ymir','#cfd8de',emit=.3)); n=12; mesh([(wx-.021,y0+cos(i/n*PI)*.33,2.3+sin(i/n*PI)*.33) for i in range(n+1)],[tuple(range(n+1))],mat('ymir','#cfd8de',emit=.3))
    for s_ in (-1,1):
        y1=y0+s_*.36; lohi((wx-.04,min(y1,y1+s_*.34),1.45),(wx,max(y1,y1+s_*.34),2.65),BLU)
        use('detail'); [lohi((wx-.055,min(y1,y1+s_*.34)+.03,1.51+k*.07),(wx-.04,max(y1,y1+s_*.34)-.03,1.54+k*.07),NAVY) for k in range(16)]; use('props')
    plant(-1.5,P-.55,PL,2.0,220,.14,.2,.45); use('detail'); lathe([(.001,0),(.09,.03),(.13,.2),(.07,.36),(.06,.44),(.001,.44)],(-2.05,P-.3,0),mat('yamph','#efe3d0'),14); lathe([(.001,0),(.07,.02),(.1,.15),(.05,.26),(.001,.26)],(-1.15,P-.25,0),mat('yamph2','#e6d6bd'),14); solid(-2.25,-1.0,P-.8,P-.05)
    use('props'); bx,by=.75,P-.35; [box((bx+s_*.03,by,.42),(.45,.03,.82),BLK,rot=(s_*.12,0,0)) for s_ in (-1,1)]; use('signs'); text('WE OPEN DAILY',.045,(bx,by-.07,.66),(PI/2-.12,0,0),mat('s_wh','#ffffff'),.001); text('11AM - 11PM',.045,(bx,by-.06,.58),(PI/2-.12,0,0),mat('s_wh','#ffffff'),.001); use('props'); solid(bx-.3,bx+.3,by-.15,by+.15)
    # out on the lane: one white folding bistro table and two chairs, where you sit with your cup
    TX,TY=1.7,-1.25; round_table(TX,TY,.3,FRM,FRM); [stool(TX+d,TY,FRM,.16,.45) for d in (-.5,.5)]; solid(TX-.75,TX+.75,TY-.4,TY+.4); LAYOUT['table']=[TX,.745,-TY]
    # inside: terracotta tiles, dark timber beams, lit arched niches on the right wall
    for i in range(9): y=P+.5+i*1.0; lohi((-X,y,3.02),(X,y+.14,3.2),BEAM)
    for k,(yc,h) in enumerate(((P+.7,.55),(P+1.25,.8),(P+1.8,.55))):
        lohi((X-.02,yc-.2,1.2),(X,yc+.2,1.2+h),GLOW); n=12; mesh([(X-.021,yc+cos(i/n*PI)*.2,1.2+h+sin(i/n*PI)*.2) for i in range(n+1)],[tuple(range(n+1))],GLOW); light('POINT',(X-.3,yc,1.3+h*.6),2.5,'#ffd9a0',(.1,))
        use('detail'); lathe([(.001,0),(.07,.02),(.09,.12),(.05,.2),(.04,.25),(.001,.25)],(X-.12,yc,1.21),mat('vase%d'%k,('#d9b98a','#f7f4ef','#2f57b8')[k]),14); use('props')
    # the till: a rounded plaster counter straight in from the door
    CF=P+1.55; AX=.15; lohi((-.6,CF,0),(.9,CF+.6,.9),PL,bev=.12,seg=3); lohi((-.62,CF-.02,.9),(.92,CF+.62,.95),PLD,bev=.03,seg=2); till(AX,CF)
    person(-.12,CF+1.0,PI,'#f6efe4','wave','cap',True,.34); solid(-.7,1.0,CF-.05,CF+.7)
    plan=PLAN[NAME]; FT=F('Supplemental/Futura.ttc')
    # the pier on the right: two machines in arched niches, cups between, wooden ledges with the words above
    def arches():
        for c in (-.475,.475):
            n=14; mesh([(c+cos(i/n*PI)*.33,FW-.035,1.58+sin(i/n*PI)*.3) for i in range(n+1)],[tuple(range(n+1))],PL)
        use('signs'); text('CUPS',.06,(0,FW-.04,1.38),FR,INK,.003,FT); use('props'); lohi((-.17,FW-.06,1.32),(.17,FW-.03,1.34),WOOD)
        for z,t,sz,w in ((2.32,'SELF SERVE GREEK FROYO',.085,1.25),(2.1,'$4.50/100G',.08,.8)): lohi((-w/2,FW-.07,z-.06),(w/2,FW-.035,z-.045),WOOD,bev=.004); use('signs'); text(t,sz,(0,FW-.04,z),FR,INK,.004,FT); use('props')
    MX=1.45; MB=[dict(x=MX,z=-(P+3.5),yaw=-PI/2,pitch=.95)]
    framed(lambda:(machine_bay(2,PL,PL,PLD,mat('mfy','#9fc7ea','#b9d7f0',4),2.7,None,INK,FT,.95,lambda g: cups(g,FW-.12,.95),False),arches()),bayM(MB[0]))
    use('props'); lohi((MX+1.05,P+2.5,0),(X,P+4.5,2.7),PL)
    # the topping counter: a curved plaster run on the right, then round along the back; the kitchen behind it
    TOP=mat('ytier','#fbf8f3','#ece6dc',8); CX=1.35; YA0,YC=P+4.55,P+7.4; DEP=IDEP; XL=-1.55
    E_=.14; lohi((CX,YA0,0),(CX+DEP+E_,YC+DEP+E_,ISLE_Y-.035),PL,bev=.05,seg=2); lohi((CX-.03,YA0-.03,ISLE_Y-.035),(CX+DEP+E_,YC+DEP+E_,ISLE_Y),TOP,bev=.01)
    lohi((XL,YC,0),(CX,YC+DEP+E_,ISLE_Y-.035),PL,bev=.05,seg=2); lohi((XL-.03,YC-.03,ISLE_Y-.035),(CX,YC+DEP+E_,ISLE_Y),TOP,bev=.01)
    lohi((CX-.012,YC-.012,0),(CX+.06,YC+.06,ISLE_Y-.035),PL,bev=.06,seg=3)
    isle=plan['island']; wd=[max(1,math.ceil(len(c['items'])/2))*.44+.04 for c in isle]
    IA=side_bays(CX,-1,YA0,YC,wd[:2],start='front')
    IBk=[]; x=CX
    for w in wd[2:]: IBk.append(dict(x=x-w/2,z=-YC,yaw=0,isle=1)); x-=w+.02
    IB=IA+IBk; sauce=lambda c,i: c['name']=='Sauces'
    for fr,c in zip(IB,isle): framed(lambda:isle_bay(['f' if sauce(c,i) else 'b' for i in c['items']],c['name'],mat('ybowl','#ffffff'),STEEL,mat('fdark','#3a3634'),INK,FT,None,DEP),bayM(fr))
    use('props') # light wood A-frames along the back edge, a glass shelf across their tops
    for (ax_,ay_,rot) in ((CX+DEP+.08,YA0+.25,0),(CX+DEP+.08,YC-.1,0),(CX-.9,YC+DEP+.08,PI/2),(XL+.3,YC+DEP+.08,PI/2)):
        for d in (-1,1): o=-d*.107; box((ax_+(o if rot==0 else 0),ay_+(0 if rot==0 else o),ISLE_Y+.3),(.04,.04,.62),WOOD,rot=(0,d*.35,0) if rot==0 else (-d*.35,0,0))
        box((ax_,ay_,ISLE_Y+.6),(.07,.07,.07),WOOD)
    lohi((XL,YC+DEP+.02,0),(-X,Y1,1.0),PL); lohi((CX+DEP,YA0,0),(X,YA0+.1,1.0),PL)
    lohi((CX+DEP,YA0+.1,0),(X,Y1,.012),mat('ykit','#8e8a84')); lohi((-X,YC+DEP,0),(CX+DEP,Y1,.012),mat('ykit','#8e8a84'))
    lohi((-X+.3,Y1-.55,0),(1.4,Y1,.9),STEEL); lohi((-X+.3,Y1-.55,.9),(1.4,Y1,.93),STEELD); lohi((-.4,Y1-.45,.93),(.2,Y1-.1,1.2),BLK,bev=.02)
    lohi((-X+.3,Y1-.25,1.55),(1.4,Y1,1.58),WOOD); use('detail'); [lathe([(.001,0),(.05,0),(.05,.16),(.03,.2),(.001,.2)],(x,Y1-.13,1.58),mat('yjar','#e8efe9',emit=.05),10) for x in (-1.6,-1.3,-1.0,.6,.9)]; use('props')
    pass
    solid(CX-.05,X,P+2.45,Y1); solid(-X,CX,YC-.05,Y1)
    # the skylight over the machines, screened with reed
    for i in range(26): y=P+2.4+i*.085; lohi((.5,y,3.0+.01*(i%3)),(X,y+.04,3.03+.01*(i%3)),REED)
    lohi((.5,P+2.4,3.1),(X,P+4.6,3.12),mat('ysky','#eef5fb',emit=1.2))
    # people on the porch stools with their cups
    YC2=mat('ycupw','#ffffff'); YG=[mat('yg%d'%i,c) for i,c in enumerate(('#fbf6ec','#c98a4b','#ffbf3f','#5c2747'))]; TT=(REDF,EGG,GRN,mat('choc','#3a2013'))
    for x,y,a,c,ps,ht in ((-(X-.3),.5,-PI/2,'#6fb7e8','eat','bow'),(-(X-.3),1.2,-PI/2,'#ffd65c','rest','beanie'),(X-.3,.5,PI/2,'#7fc08a','eat',None),(X-.3,1.2,PI/2,'#a58df0','cheer','mushroom'),(X-.3,1.9,PI/2,'#ef7f6a','eat','bow')): person(x,y,a,c,ps,ht)
    LAYOUT['bays']=[dict(fr) for fr in MB+IB]; LAYOUT['checkout']=dict(x=AX,z=-(CF+.24),walk=-.7)
    spots([(x,P+y) for x in (-1.2,.3) for y in (1.0,3.0,5.0,7.0)]+[(x,y) for x in (-1.5,1.5) for y in (.8,1.9)])
    brand('name',0,-.31,3.3,2.4,raised=1)
    light('AREA',(.2,P+4.5,3.0),34,'#fff3df',(3,6)); light('AREA',(1.6,P+3.5,2.95),12,'#fff6ea',(1.6,2)); light('AREA',(0,1.3,2.55),10,'#fff3df',(4,2.2)); sky(.9); common_lights('#fff2de',.62)

def ahcai(): # *SCAPE #02-24, from Eatbook's photos: a small open kiosk. Staff counter down the left, one long pink counter with the toppings facing the aisle on the right,
    # two machines in pink fluted niches on the back wall with cups between, the till on the counter's front end. No seats: you eat at the atrium's picnic sets outside.
    WHT_=mat('aw','#f8f6f3','#efebe6',4); PNK=mat('apk','#f4cfc6','#f8dcd4',4,(1,1,6)); PNKD=mat('apkd','#e9b4a8'); FLR=mat('afl','#d9c3a5','#e6d3b8',5,(7,1,1)); CEIL=mat('acl','#4a4d52','#575a60',3,(1,30,1)); RED=mat('apipe','#c9322b'); TEAL=mat('ateal','#104225'); STL=mat('astl','#b8bcbf','#cfd3d6',3,(1,1,14)); WOOD=mat('awd','#c79a62','#d8ad74',5,(9,1,1)); CANV=[mat('cv%d'%i,c) for i,c in enumerate(('#2f6f6a','#f2c14e','#e46b5a','#6f8fd8'))]
    TURF=mat('aturf','#5f9a3c','#72ad48',60,hard=False); CRATE=mat('acrate','#c63a2e','#d84a3c',4)
    shell(FLR,WHT_,WHT_,PNK,CEIL,'#8a8784','#6a6764')
    use('room'); lohi((X-.03,0,0),(X,Y1,.08),WHT_)
    # open ceiling: corrugated deck, beams, red pipes, black track lights
    use('props')
    for i in range(4): y=.6+i*2.0; lohi((-X,y,3.0),(X,y+.2,3.3),CEIL)
    for x in (-1.2,1.2): lohi((x-.08,0,3.05),(x+.08,Y1,3.22),CEIL)
    use('detail')
    for x,z,r in ((-1.9,3.05,.06),(-1.65,3.09,.04),(.6,3.02,.07),(2.1,3.1,.05)): tube([(x,-.2,z),(x,Y1,z)],r,RED,10)
    for y in (2.5,5.5): tube([(-X,y,3.12),(X,y,3.12)],.03,mat('aduct','#9aa0a6'),8)
    for x in (-.9,1.3): lohi((x-.02,.4,2.95),(x+.02,Y1-.6,2.99),BLK); [lathe([(.001,.0),(.04,.0),(.04,.14),(.03,.16)],(x,y,2.8),BLK,10,rot=(.5,0,0)) for y in (1.2,3.0,4.8,6.6)]
    # shop front: no glass, the whole width open under a white bulkhead the logo hangs from
    use('room'); lohi((-7,-.25,2.7),(7,0,H+.6),WHT_); lohi((-7,-.27,2.66),(7,0,2.72),PNKD)
    for s_ in (-1,1): lohi((s_*X,-.22,0),(s_*7,0,2.7),WHT_)
    solid(-7,-X+.1,-.1,.3); solid(X-.1,7,-.1,.3); wall(-7,-X+.05,0,2.7,-.3,.1); wall(X-.05,7,0,2.7,-.3,.1); wall(-7,7,2.6,4,-.36,.1)
    use('props'); lohi((X-.62,-.275,2.86),(X-.1,-.265,2.98),mat('aplate','#2a2a2a')); use('signs'); text('#02-24',.075,(X-.36,-.28,2.895),FR,mat('s_pl','#ffffff'),.002)
    # left: the staff counter along the wall, an oven and flowers on it, a hinged half-door between it and the pink counter
    use('props'); SX=-X+.6
    lohi((-X,.15,0),(SX,5.2,.86),WHT_); lohi((-X,.11,.86),(SX+.03,5.2,.9),WHT_,bev=.01)
    for y in (.6,1.5,2.4,3.3,4.2): lohi((SX,y-.4,.08),(SX+.012,y+.4,.8),mat('adoor','#ece8e3'),bev=.004)
    lohi((-X+.12,1.2,.9),(-X+.48,1.65,1.12),mat('aoven','#f3ead8'),bev=.02); lohi((-X+.47,1.25,.95),(-X+.49,1.5,1.08),BLK)
    use('detail'); lathe([(.001,0),(.06,0),(.07,.12),(.06,.14)],(-X+.3,.55,.9),mat('avase','#f6c9cf'),14)
    for k in range(9): ell((-X+.3+R.uniform(-.08,.08),.55+R.uniform(-.08,.08),1.08+R.uniform(0,.12)),(.04,.04,.035),R.choice((REDF,mat('aflw','#f28aa0'))),sub=1)
    use('props'); CX=-.55; CB=CX-.72; GY=.18 # the pink counter's aisle face and back, and the staff gate's line
    lohi((SX+.04,GY,.06),(-1.0,GY+.04,.92),WHT_,bev=.006); lohi((-1.0,GY,.06),(CB-.02,GY+.04,.92),WHT_,bev=.006)
    for x in (SX+.06,-1.0): lohi((x-.01,GY+.04,.2),(x+.01,GY+.05,.32),STL); lohi((x-.01,GY+.04,.68),(x+.01,GY+.05,.8),STL)
    lohi((-X,.15,0),(CB,Y1-.72,.012),mat('afls','#cfc8be'))
    # the back of the staff side: a sink and a steel worktop behind the pink counter
    lohi((-X,5.25,0),(CB,Y1-.72,.9),STL); lohi((-X+.2,5.5,.86),(-X+.7,5.9,.91),STEELD)
    solid(-X-.1,CB+.03,-.05,Y1)
    # the pink counter: till at its front end, then the toppings from the back to the front, staff behind it
    plan=PLAN[NAME]; ink=mat('s_ac','#9a6a6a'); CF=.25; TOP=mat('atier','#fbfaf8','#eeeae5',8)
    bar(CX,1,CF,6.3,.72,PNK,TOP,cap=.62)
    widths=[max(1,math.ceil(len(c['items'])/2))*.44+.12 for c in plan['island']]
    IB=side_bays(CX,1,CF+.62,6.3,widths)
    sauce=lambda c,i: c['name']=='Sauces'
    for fr,c in zip(IB,plan['island']): framed(lambda:isle_bay(['f' if sauce(c,i) else 'b' for i in c['items']],c['name'],WHT_,STL,mat('fdark','#3a3634'),ink,None,None,.72),bayM(fr))
    AX=CX-.36; till(AX,CF); person(-1.55,CF+.75,PI*.8,'#f6efe4','wave','cap',True,0)
    person(-1.7,4.4,-PI/2,'#ffe3cc','stand','cap',True,0)
    solid(CB-.05,CX+.05,CF-.08,6.4)
    # back wall: two machines in pink fluted niches, a column of cup dispensers between them, açaí cards over each
    MB=[dict(x=1.0,z=-(Y1-(YB-FY)),yaw=0,pitch=1.0)]
    framed(lambda:machine_bay(2,PNK,PNK,WHT_,mat('amf','#24302f','#2f3d3c',4),2.7,None,TEAL,None,1.0,lambda g: dispenser(g),False),bayM(MB[0]))
    use('props'); e0,e1=0.0,2.0; fy=Y1-(YB-FY)
    lohi((-X,Y1-(YB-FW),0),(e0,Y1,2.7),WHT_); lohi((e1,Y1-(YB-FW),0),(X,Y1,2.7),PNK); lohi((e1,fy+.02,0),(X,Y1-(YB-FW),.8),PNK); lohi((e1,fy+.17,.8),(X,Y1-(YB-FW)+.03,.83),PNK,bev=.008)
    lohi((-X,Y1-.72,2.7),(X,Y1,3.3),WHT_)
    for k,(t1,t2) in enumerate((('ACAI','SOY ICE-CREAM'),('ACAI','DARK CHOC ICE-CREAM'))):
        mx=.5+k*1.0
        for d,t in ((-.17,t1),(.17,t2)): lohi((mx+d-.16,fy+.34,1.66),(mx+d+.16,fy+.345,1.86),mat('acard','#ffffff'),bev=.004); use('signs'); text(t,.035 if len(t)<8 else .022,(mx+d,fy+.338,1.75),FR,TEAL,.0015); use('props')
    solid(e0-.05,X+.1,fy-.05,Y1)
    # right wall: four posters, the brass queue post at the front
    for k,(y,c) in enumerate(((2.0,'#f7e3dc'),(3.1,'#fff6ef'),(4.2,'#f4d2c6'),(5.3,'#fbeee7'))):
        lohi((X-.04,y-.4,1.35),(X-.01,y+.4,2.45),mat('apo%d'%k,c,emit=.25),bev=.005); use('detail'); ell((X-.045,y,1.95),(.01,.18,.2),mat('apm%d'%k,('#f6a6b2','#5c2747','#f2c14e','#8fae4a')[k]),sub=2); use('props')
    gx,gy=2.05,.55; lohi((gx-.15,gy-.15,0),(gx+.15,gy+.15,.03),BLK); tube([(gx,gy,0),(gx,gy,1.0)],.02,mat('agold','#c9a24a','#e1bf6a',30,hard=True),8); lohi((gx-.23,gy-.02,.98),(gx+.23,gy+.02,1.4),mat('asg','#fbf3e6'),bev=.01); use('signs'); text('LINE STARTS HERE',.05,(gx,gy-.025,1.2),FR,TEAL,.002); use('props'); solid(gx-.18,gx+.18,gy-.18,gy+.18)
    # outside, to the left: a patch of the atrium's turf, its red crate tables and camp chairs
    def campchair(x,y,a,cloth):
        use('detail'); ca,sa=cos(a),sin(a); P=lambda u,v,z:(x+u*ca-v*sa,y+u*sa+v*ca,z)
        for u in (-.22,.22):
            tube([P(u,-.2,0),P(u,.18,.46)],.012,BLK,5); tube([P(u,.2,0),P(u,-.16,.46)],.012,BLK,5); tube([P(u,.16,.44),P(u,.22,.9)],.012,BLK,5)
        V=[P(-.22,-.18,.44),P(.22,-.18,.44),P(.22,.16,.40),P(-.22,.16,.40),P(.22,.22,.88),P(-.22,.22,.88)]; mesh(V[:4],[(0,1,2,3)],cloth); mesh([V[3],V[2],V[4],V[5]],[(0,1,2,3)],cloth)
    use('room'); lohi((-6.6,-3.6,0),(-3.0,-1.1,.02),TURF)
    for k,(tx,ty) in enumerate(((-5.4,-2.35),(-3.9,-2.35))):
        use('props'); lohi((tx-.38,ty-.32,0),(tx+.38,ty+.32,.68),CRATE,bev=.02); lohi((tx-.42,ty-.36,.68),(tx+.42,ty+.36,.72),WOOD,bev=.01)
        campchair(tx,ty+.62,0,CANV[k*2]); campchair(tx,ty-.62,PI,CANV[k*2+1]); solid(tx-.6,tx+.6,ty-.95,ty+.95)
    for x,y,a,c,ps,ht in ((-5.4,-1.75,PI,'#f48aa6','eat','bow'),(-5.4,-2.95,0,'#6fb7e8','rest','beanie'),(-3.9,-1.75,PI,'#7fc08a','cheer','sprout')): person(x,y,a,c,ps,ht,lift=.0)
    YG=[mat('ay%d'%i,c) for i,c in enumerate(('#5c2747','#f3e7cf','#4a2618'))]; TT=(REDF,EGG,mat('ablu','#3d4a86'),mat('choc','#3a2013')); BW=mat('abowl','#ffffff')
    for x,y in ((-5.25,-2.25),(-5.55,-2.5),(-3.75,-2.2)): cup(x,y,.725,BW,R.choice(YG),TT)
    LAYOUT['table']=[-3.9,.72,2.35]
    # what the game needs to know
    LAYOUT['bays']=[dict(fr) for fr in MB+IB]; LAYOUT['checkout']=dict(x=AX,z=-(CF+.24),walk=.55)
    spots([(x,y) for x in (-.9,1.3) for y in (1.0,3.0,5.0)],2.98)
    brand('name',.4,-.27,3.15,2.2,raised=1)
    light('AREA',(.6,4.0,2.9),36,'#fff6ec',(3.5,6.5)); light('AREA',(1.0,Y1-1.3,2.6),14,'#fff4e2',(2.2,.4),(math.radians(30),0,0)); sky(.9); common_lights('#fff3e8',.7)

def ocd(): # 321 Clementi #01-09/10/11, from customers' 2026 photos: terracotta floor, glowing square ceiling grid, cream booths with tall rounded sides, and all the food down
    # the right wall. Nearest the door is the S$1 free-flow station (strawberry ice cream, jellies, popping pearls), then the chiller, then the pay counter.
    ORG=mat('ocor','#e5521f','#e95c28',3); FLRT=mat('ocfl','#a9603f','#b87050',3,brick=(.60,.60,.005,'#8a4a30',(0,0,0))); CREAM=mat('occr','#f4e8d4','#f8eedd',3); PALEW=mat('ocpw','#dfc39a','#e9d2ae',4,(5,5,1)); PALEX=mat('ocpx','#dfc39a','#e9d2ae',4,(1,1,6)); CEIL=mat('occe','#ead9c2'); TERZ=mat('octz','#9c6a4a','#b98a68',26,hard=True); DK=mat('ocdk','#2b2422'); LEA=mat('ocle','#b65a2c','#c46836',5); LEB=mat('oclb','#7a4227','#87502f',5); GREEN=mat('ocgr','#3f8f45'); TOPW=mat('octw','#f7f3ec'); STONE=mat('ocst','#a9a6a1','#bcb9b3',9); RED=mat('ocrd','#b5352c','#bd3f34',2,brick=(1.3,.9,.006,'#8d251f',(PI/2,0,0))); CLEAR=mat('occl','#dfe6e8'); WICK=mat('ocwk','#b98a4e','#d8b074',30); GLOWO=mat('ocgo','#ff9d4d',emit=.72); GLOWW=mat('ocgw','#f4f8ff',emit=1.0); GLOWL=mat('ocgl','#fff6e8',emit=5); LEG=mat('ocleg','#3a3431')
    W=mat('s_ow','#ffffff'); C=mat('s_oc','#fff6e6'); OI=mat('s_oo','#e5521f'); GI=mat('s_og','#2f8a3c'); NEO=mat('s_on','#ffd2a0'); KI=mat('s_ok','#3a2a22')
    shell(FLRT,CREAM,CREAM,PALEW,CEIL,'#8d8a86')
    use('room')
    # ceiling: square lanterns, a white edge round an orange glow, in pale timber frames
    for i in range(6):
        for j in range(8):
            x=-3.75+i*1.5; y=.75+j*1.5; lohi((x-.60,y-.60,3.235),(x+.60,y+.60,3.26),GLOWW); lohi((x-.43,y-.43,3.215),(x+.43,y+.43,3.24),GLOWO)
    for i in range(7): x=-4.5+i*1.5; lohi((max(-X,x-.05),0,3.16),(min(X,x+.05),Y1,H),PALEW)
    for j in range(9): y=j*1.5; lohi((-X,max(0,y-.05),3.16),(X,min(Y1,y+.05),H),PALEW)
    lohi((-X,0,0),(-X+.03,Y1,.95),PALEX); lohi((-X,0,.95),(-X+.045,Y1,.99),LEB); lohi((X-.03,1.95,.0),(X,Y1,H),TERZ)
    # shop front: orange band with the name, dark-framed glass, red mall cladding either side
    lohi((-7,-.24,2.62),(7,0,H+.5),ORG); lohi((-7,-.26,2.58),(7,.0,2.64),CREAM); lohi((-7,-.24,0),(-4.45,0,2.62),RED); lohi((4.45,-.24,0),(7,0,2.62),RED)
    for x in (-4.42,-2.9,-1.35,1.35,2.9,4.42): lohi((x-.035,-.14,0),(x+.035,-.04,2.62),DK)
    for a,b in ((-4.42,-1.35),(1.35,4.42)): lohi((a,-.14,0),(b,-.04,.12),DK); lohi((a,-.115,.86),(b,-.065,1.10),ORG)
    solid(-7,-1.2,-.12,.22); solid(1.2,7,-.12,.22); wall(-7,-4.45,0,2.62,-.28,.1); wall(4.45,7,0,2.62,-.28,.1); wall(-7,7,2.6,4,-.3,.1)
    use('props'); lohi((-1.98,-.34,.95),(-1.62,-.20,2.52),DK,bev=.02); lohi((-1.95,-.352,.98),(-1.65,-.338,2.49),mat('ocvs','#fff1dc',emit=1.6)); use('signs')
    for k,ch in enumerate('MALA'): text(ch,.17,(-1.80,-.356,2.36-k*.155),FR,OI,.002)
    for k,ch in enumerate('HOTPOT'): text(ch,.17,(-1.80,-.356,1.64-k*.118),FR,OI,.002)
    for i in range(5): text('OCD  MALA HOTPOT',.10,(-3.66+i*1.52 if i<1 else (-2.12,2.12,3.66,0)[i-1],-.118,.98),FR,C,.001) if i<4 else None
    # queue outside: a lit cone and plastic stools, clear of the door
    use('detail'); lathe([(.001,.0),(.17,.0),(.17,.03),(.12,.04),(.03,.50),(.001,.52)],(-2.55,-.75,0),mat('occo','#ff7a3a',emit=.9),18); lathe([(.098,.16),(.080,.25)],(-2.55,-.75,.0),WHT,18)
    for x,c in ((-3.35,'#c8321c'),(-3.85,'#2f5fa8'),(-4.35,'#c8321c')): stool(x,-.72,mat('ocs'+c,c),.15,.44)
    solid(-4.65,-2.3,-1.05,-.4)
    # booths down the left: tall rounded cream sides, tan leather with a green stripe, white tables
    P=[1.45,3.30,5.15,7.00,8.85]; use('props')
    for k,y in enumerate(P):
        box((-3.62,y,.70),(1.76,.11,1.40),CREAM,bev=.05,seg=4); box((-2.80,y,.80),(.17,.17,1.60),CREAM,bev=.08,seg=4)
        for s in (-1,1):
            if (k==0 and s<0) or (k==4 and s>0): continue
            box((-3.64,y+s*.30,.23),(1.62,.46,.34),CREAM,bev=.02); box((-3.64,y+s*.30,.435),(1.62,.48,.11),LEA,bev=.04,seg=3); box((-3.64,y+s*.105,.78),(1.62,.10,.60),LEB,bev=.035,seg=3); box((-3.64,y+s*.108,.93),(1.63,.106,.07),GREEN,bev=.01)
        if k<4: table(-3.66,y+.925,1.50,.66,TOPW,LEG)
    solid(-4.6,-2.62,1.3,9.0)
    for y in (3.2,5.25,7.3): table(-.95,y,.78,.78,TOPW,LEG); [shellchair(-.95,y+s*.66,0 if s>0 else PI,ORG if s>0 else CREAM,LEG) for s in (-1,1)]; solid(-1.42,-.48,y-1.0,y+1.0)
    # the chiller down the right wall, under a rounded cream hood
    XW,YW=X-1.05,5.25; CM=(CX0+CX1)/2; FRM=dict(x=XW,z=-YW,yaw=-PI/2); MM=bayM(FRM)@Matrix.Translation((-CM,0,0))
    framed(lambda:chiller(CREAM,DK,CREAM,ORG,GI,('SEAFOOD','MEAT & BALLS','TOFU & NOODLES','VEGETABLES'),[CLEAR,CLEAR,CLEAR,WICK],None,.15,STEEL),MM)
    def hood():
        use('props'); box((CM,FY+.36,2.86),(CX1-CX0+.22,1.36,.64),CREAM,bev=.20,seg=5,smooth=True); lohi((CX0,FY-.10,2.525),(CX1,FY+.0,2.545),GLOWL)
        for i in range(n_:=26): lohi((CX0+.12+i*.215,FY-.005,.22),(CX0+.27+i*.215,FY+.004,.235),LEB); lohi((CX0+.12+i*.215,FY-.005,.28),(CX0+.27+i*.215,FY+.004,.295),LEB)
        F_=FY-.325; word=('CHOOSE WHAT','YOU LIKE'); tile=.108 # the split-flap board
        for r_,w_ in enumerate(word):
            for c_,ch in enumerate(w_.center(13)):
                x=CM-6*tile+c_*tile; z=2.955-r_*.155; o=(c_+r_)%2; use('detail'); lohi((x-.049,F_-.012,z-.068),(x+.049,F_,z+.068),ORG if o else TOPW); use('signs')
                if ch!=' ': text(ch,.098,(x,F_-.016,z),FR,C if o else OI,.001)
                use('detail'); lohi((x-.049,F_-.0155,z-.0015),(x+.049,F_-.0125,z+.0015),DK)
        for dx,a,b in ((-2.02,'FRESH','Picked today'),(2.02,'VALUE','Fair price. Clear weight.')): use('props'); box((CM+dx,F_-.004,2.87),(1.34,.02,.34),TOPW,bev=.008); use('signs'); text(a,.15,(CM+dx,F_-.018,2.92),FR,GI,.001); text(b,.062,(CM+dx,F_-.018,2.775),FR,KI,.001)
        use('signs')
        for b,t in enumerate(('3-5 PCS  50-80 G','4-6 PCS  50-80 G','3-5 PCS  60 G','1-2 HANDFULS')): text(t,.048,(CX0+BAY*(b+.5),FY-.263,.757),FR,OI,.001)
    framed(hood,MM); LAYOUT['bays']=[dict(x=XW,z=-(YW-(1.5-b)*BAY),yaw=-PI/2) for b in range(4)]; solid(XW-.3,X,YW-2.95,YW+2.95)
    light('AREA',(XW+.12,YW,2.06),40,'#f3f8ff',(.08,5.6),(0,math.radians(-18),0)); light('AREA',(XW-.5,YW,2.45),34,'#fff8ee',(.2,5.6),(0,math.radians(-48),0))
    stack(XW+.34,YW+3.28,CLEAR,CLEAR,20)
    # S$1 free-flow station, between the door and the chiller. Must match TREATS in src/three/treat.ts
    SY=1.22; SF=dict(x=XW,z=-SY,yaw=-PI/2); LAYOUT['treat']=SF; solid(XW-.1,X,.2,2.2)
    def station():
        use('props'); lohi((-.86,FY+.04,0),(.86,YB,.82),CREAM,bev=.02); lohi((-.88,FY+.0,.82),(.88,YB,.87),STONE,bev=.012); lohi((-.82,FY+.03,.06),(.82,FY+.045,.76),PALEX)
        for s in (-1,1): box((s*.87,FY+.50,1.36),(.10,1.06,2.72),CREAM,bev=.045,seg=4)
        box((0,FY+.50,2.60),(1.84,1.08,.56),CREAM,bev=.12,seg=5); lohi((-.80,FY+.06,2.29),(.80,FY+.16,2.315),GLOWL); lohi((-.82,YB-.06,.87),(.82,YB-.03,2.33),TOPW)
        box((0,FY-.055,2.62),(1.50,.03,.36),ORG,bev=.01); use('signs'); text('ONLY $1.00',.135,(0,FY-.074,2.70),FR,C,.002); text('FREE FLOW STATION',.092,(0,FY-.074,2.55),FR,C,.002)
        # six wells, two rows of three; the food in them
        JB=mat('tjb','#1d1714','#2a211c',8); JP=mat('tjp','#f4a3ad','#f9bcc2',6); JR=mat('tjr','#5d1c18','#7a2a22',12); JY=mat('tjy','#f0b93a','#f8d46c',8); JO=mat('tjo','#ff9a1c','#ffb03c',6); JN=mat('tjn','#c9954f','#e3bb7c',20)
        for k in range(6):
            x=-.64+(k%3)*.36; y=FY+.19+(k//3)*.385; z=.87; use('detail'); lathe([(.150,0),(.158,.012),(.150,.022),(.138,.018),(.134,-.03),(.001,-.032)],(x,y,z),STEEL,28); m=(JB,JP,JR,JY,JO,JN)[k]; lathe([(.138,.006),(.08,.011),(.001,.013)],(x,y,z),m,24)
            for i in range((34,26,60,34,60,70)[k]):
                a=R.uniform(0,6.28); r=.122*math.sqrt(R.random()); q=(x+cos(a)*r,y+sin(a)*r,z+.016+R.uniform(0,.012)*(1-r/.14))
                if k in (0,3): box(q,(.026,.026,.026),m,rot=(R.uniform(-.6,.6),R.uniform(-.6,.6),R.uniform(0,3)),bev=.003)
                elif k==1: box(q,(.040,.030,.014),m,rot=(R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(0,3)),bev=.004)
                elif k==2: ell(q,(.013,.009,.009),m,sub=1,rot=(0,0,R.uniform(0,3)))
                elif k==4: ell(q,(.0125,.0125,.0125),m,sub=1)
                else: box(q,(.011,.009,.008),m,rot=(R.uniform(-1,1),R.uniform(-1,1),R.uniform(0,3)))
            tube([(x+.06,y+.02,z+.03),(x+.13,y+.06,z+.10),(x+.16,y+.08,z+.15)],.006,STEEL,6)
            use('signs'); text(('GRASS JELLY','STRAWBERRY BEANCURD','RED BEAN','OSMANTHUS JELLY','MANGO PEARLS','PEANUTS')[k],.026 if k!=1 else .021,(x,y-.180,z+.004),(.25,0,0),KI,.001)
        # sauces and dry toppings on a step behind, then the ice cream machine at the end nearest the door
        use('props'); lohi((-.82,FY+.76,.87),(.40,YB-.06,1.02),STONE,bev=.01)
        for k,c in enumerate(('#8a1f10','#d9b27a','#3a1d12','#6f9a3c','#c8321c')): x=-.72+k*.205; use('detail'); lathe([(.001,0),(.07,0),(.08,.09),(.072,.085),(.001,.075)],(x,FY+.89,1.02),WHT,18); lathe([(.071,.080),(.001,.082)],(x,FY+.89,1.02),mat('ts'+c,c),18)
        use('signs'); text('DIPPING SAUCE',.085,(-.22,YB-.065,1.98),FR,OI,.001); text('自助区',.12,(-.22,YB-.065,1.80),FR,OI,.001,F_CN); text('Take only what you need',.052,(-.22,YB-.065,1.62),FR,KI,.001)
        use('props'); mx=.60; box((mx,FY+.52,1.36),(.40,.60,.98),STEEL,bev=.025,seg=2); box((mx,FY+.205,1.66),(.36,.03,.30),ORG,bev=.01); box((mx,FY+.20,1.30),(.20,.12,.12),BLK,bev=.02); lohi((mx-.17,FY+.06,.87),(mx+.17,FY+.22,.895),BLK,bev=.006)
        use('detail'); lathe([(.018,0),(.026,.01),(.030,.055)],(mx,FY+.175,1.19),BLK,12); tube([(mx,FY+.15,1.36),(mx,FY+.09,1.40),(mx,FY+.07,1.46)],.009,STEEL,6); ell((mx,FY+.07,1.47),(.02,.02,.022),ORG,sub=2)
        lathe([(.001,.0)]+[((.052*(1-t/9)**.8+.004)+.005*cos(t*2.1),.02+.012*t) for t in range(10)]+[(.001,.15)],(mx,FY+.183,1.60),mat('tsw','#f7a8b8'),16)
        use('signs'); text('STRAWBERRY',.042,(mx,FY+.185,1.79),FR,C,.001); text('ICE CREAM',.034,(mx,FY+.185,1.545),FR,C,.001)
        CO=mat('ocup','#ea6a2c'); use('detail'); lathe([(.001,0),(.034,0)]+[(.050-.003*(i%2),.10+i*.007) for i in range(14)]+[(.046,.195),(.001,.12)],(.33,FY+.86,1.02),CO,20)
    framed(station,bayM(SF)); light('AREA',(XW+.35,SY,2.26),9,'#fff4e2',(.5,1.4))
    # back wall: kitchen hatch, the pay counter at the far end of the chiller, drinks by the booths
    use('props'); lohi((-2.3,Y1-.04,1.0),(1.7,Y1+.0,2.3),DK); lohi((-2.4,Y1-.5,0),(1.8,Y1,.98),PALEW); lohi((-2.44,Y1-.55,.98),(1.84,Y1,1.03),TOPW,bev=.01); lohi((-2.4,Y1-.10,2.3),(1.8,Y1,2.42),CREAM)
    lohi((-2.2,Y1-.045,1.04),(1.6,Y1-.035,1.82),mat('ochk','#cfcac2','#d8d3cb',3,brick=(.16,.16,.006,'#a9a49c',(PI/2,0,0))))
    for i in range(4): lohi((-1.9+i*1.0,Y1-.08,1.9),(-1.2+i*1.0,Y1-.05,1.94),STEEL); use('detail'); lathe([(.02,0),(.14,.06),(.16,.16),(.15,.16),(.001,.05)],(-1.55+i*1.0,Y1-.28,1.03),(STEEL,ORG)[i%2],20); use('props')
    for x in (-3.95,-3.05): lohi((x-.42,Y1-.72,0),(x+.42,Y1,2.10),ORG); lohi((x-.37,Y1-.74,.14),(x+.37,Y1-.72,1.80),mat('ocfr','#d8ecff',emit=1.3)); [lohi((x-.35,Y1-.765,z_),(x+.35,Y1-.742,z_+.02),STEEL) for z_ in (.5,.9,1.3)]
    use('detail')
    for x in (-3.95,-3.05):
        for z_ in (.17,.52,.92,1.32):
            for i in range(6): lathe([(.001,0),(.036,0),(.038,.13),(.018,.19),(.018,.23),(.001,.235)],(x-.28+i*.112,Y1-.80,z_),mat('dr%d'%((i//2+int(z_*10))%5),('#d93a1e','#3f8f45','#f2b632','#f6efe4','#5a2a1c')[(i//2+int(z_*10))%5]),10)
    use('props'); [lohi((x-.40,Y1-.86,z_-.02),(x+.40,Y1-.73,z_),STEEL) for x in (-3.95,-3.05) for z_ in (.17,.52,.92,1.32)]
    use('signs'); text('COOL DRINKS',.085,(-3.95,Y1-.725,1.95),FR,C,.001); text('EASY MOOD',.085,(-3.05,Y1-.725,1.95),FR,C,.001); solid(-4.6,2.0,Y1-1.35,Y1)
    n0=len(LAYOUT['solid']); framed(lambda:weigh(CREAM,TOPW,None,TERZ),Matrix.Translation((0,Y1-YB,0))); del LAYOUT['solid'][n0:]; solid(2.2,4.6,Y1-1.55,Y1); LAYOUT['checkout']=dict(x=3.17,z=-(8.86+Y1-YB))
    use('signs'); text('PAY HERE',.23,(3.42,Y1-.085,2.50),FR,NEO,.004); text('S$2.88 PER 100G',.125,(3.42,Y1-.085,2.22),FR,W,.004)
    use('detail'); px,py=4.22,Y1-1.1; ell((px,py,1.08),(.085,.085,.125),mat('pine','#d9962e','#a8641c',30),sub=3); [tube([(px,py,1.18),(px+cos(a)*.05,py+sin(a)*.05,1.28),(px+cos(a)*.11,py+sin(a)*.11,1.34)],.012,G2,4,r2=.002) for a in [i*.9 for i in range(7)]]
    # bowls, diners, staff
    BO=mat('ocbo','#df4a22'); BI=mat('ocbi','#f8f3ea'); S1=mat('ocs1','#c8461c','#e8843a',30); S2=mat('ocs2','#ecd9ae','#f5e8c6',30); S3=mat('ocs3','#e2552c','#f28a52',30)
    for x,y,s in ((-3.3,2.18,S1),(-3.9,2.56,S2),(-3.35,4.02,S3),(-3.9,7.72,S2),(-3.3,8.12,S1),(-.95,3.02,S1),(-.95,3.40,S2),(-.95,7.48,S3)): bowl(x,y,.755,BO,BI,s)
    for x,y,a,c,ps,ht in ((-3.3,1.80,0,'#ff7aa0','eat','bow'),(-3.9,2.96,PI,'#62b4ee','eat','beanie'),(-3.35,3.64,0,'#7ac46c','cheer','sprout'),(-3.9,7.34,0,'#f7c23c','rest','mushroom'),(-3.3,8.50,PI,'#a58df0','eat','bow'),(-.95,2.56,0,'#4fc3b4','eat',None),(-.95,3.86,PI,'#ff9a4d','rest','chilli'),(-.95,7.94,PI,'#66a6f0','eat','sprout')): person(x,y,a,c,ps,ht,lift=.04)
    person(2.93,Y1-.44,PI,'#f4efe6','wave','cap',True,.42); LAYOUT['table']=[-3.42,.755,-6.075]
    for x,y,s in ((-3.95,.55,1.5),): plant(x,y,ORG,s,200,.26,.2,.42)
    solid(-4.5,-3.6,.2,.95)
    brand('face',-2.05,-.265,3.21,.80,raised=1); brand('name',-.72,-.265,3.21,1.45,raised=1); brand('latin',1.18,-.265,3.30,2.0,raised=1); brand('han',1.18,-.265,3.03,1.65); brand('face',-X+.06,6.1,1.95,1.0,'right'); brand('face',-.3,Y1-.015,2.80,.52)
    light('AREA',(-2.8,-2.2,3.2),50,'#ffffff',(3,.4),(math.radians(40),0,0))
    sky(.9,'#eef0f2'); light('AREA',(-2.6,5.6,3.12),74,'#fff0de',(2.2,9)); light('AREA',(.8,5.6,3.12),78,'#fff2e2',(2.4,9)); light('AREA',(3.0,9.9,3.1),34,'#ffe2c2',(2.4,1.6)); light('AREA',(0,-3.2,4.6),230,'#fff4e6',(9,2.5),(math.radians(32),0,0)); light('AREA',(3.15,10.75,2.3),5,'#fff0de',(.7,.2),(math.radians(62),0,0))

def piaoxiang(): # Food Republic, 313@somerset level 5, after its 2024 refit: an open food court, so there is no shop front and no mall outside. The stall runs along the back,
    # with its neighbours beside it. You can walk among the nearest tables; LAYOUT['court'] keeps you from wandering off into the scenery.
    TER=mat('pxter','#8f4a34','#9d5640',3); BRN=mat('pxbr','#6a4030','#774a38',4,(1,8,1)); FRA=mat('pxfr','#1f1b1a'); STO=mat('pxst','#eeebe5','#dedad2',4); GLAZ=[mat('pxg%d'%i,a,b,5) for i,(a,b) in enumerate((('#a8482a','#bb5834'),('#7c3322','#8c3d29'),('#c9744a','#d6855a'),('#e4c8a2','#ecd5b5')))]; TILE=mat('pxti','#efede8','#e6e3dd',3,brick=(.15,.15,.005,'#c3beb6',(PI/2,0,0))); FLR=mat('pxfl','#8d8a86','#9b9894',2.5,brick=(1.2,1.2,.012,'#716e6a',(0,0,0))); CEI=mat('pxce','#2d2a29'); SLA=mat('pxsl','#7d5a3c','#8f6a49',4,(1,8,1)); TOP=mat('pxto','#d9b98c','#e6caa2',4,(5,1,1)); SEAT=mat('pxse','#6f6c69'); WOO=mat('pxwo','#b98a5a','#c99b6b',5); MUR=mat('pxmu','#a3221c','#b32c24',2); RED=mat('pxre','#c8132c',emit=.75); PINK=mat('pxpi','#ff9ab8',emit=5); BASK=mat('pxba','#5c3a26','#75492f',20); LEG=mat('pxle','#2b2827'); WIN=mat('pxwi','#dfeaf4',emit=1.0)
    W=mat('s_pw','#ffffff'); K=mat('s_pk','#2a2322'); G=mat('s_pg','#ffd98a'); B=mat('s_pb','#2d7fc4')
    XX,YA,YZ,CE=12.0,-9.0,12.4,5.0
    use('room'); lohi((-XX,YA,-.05),(XX,YZ,0),FLR); lohi((-XX,YA,CE),(XX,YZ,CE+.1),CEI)
    for i in range(23): lohi((-XX+.5+i*1.0,YA,4.55),(-XX+.62+i*1.0,9.9,4.72),SLA)
    for y in (-6,-1.5,3.0,7.5): lohi((-XX,y-.08,4.72),(XX,y+.08,4.85),FRA)
    # the long terracotta wall the stalls sit in, with the food court's own name across the top
    lohi((-XX,10.0,3.75),(XX,10.2,CE),TER); lohi((-XX,YZ,0),(XX,YZ+.1,CE),TILE); use('signs'); text('大食代',.62,(-6.2,9.97,4.30),FR,G,.02,F_CN); text('food republic',.30,(-3.45,9.97,4.22),FR,W,.01)
    # side walls: mural on the right, stalls on the left, tall windows behind you
    use('room'); lohi((XX,YA,0),(XX+.1,YZ,CE),MUR); lohi((-XX-.1,YA,0),(-XX,YZ,CE),TER); lohi((-XX,YA-.1,0),(XX,YA,.5),TER); lohi((-XX,YA-.1,4.3),(XX,YA,CE),TER); lohi((-XX,YA-.3,.5),(XX,YA-.2,4.3),WIN)
    for i in range(11): x=-XX+i*2.4; lohi((x-.06,YA-.1,.5),(x+.06,YA+.02,4.3),FRA)
    lohi((-XX,YA-.1,2.4),(XX,YA+.02,2.48),FRA); use('signs')
    for k,ch in enumerate('香飘十里'): text(ch,1.25,(XX-.02,5.6-k*1.9,2.5),(PI/2,0,-PI/2),G,.01,F_CN)
    use('detail')
    for i in range(9): y=-6.5+i*1.7; lathe([(.001,0),(.30,.0),(.34,.03),(.001,.06)],(XX-.05,y,3.9-.35*(i%2)),mat('pxcl','#d9523a'),18,rot=(0,-PI/2,0))
    # ---------- neighbours: lit boxes with their own signs; scenery only ----------
    def unit(M,w,col,cn,en,ink,glow,canopy=None,counter=STO):
        def f():
            use('room'); lohi((-w/2,0,3.0),(w/2,.12,3.75),col); lohi((-w/2,.9,0),(w/2,2.3,.05),TILE); lohi((-w/2,2.28,0),(w/2,2.34,3.75),mat('pxn'+en,glow,emit=.5))
            for s in (-1,1): lohi((s*w/2-.08,0,0),(s*w/2+.08,2.34,3.75),col)
            lohi((-w/2+.08,.12,0),(w/2-.08,.75,.98),col); lohi((-w/2+.04,.06,.98),(w/2-.04,.80,1.04),counter); lohi((-w/2+.1,.35,1.04),(w/2-.1,.75,1.42),mat('pxgl2','#e9f0f2',emit=.35)); lohi((-w/2+.1,1.6,1.9),(w/2-.1,2.28,2.5),STEEL)
            if canopy:
                for i in range(int(w/.16)): box((-w/2+.08+i*.16,-.28,2.86),(.09,.72,.04),canopy,rot=(.42,0,0))
            n=max(3,int(w/.8))
            for i in range(n): x=-w/2+(i+.5)*w/n; lohi((x-.28,2.22,2.56),(x+.28,2.27,2.94),mat('pxm%d'%(i%4),('#f2b632','#f4ead9','#e4572e','#8fb04a')[i%4],emit=.45)); use('detail'); ell((x,2.2,2.75),(.17,.02,.11),WHT,sub=2); ell((x,2.18,2.77),(.12,.02,.06),mat('pxf%d'%(i%3),('#b8391f','#d9892c','#5a8a36')[i%3]),sub=2); lathe([(.05,0),(.12,.09),(.11,.09),(.001,.05)],(x,.22,1.04),WHT,14); use('room')
            use('signs'); text(cn,.34,(-w*.22,-.02,3.38),FR,ink,.01,F_CN); text(en,.20,(w*.20,-.02,3.38),FR,ink,.01)
        framed(f,M)
    T_=lambda x,y,a:Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z')
    unit(T_(-7.0,9.9,0),4.2,mat('pxn1','#b3201c'),'烤鱼','GRILLED FISH',W,'#ffd9a8'); unit(T_(-10.6,9.9,0),2.6,mat('pxn2','#2f6d68'),'面','NOODLES',W,'#fff0d0')
    unit(T_(7.0,9.9,0),4.2,mat('pxn3','#1d1a1a'),'鸡公煲','CHICKEN POT',W,'#ffcf9a',mat('pxc3','#b3201c')); unit(T_(10.6,9.9,0),2.6,mat('pxn4','#d9a62c'),'糖水','DESSERTS',K,'#fff0d0')
    unit(T_(-11.0,4.5,PI/2),5.2,mat('pxn5','#e0762a'),'铁板烧','TEPPANYAKI',W,'#ffe0b8'); unit(T_(-11.0,-2.2,PI/2),5.2,mat('pxn6','#33518f'),'咖啡','KOPI & TOAST',W,'#ffe9bf')
    for k in range(5): stool(-10.2,2.7+k*.9,WOO,.17,.62)
    # ---------- the stall ----------
    use('props'); X0,X1=-4.45,4.55
    for x in (X0-.15,X1): lohi((x,8.75,0),(x+.15,YZ,3.75),TER)
    solid(X0-.3,X0+.05,8.6,13); lohi((X0,YZ-.06,0),(X1,YZ-.02,3.75),TILE); lohi((X0,9.9,-.0),(X1,YZ,.012),mat('pxkf','#7c7975'))
    n=12; hx0,hx1=X0,X1                                                      # sloping ribbed canopy in a black frame
    box(((hx0+hx1)/2,9.05,3.06),(hx1-hx0,1.80,.03),BRN,rot=(.37,0,0))
    for i in range(int((hx1-hx0)/.15)): box((hx0+.075+i*.15,9.05,3.085),(.06,1.80,.045),BRN,rot=(.37,0,0))
    lohi((hx0-.05,8.17,2.69),(hx1+.05,8.24,2.80),FRA); lohi((hx0-.05,9.84,3.36),(hx1+.05,9.92,3.46),FRA)
    for x in (hx0,-1.5,1.5,hx1): box((x,9.05,3.04),(.07,1.84,.08),FRA,rot=(.37,0,0))
    lohi((hx0+.1,8.30,2.715),(1.9,8.34,2.735),PINK); lohi((X0,9.9,3.40),(X1,10.0,3.76),TER)
    # the lit sign at the right, its round mark standing above it
    lohi((1.05,8.02,2.98),(4.45,8.22,3.58),FRA,bev=.01); lohi((1.09,8.00,3.02),(4.41,8.03,3.54),RED); lathe([(.001,0),(.36,0),(.37,.02),(.37,.10),(.001,.10)],(1.58,8.05,3.62),mat('pxwd','#fff6ee',emit=.85),40,rot=(PI/2,0,0)); lohi((1.22,8.06,2.98),(1.94,8.10,3.5),FRA)
    use('signs'); text('飘香麻辣香锅·麻辣烫',.222,(3.20,7.992,3.37),FR,W,.004,F_CN); text('PIAO XIANG MALA HOT POT | MALA TANG',.092,(3.20,7.992,3.14),FR,W,.003)
    # glazed tile front in mixed patterns, round-holed breeze blocks between, white stone ledge
    use('props'); q=.205; nx=28; lohi((CX0-.06,FY+.06,0),(CX1+.06,10.0,.72),FRA); lohi((CX0-.10,FY-.27,.735),(CX1+.10,FY+.10,.785),STO,bev=.01)
    for i in range(nx):
        for j in range(3):
            x=CX0-.02+(i+.5)*q; z=.10+(j+.5)*q; a=(i*7+j*3)%11; breeze=(i//4)%3==1
            use('props'); lohi((x-q/2+.004,FY+.02,z-q/2+.004),(x+q/2-.004,FY+.07,z+q/2-.004),GLAZ[3] if breeze else GLAZ[(0,1,2,0,1,0,2,0,1,2,0)[a]]); use('detail')
            if breeze: lathe([(.088,-.012),(.088,.0),(.066,.0),(.066,-.012)],(x,FY+.012,z),GLAZ[0],18,rot=(PI/2,0,0)); lathe([(.001,0),(.066,0)],(x,FY+.018,z),FRA,18,rot=(PI/2,0,0))
            elif a in (2,6,9): lathe([(.001,0),(.045,0),(.045,.004)],(x,FY+.019,z),GLAZ[3],4,rot=(PI/2,0,0),smooth=False)
            elif a in (1,4): [lathe([(.080,0),(.080,.003),(.060,.003),(.060,0)],(x,FY+.019,z),GLAZ[2],16,rot=(PI/2,0,0))]
    # open steel display: three sloping shelves of steel trays in a thin frame, nothing over the top
    use('props'); T=math.radians(34); TRAY=mat('pxtr','#b9bdc0','#cdd0d2',3)
    lohi((CX0-.03,FY+.09,.72),(CX1+.03,FY+.9,.76),STO)
    for i in range(5):
        x=CX0+BAY*i; lohi((x-.018,FY+.03,.78),(x+.018,FY+.066,2.04),STEEL); lohi((x-.018,FY+.84,.78),(x+.018,FY+.876,2.04),STEEL); lohi((x-.018,FY+.03,2.02),(x+.018,FY+.876,2.05),STEEL)
    for y in (FY+.03,FY+.84): lohi((CX0-.018,y,2.02),(CX1+.018,y+.036,2.05),STEEL)
    lohi((CX0,FY+.07,1.995),(CX1,FY+.10,2.02),LEDC)
    for b in range(4):
        for z,y in [(.93,FY+.20),(1.27,FY+.40),(1.61,FY+.60)]:
            x0=CX0+BAY*b; M=Matrix.Translation((x0+BAY/2,y,z))@Euler((T,0,0)).to_matrix().to_4x4(); box(M@Vector((0,0,-.015)),(BAY-.05,.40,.02),STEELD,rot=(T,0,0)); box(M@Vector((0,-.21,.045)),(BAY-.05,.014,.115),STEEL,rot=(T,0,0)); [tub(x0+BAY/2+(k-1)*.445,z,y,TRAY) for k in range(3)]
    use('signs')
    for i,t in enumerate(('VEGETABLES','MUSHROOMS & TOFU','MEAT','SEAFOOD & NOODLES')): text(t,.062,(CX0+BAY*(i+.5),FY-.274,.760),FR,K,.001)
    # kitchen: five bowl pictures, hood, woks, stacked baskets
    use('props'); lohi((-3.9,11.0,2.25),(1.9,YZ-.06,2.75),STEEL,bev=.02); lohi((-3.9,11.2,0),(1.9,YZ-.06,.88),STEEL); lohi((2.3,11.6,0),(4.4,YZ-.06,1.9),STEEL,bev=.02)
    for i in range(5):
        x=-3.25+i*1.17; lohi((x-.52,10.22,2.42),(x+.52,10.26,3.12),mat('pxp%d'%i,('#e4a52c','#b3201c','#4d7c3a','#d9692c','#7a2a22')[i],emit=.35)); use('detail'); ell((x,10.20,2.74),(.36,.02,.17),WHT,sub=3); ell((x,10.185,2.80),(.30,.02,.10),mat('pxq%d'%i,('#a8321a','#d98a3c','#8f2414','#e0b060','#c8461c')[i]),sub=3)
        for k in range(7): ell((x+R.uniform(-.2,.2),10.17,2.81+R.uniform(-.05,.05)),(.045,.012,.03),R.choice((EGG,GRN,CRM,REDF)),sub=1)
        use('props')
    for x in (-3.1,-1.9,-.7,.5): use('detail'); lathe([(.001,0),(.14,.02),(.25,.10),(.28,.16),(.27,.16),(.13,.04),(.001,.03)],(x,11.6,.90),BLK,22); lathe([(.10,0),(.16,.03)],(x,11.6,.88),STEELD,16)
    for x,nb in ((2.55,5),(3.05,7),(3.55,4)):
        for k in range(nb): use('detail'); lathe([(.14,0),(.19,.085),(.18,.085),(.13,.01)],(x,11.75,1.9+k*.045),BASK,16)
    # tongs, steel bowls and a menu stand at the left; pay counter at the right with the rope post
    use('detail')
    for k in range(6): lathe([(.07,0),(.15,.07),(.17,.075),(.14,.06)],(-4.12,9.15,.80+k*.028),STEEL,22)
    use('props'); lohi((-4.42,8.85,0),(-3.82,9.8,.80),TER); [tube([(-4.30+k*.06,8.95,.82),(-4.28+k*.06,9.0,1.10)],.006,STEEL,5,'detail') for k in range(5)]
    n0=len(LAYOUT['solid']); weigh(TER,STO,None,None); del LAYOUT['solid'][n0:]; solid(CX0-.95,2.1,8.6,13); solid(2.2,5,8.45,13)
    use('props'); lohi((4.02,8.7,.95),(4.36,8.74,1.45),FRA,bev=.01); lohi((4.05,8.692,.98),(4.33,8.70,1.42),mat('pxmn','#f4ead9')); use('signs'); text('MILD',.05,(4.19,8.688,1.34),FR,K,.001); text('MEDIUM',.05,(4.19,8.688,1.24),FR,K,.001); text('SPICY',.05,(4.19,8.688,1.14),FR,mat('s_pr','#c8132c'),.001); text('S$2.90 / 100G',.030,(4.19,8.688,1.04),FR,K,.001)
    use('detail')
    for y in (7.0,5.9): lathe([(.001,0),(.15,0),(.15,.02),(.02,.04),(.02,.92),(.035,.94),(.001,.97)],(4.15,y,0),STEEL,16)
    tube([(4.15,7.0-1.1*t,.86-.9*t*(1-t)) for t in [i/10 for i in range(11)]],.014,mat('pxro','#8a1520'),6); solid(3.95,4.6,5.7,7.2)
    # ---------- tables: the near ones you can walk between, the rest are scenery past the barrier ----------
    def seats(x,y,n=4,turn=.785): round_table(x,y,.45,TOP,LEG); [ladder(x+cos(a)*.72,y+sin(a)*.72,a-PI/2,WOO,SEAT) for a in [turn+k*2*PI/n for k in range(n)]]
    NEAR=[(-3.2,4.6),(-3.2,2.0),(-3.2,-.6),(3.2,3.6),(3.2,1.0),(3.2,-1.6)]
    for x,y in NEAR: seats(x,y); solid(x-.95,x+.95,y-.95,y+.95)
    FAR=[(-6.3,6.4),(-6.3,3.6),(-6.3,.8),(-6.3,-2.2),(-8.6,-5.4),(-5.4,-5.6),(-2.2,-6.2),(1.2,-6.0),(4.6,-5.6),(7.8,-5.6),(6.4,6.2),(6.4,3.2),(6.4,.2),(6.4,-2.8),(9.4,7.0),(9.4,4.2),(9.4,1.4),(9.4,-1.6)]
    for x,y in FAR: seats(x,y)
    WH=mat('pxwh','#f7f4ee'); S1=mat('pxs1','#8a2414','#c8461c',30); S2=mat('pxs2','#c8461c','#e8843a',30); cols=('#ff7aa0','#62b4ee','#f7c23c','#7ac46c','#a58df0','#ff9a4d','#4fc3b4','#ef6f5a','#66a6f0','#f2a6c0'); hats=('bow','beanie','sprout','mushroom','chilli',None)
    k=0
    for (x,y),who in zip(NEAR[1:]+FAR,((0,2),(1,),(0,3),(2,),(1,3),(0,2),(1,),(3,),(0,1),(),(2,),(0,),(1,2),(),(3,),(0,2),(1,),(2,),(0,3),(),(1,),(2,),(0,))):
        for s in who: a=.785+s*PI/2; person(x+cos(a)*.70,y+sin(a)*.70,a+PI/2,cols[k%10],('eat','rest','eat','cheer')[k%4],hats[k%6],lift=.04); bowl(x+cos(a)*.22,y+sin(a)*.22,.7525,WH,WH,(S1,S2)[k%2],12); k+=1
    person(2.93,9.56,PI,'#7a1f2b','wave','cap',True,.42); person(-1.3,10.75,0,'#7a1f2b','rest','cap',True,.75); person(.6,10.75,PI,'#7a1f2b','rest','cap',True,.75); person(-7.0,11.2,PI,'#f4efe6','rest','cap',True,.5); person(7.0,11.2,PI,'#2d292b','wave','cap',True,.5)
    LAYOUT['table']=[-3.2+.12,.7525,-4.6+.12]; LAYOUT['court']=dict(z=3.0,start=.9)
    use('detail')
    for x,y in ((-4.6,-2.6),(4.6,-3.9),(0,-7.9),(-4.6,-7.9),(4.6,-7.9)): plant(x,y,mat('pxpo','#4a4542'),1.7,150,.30,.24,.48)
    for x in (-7,0,7):
        for y in (-5.5,-.8,4.0): tube([(x,y,4.6),(x,y,3.75)],.012,FRA,4); lathe([(.05,.30),(.16,.22),(.42,.02),(.40,.0),(.14,.19)],(x,y,3.5),SLA,22); ell((x,y,3.62),(.10,.10,.10),mat('pxbu','#fff1d6',emit=5),sub=2)
    wall(X0-.2,X0,0,3.75,8.7,13); wall(X1,X1+.2,0,3.75,8.7,13); wall(X0,X1,2.72,3.8,8.1,10)
    brand('mark',1.58,7.93,3.62,.52)
    sky(.5,'#fff2e2')
    for x in (-7.5,0,7.5):
        for y,w in ((-5,1),(1.0,1),(6.2,1.1)): light('AREA',(x,y,4.5),215*w,'#fff0de',(5.5,4.5))
    light('AREA',((CX0+CX1)/2,FY+.10,1.98),34,'#f3f8ff',(5.6,.08),(math.radians(18),0,0)); light('AREA',((CX0+CX1)/2,FY-.75,2.55),46,'#fff6ec',(5.8,.3),(math.radians(42),0,0)); light('AREA',(3.2,8.4,2.6),16,'#fff0de',(2,.5)); light('AREA',(-.2,11.0,3.6),70,'#f6faff',(8,1.6)); light('AREA',(0,YA+.4,2.6),120,'#eaf2ff',(20,3),(math.radians(-90),0,0))

def mall(): # the corridor every shop opens onto: terrazzo, white bulkheads, a second floor behind glass, a coffered ceiling
    FLR=mat('mfl','#d9d2c8','#cfc6ba',3,brick=(1.2,1.2,.006,'#b0a799',(0,0,0))); INL=mat('mil','#a9958a','#b5a196',4); WHT_=mat('mw','#efe9e1'); WARM=mat('mwa','#d8bfa3','#e2ccb3',4,(1,1,7)); GL=mat('mg','#a9c2c4'); RAIL=mat('mr','#5d5450'); COF=mat('mc','#dcd4ca'); PAN=mat('mp','#fff6e8',emit=1.5); COL=mat('mco','#c9bdb0','#d4c9bd',3); DK=mat('mdk','#3a3331')
    use('room'); D=13.0; W=9.0; CE=7.0
    lohi((-W,-D,-.07),(W,0,-.01),FLR)
    for a,b in (((-W,-1.35),(W,-1.15)),((-W,-D+1.15),(W,-D+1.35))): lohi((*a,-.0099),(*b,-.006),INL)
    for i in range(9): x=-8+i*2; mesh([(x,-6.5-.55,-.006),(x+.55,-6.5,-.006),(x,-6.5+.55,-.006),(x-.55,-6.5,-.006)],[(0,1,2,3)],INL)
    lohi((-W,-D,CE),(W,.2,CE+.1),COF)                                              # ceiling with deep bays and daylight panels that are not sky
    for i in range(7): x=-W+i*3; lohi((x-.14,-D,CE-.42),(x+.14,.2,CE),WHT_)
    for j in range(5): y=-D+.2+j*3.15; lohi((-W,y-.14,CE-.42),(W,y+.14,CE),WHT_)
    for i in range(6):
        for j in range(4): x=-W+1.5+i*3; y=-D+1.775+j*3.15; lohi((x-.95,y-.95,CE-.06),(x+.95,y+.95,CE-.03),PAN)
    def upper(y,s): # gallery on the second floor, s=1 faces the player from the near side
        lohi((-W,min(y,y+s*.4),3.72),(W,max(y,y+s*.4),4.42),WHT_); lohi((-W,min(y-s*.03,y+s*.05),3.70),(W,max(y-s*.03,y+s*.05),3.76),RAIL); lohi((-W,min(y,y+s*1.6),4.38),(W,max(y,y+s*1.6),4.44),COF); lohi((-W,min(y+s*1.6,y+s*1.7),4.4),(W,max(y+s*1.6,y+s*1.7),CE),WARM)
        lohi((-W,min(y+s*.06,y+s*.08),4.46),(W,max(y+s*.06,y+s*.08),5.36),GL); lohi((-W,min(y+s*.03,y+s*.11),5.36),(W,max(y+s*.03,y+s*.11),5.43),RAIL)
        for i in range(13): x=-W+i*1.5; lohi((x-.02,min(y+s*.04,y+s*.10),4.42),(x+.02,max(y+s*.04,y+s*.10),5.4),RAIL)
    lohi((-W,-.02,CE-.0),(W,2.0,CE+.1),COF); upper(-.08,1); upper(-D,-1); lohi((-W,-D-1.8,CE),(W,-D,CE+.1),COF)
    for s in (-1,1): lohi((s*W,-D-1.8,0),(s*(W+.1),2.0,CE),WARM)                    # end walls
    def front(x0,x1,y,face,frame,glow,name,ink): # a neighbour: lit window, its own board
        S=mat('gl'+name,glow,emit=.75); d=.12*face
        def q(a,b,m): lohi((a[0],min(y+a[1]*face,y+b[1]*face),a[2]),(b[0],max(y+a[1]*face,y+b[1]*face),b[2]),m)
        q((x0,0,2.75),(x1,.14,3.72),frame); q((x0,-.0,0),(x1,.03,2.75),S); 
        for t in (0,.28,.72,1): x=x0+(x1-x0)*t; q((x-.05,0,0),(x+.05,.13,2.78),frame)
        q((x0,0,0),(x1,.10,.18),frame); n=int((x1-x0)/.55)
        for i in range(n):
            for z in (.55,1.12,1.69,2.26): xx=x0+.35+i*(x1-x0-.5)/n; q((xx,.02,z),(xx+R.uniform(.2,.42),.07,z+.40*R.uniform(.55,1)),mat('it%d'%R.randrange(6),('#e4572e','#f2b632','#3f8f8a','#f4ead9','#d4708a','#6b4a7c')[R.randrange(6)]))
        for z in (.55,1.12,1.69,2.26): q((x0+.1,.0,z-.04),(x1-.1,.09,z),frame)
        use('signs'); text(name,.42,((x0+x1)/2,y+.15*face,3.22),(PI/2,0,PI if face>0 else 0),ink,.006); use('room')
    w=mat('s_w','#fff8ea'); k=mat('s_k','#2a2322')
    front(-8.6,-3.2,-D,1,mat('f1','#2f6d68'),'#ffe9bf','KOPI & TOAST',w); front(-2.8,2.8,-D,1,mat('f2','#f3e7d4'),'#fff3df','BOOKS',k); front(3.2,8.6,-D,1,mat('f3','#b23a48'),'#ffe0c9','SHOES',w)
    for x in (-3.0,3.0): lohi((x-.2,-D,0),(x+.2,-D+.3,3.72),COL)
    for s in (-1,1): lohi((s*7.0,-.1,0),(s*W,.05,3.75),WHT_); lohi((s*7.3,-.14,.2),(s*8.7,-.08,2.6),mat('ad%d'%s,('#f2b632','#3f8f8a')[s>0],emit=.5)); use('detail'); ell((s*8.0,-.15,1.4),(.42,.02,.42),WHT_,sub=3); use('room')
    for s in (-1,1): # planters you can sit on, along the middle
        use('props'); x=s*5.6; lohi((x-.55,-9.4,0),(x+.55,-5.2,.46),WHT_,bev=.04,seg=2); lohi((x-.62,-9.47,.46),(x+.62,-5.13,.52),OAKX,bev=.015); lohi((x-.36,-9.2,.52),(x+.36,-5.4,.60),DIRT)
        leaves(420,lambda i:((x+R.uniform(-.34,.34),-7.3+R.uniform(-1.85,1.85),.58+R.random()**1.3*.75),(R.uniform(-.6,.6),R.uniform(-.6,.6),1)),.30)
    use('detail')
    for s in (-1,1):
        for y in (-3.2,-6.5,-9.8): tube([(s*3.6,y,CE),(s*3.6,y,5.5)],.008,RAIL,4); ell((s*3.6,y,5.3),(.26,.26,.26),mat('mgl','#fff1d6',emit=2.4),sub=2)
    use('props'); lohi((6.9,-3.1,0),(7.5,-2.9,2.0),DK,bev=.02); use('signs'); text('LEVEL 1',.11,(7.2,-3.115,1.75),FR,w,.002)
    LAYOUT['solid']=[]; sky(.22,'#fff1e0'); light('AREA',(0,-6.5,CE-.6),400,'#fff3e2',(16,11)); light('AREA',(0,1.0,CE-.7),40,'#ffe6c8',(15,.8)); light('AREA',(0,-D-.9,CE-.7),40,'#ffe6c8',(15,.8)); light('AREA',(0,-1.5,3.4),28,'#fff0dd',(13,1.4))

{'mall':mall,'yangguofu':yangguofu,'gongyuan':gongyuan,'zhangliang':zhangliang,'yochi':yochi,'sogurt':sogurt,'yogeek':yogeek,'ahcai':ahcai,'ocd':ocd,'piaoxiang':piaoxiang}[NAME](); finish()

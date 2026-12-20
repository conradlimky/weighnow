# Frozen yoghurt toppings. Loaded by food.py when run with: -- --set toppings   (units: 1 = 10 cm)
def half(m,cut,seed,s=1):
    def prof(u): return .125*s*(sin(min(1,u*1.02)*PI)**.62)*(1-.28*u)+.004
    L=.33*s; out=grid(14,12,lambda u,v:((.5-u)*L,cos(v*PI)*prof(u),sin(v*PI)*prof(u)*.95),m,g=lambda u,v:u)
    face=grid(14,10,lambda u,v:((.5-u)*L,(1-2*v)*prof(u),.004*sin(u*9)),cut,g=lambda u,v:abs(1-2*v)**1.4*.8+.2*abs(u-.5)*2,thick=.02)
    return [out,face]
@ing
def strawberry():
    m=M('stw',[(0,'#e8242b'),(.75,'#d3121f'),(.93,'#f27a62'),(1,'#fbe3c4')],nw=.1,ns=6,speck=('#ffd98a',24,.22),rough=.22); c=M('stc',[(0,'#fdeee6'),(.35,'#fbb3a6'),(.7,'#ee4a48'),(1,'#d8202a')],nw=.14,ns=7,rough=.2); return [xf(o,rot=(3.75,0,0)) for o in half(m,c,1.1)]
@ing
def mango():
    m=M('mng',[(0,'#f79a12'),(.5,'#ffb52a'),(1,'#ffd25c')],gw=0,off=.5,nw=.55,ns=5,stretch=(1,3,1),rough=.2); return [slab(.21,.2,.18,m,bev=.03,disp=.12,seed=3)]
@ing
def blueberry():
    m=M('blu',[(0,'#20264f'),(.55,'#3d4a86'),(1,'#7d8cc0')],gw=.5,nw=.4,ns=5,rough=.42); d=M('blud',[(0,'#171a35'),(1,'#2c3360')],nw=.3,rough=.6)
    return [ball(.08,m,g=lambda v:.5+.5*v.z/.08,sub=3,sq=(1,1,.9)),xf(revolve([(.001,.006),(.018,.004),(.030,.016),(.036,.012),(.034,0)],10,d,wob=.3),(0,0,.064))]
@ing
def kiwi():
    m=M('kiw',[(0,'#f2f0c4'),(.22,'#e3eaa0'),(.34,'#8fbf3a'),(.8,'#6aa62c'),(.95,'#4d7f22'),(1,'#7a5a34')],nw=.08,ns=7,rough=.2); s=M('kis',[(0,'#17130f'),(1,'#2c231a')],rough=.3); P=[]
    pf=[(.001,.035),(.06,.037),(.12,.036),(.175,.033),(.195,.012),(.195,-.012),(.175,-.033),(.001,-.035)]; P.append(revolve(pf,22,m,g=lambda t,a:min(1,pf[round(t*(len(pf)-1))][0]/.195)))
    for i in range(18): a=i/18*2*PI; r=.075+.02*(i%2); P.append(xf(ball(.009,s,sub=1,sq=(1.7,.8,.5)),(cos(a)*r,sin(a)*r,.037),(0,0,a)))
    return P
@ing
def banana():
    m=M('ban',[(0,'#e9c98a'),(.18,'#f5e2a4'),(.5,'#fdf2c8'),(.86,'#fbeab4'),(1,'#f2d27a')],nw=.1,ns=8,rough=.35); pf=[(.001,.034),(.05,.037),(.11,.036),(.14,.028),(.148,0),(.14,-.028),(.001,-.034)]; return [revolve(pf,18,m,g=lambda t,a:min(1,pf[round(t*(len(pf)-1))][0]/.148),wob=.06)]
@ing
def compote():
    m=M('cmp',[(0,'#3a0714'),(.5,'#7d1030'),(1,'#c42a4e')],gw=0,off=.5,nw=.7,ns=5,rough=.08); return [xf(ball(.085,m,sub=2,disp=.35,ds=3,seed=k,sq=(1.2,1,.6)),(.09*cos(k*2.1),.08*sin(k*2.1),.01*(k%2))) for k in range(4)]
@ing
def mochi():
    m=M('mch',[(0,'#efe9e2'),(1,'#fffdfa')],gw=0,off=.6,nw=.3,ns=3,rough=.55); return [ball(.085,m,sub=3,power=4,sq=(1.05,1,.85),disp=.04)]
@ing
def pinkmochi():
    m=M('mcp',[(0,'#f19bb0'),(1,'#ffc6d2')],gw=0,off=.6,nw=.3,ns=3,rough=.55); return [ball(.085,m,sub=3,power=4,sq=(1.05,1,.85),disp=.04)]
@ing
def dough():
    m=M('dou',[(0,'#c99a5e'),(.5,'#dcb37a'),(1,'#ecca98')],gw=0,off=.5,nw=.5,ns=6,speck=('#3b2013',13,.22),rough=.6); return [ball(.11,m,sub=3,disp=.18,ds=3,seed=8)]
@ing
def nata():
    m=M('nat',[(0,'#dfe6dc'),(1,'#f9fcf4')],gw=0,off=.6,nw=.35,ns=3,rough=.05); return [slab(.17,.16,.14,m,bev=.02,disp=.06,seed=5)]
@ing
def cocojelly():
    m=M('coj',[(0,'#e6efe9'),(.5,'#f3f8f2'),(1,'#ffffff')],gw=0,off=.5,nw=.5,ns=4,rough=.08); return [slab(.22,.13,.1,m,bev=.02,disp=.05,seed=7)]
def pearls(name,ramp): m=M(name,ramp,nw=.15,ns=4,rough=.04); return [xf(ball(.062,m,g=lambda v:.5+.5*v.z/.062,sub=2),p) for p in ((0,0,0),(.12,.03,.005),(.05,.115,-.004))]
@ing
def mangopearl(): return pearls('mpe',[(0,'#e2680c'),(.6,'#ff9a1f'),(1,'#ffd27a')])
@ing
def passionpearl(): return pearls('ppe',[(0,'#d99a08'),(.6,'#ffc51f'),(1,'#fff0a0')])
@ing
def brownie():
    m=M('brw',[(0,'#2a140b'),(.5,'#43230f'),(1,'#6b3d20')],gw=.5,off=.25,nw=.5,ns=9,rough=.65); return [slab(.23,.21,.17,m,g=lambda v:.8 if v.z>.07 else .2,bev=.02,disp=.2,seed=2)]
@ing
def cookie():
    m=M('cok',[(0,'#9a6330'),(.5,'#c98d4c'),(1,'#e2b274')],gw=0,off=.5,nw=.6,ns=7,speck=('#351b0e',9,.26),rough=.75); return [slab(.26,.22,.12,m,bev=.03,disp=.34,seed=12)]
def crumbs(m,n,r,seed,w=.12,flat=.8):
    q=random.Random(seed); return [xf(ball(r*q.uniform(.6,1.3),q.choice(m),sub=1,disp=.5,ds=4,seed=k,sq=(1.2,1,flat)),(q.uniform(-w,w),q.uniform(-w,w)*.8,q.uniform(-.02,.03)),(q.uniform(0,3),q.uniform(0,3),0)) for k in range(n)]
@ing
def crumble(): return crumbs([M('cr1',[(0,'#a8642a'),(1,'#cf8a44')],gw=0,off=.5,nw=.6,ns=9,rough=.8),M('cr2',[(0,'#c07a34'),(1,'#e0a560')],gw=0,off=.5,nw=.6,ns=9,rough=.8)],16,.034,4)
@ing
def buttons():
    P=[]
    for k,(c,x,y) in enumerate((('#e02a2a',0,0),('#1f7ad0',.14,.02),('#2fa04a',.06,.12),('#ffc21a',-.05,.13))): P.append(xf(ball(.066,M('bt%d'%k,[(0,c),(1,c)],rough=.16),sub=2,sq=(1,1,.5)),(x,y,.012*(k%2)),(.3*(k-1),.2*k,0)))
    return P
@ing
def milkball():
    m=M('mlk',[(0,'#e9cf9c'),(.6,'#f7e6c2'),(1,'#fdf4de')],gw=0,off=.5,nw=.5,ns=7,rough=.6); return [xf(ball(.055,m,sub=2,disp=.05,seed=k),p) for k,p in enumerate(((0,0,0),(.11,.02,0),(.05,.1,.005),(-.06,.09,0)))]
@ing
def kunafa():
    m=M('kun',[(0,'#a5651c'),(.5,'#d99a3a'),(1,'#f0c468')],gw=.6,nw=.4,ns=7,off=.1,rough=.5); g=M('pis',[(0,'#6f8f2c'),(1,'#a9c258')],gw=0,off=.5,nw=.6,ns=6,rough=.5); q=random.Random(5); P=crumbs([g],7,.036,9,.1)
    for k in range(26):
        a=q.uniform(0,6.28); x,y=q.uniform(-.1,.1),q.uniform(-.09,.09); l=q.uniform(.09,.17); P.append(sweep([(x+cos(a+t*.8)*l*(t-.5),y+sin(a+t*.8)*l*(t-.5),q.uniform(0,.055)+.02*sin(t*3)) for t in (0,.33,.66,1)],.0085,m,4,g=lambda t,s:.5+.5*sin(s)))
    return P
@ing
def granola():
    o=M('gr1',[(0,'#b07a3c'),(1,'#e0b678')],gw=0,off=.5,nw=.6,ns=8,rough=.75); c=M('gr2',[(0,'#3c1f10'),(1,'#6a3a1c')],gw=0,off=.5,nw=.5,rough=.4); w=M('gr3',[(0,'#e7bd74'),(1,'#f4d79c')],gw=0,off=.5,nw=.5,rough=.7)
    return crumbs([o],10,.042,21,.12,.45)+[xf(slab(.13,.06,.05,c,bev=.012),(.05,.03,.03),(.2,.1,.6)),xf(slab(.06,.056,.034,w,bev=.004),(-.07,-.03,.035),(.1,.3,1.5)),xf(slab(.1,.055,.045,c,bev=.012),(-.06,-.02,.02),(0,-.2,2.1))]
@ing
def almond():
    m=M('alm',[(0,'#f7e5c4'),(.8,'#f2d8a8'),(.93,'#b9783c'),(1,'#8e5526')],nw=.06,ns=8,rough=.55); P=[]
    for k,(x,y,a) in enumerate(((0,0,.2),(.13,.05,1.4),(.02,.13,2.5),(-.1,.08,.9))): P.append(xf(grid(5,14,lambda u,v:(cos(v*2*PI)*.085*u*(1+.2*cos(v*2*PI)),sin(v*2*PI)*.052*u,.012*sin(u*2)),m,g=lambda u,v:u,closev=True,thick=.012),(x,y,.015*k),(.25*(k-1),.2,a)))
    return P
@ing
def wafer():
    m=M('waf',[(0,'#b87430'),(.5,'#e0a450'),(1,'#f3cd86')],nw=.12,ns=8,rough=.6); r=M('wafr',[(0,'#d0252a'),(1,'#e8443c')],nw=.2,rough=.5)
    def fn(u,v): return ((u-.5)*.5,(v-.5)*.24,.012*(sin(u*2*PI*8)*sin(v*2*PI*4)))
    return [grid(48,24,fn,m,g=lambda u,v:.5+.5*sin(u*2*PI*8)*sin(v*2*PI*4),thick=.02),xf(slab(.16,.246,.03,r,bev=.008),(.15,0,0))]
@ing
def popcandy():
    a=M('pc1',[(0,'#e0244e'),(1,'#ff6a86')],gw=0,off=.5,nw=.6,rough=.12); b=M('pc2',[(0,'#ffd0da'),(1,'#ffffff')],gw=0,off=.5,nw=.6,rough=.12); c=M('pc3',[(0,'#8a2fd0'),(1,'#c98af0')],gw=0,off=.5,nw=.6,rough=.12); return crumbs([a,a,b,c],18,.026,31,.11,.9)
@ing
def cinnamelt():
    m=M('cin',[(0,'#7a3c14'),(.4,'#c07a34'),(1,'#edc17c')],nw=.1,ns=7,rough=.55); w=M('cinw',[(0,'#f6ead6'),(1,'#fffaf0')],nw=.2,rough=.25)
    pf=[(r,.035+.012*sin(r*150)) for r in [i*.0065+.002 for i in range(20)]]+[(.135,.02),(.14,0),(.135,-.03),(.001,-.034)]
    return [revolve(pf,26,m,g=lambda t,a:.5+.5*sin(pf[round(t*(len(pf)-1))][0]*150-a) if pf[round(t*(len(pf)-1))][1]>.021 else .45,wob=.04),sweep([((i/9-.5)*.2,.055*(1 if i%2 else -1),.052) for i in range(10)],.011,w,5,flat=.5)]
@ing
def macadamia():
    m=M('mac',[(0,'#b07c3e'),(.5,'#d9a864'),(1,'#efcc94')],gw=0,off=.5,nw=.5,ns=7,rough=.75); n=M('macn',[(0,'#f2e2c0'),(1,'#fffaec')],gw=0,off=.5,nw=.4,rough=.5); return [ball(.12,m,sub=3,disp=.2,ds=3,seed=15,sq=(1,1,.45))]+[xf(ball(.028,n,sub=2,disp=.2,seed=k),(.06*cos(k*2.2),.06*sin(k*2.2),.045)) for k in range(4)]+[xf(sweep([(-.03,0,0),(0,.004,.004),(.03,0,0)],.007,n,4),(.07*cos(k*1.3+.6),.07*sin(k*1.3+.6),.05),(0,0,k*1.7)) for k in range(7)]
@ing
def grapes(): # Shine Muscat, halved and whole
    m=M('grp',[(0,'#8fb83a'),(.55,'#b9d65a'),(1,'#e6f2a0')],gw=.6,nw=.15,ns=4,rough=.12); c=M('grc',[(0,'#e9f2b8'),(1,'#c7de74')],gw=0,off=.5,nw=.3,rough=.15)
    return [xf(ball(.075,m,g=lambda v:.5+.5*v.z/.075,sub=3,sq=(1.12,.95,.95)),(0,0,0)),xf(ball(.07,m,g=lambda v:.5+.5*v.z/.07,sub=3,sq=(1.12,.95,.95)),(.13,.05,.0),(0,0,.6))]+[xf(o,(-.02,.13,-.01),(0,0,1.2)) for o in half(m,c,7,.62)]
@ing
def pistnut():
    g=M('pst',[(0,'#5d7a22'),(.5,'#8daa3c'),(1,'#c4d47a')],gw=0,off=.5,nw=.6,ns=6,rough=.5); p=M('psp',[(0,'#7a3f4a'),(1,'#a9665a')],gw=0,off=.5,nw=.5,rough=.5)
    return crumbs([g,g,g,p],15,.036,41,.12,.7)
@ing
def stickyrice():
    m=M('str',[(0,'#e9e3d2'),(.6,'#f7f3e8'),(1,'#ffffff')],gw=0,off=.55,nw=.35,ns=14,rough=.3); q=random.Random(3); P=[ball(.12,m,sub=3,disp=.12,ds=6,seed=4,sq=(1.1,1,.55))]
    for k in range(22): a=q.uniform(0,6.28); r=q.uniform(.02,.12); P.append(xf(ball(.016,m,sub=1,sq=(1.9,.8,.8)),(cos(a)*r,sin(a)*r*.9,.05+q.uniform(-.01,.02)*(1-r*5)),(0,0,q.uniform(0,3))))
    return P
@ing
def chocchips():
    m=M('chp',[(0,'#1e0d06'),(.6,'#3b1d0e'),(1,'#5f3219')],gw=.5,nw=.2,ns=6,rough=.3); q=random.Random(17); P=[]
    for k in range(14): P.append(xf(revolve([(.001,.045),(.012,.034),(.026,.012),(.034,0),(.001,0)],10,m),(q.uniform(-.12,.12),q.uniform(-.1,.1),q.uniform(0,.03)),(q.uniform(-.4,.4),q.uniform(-.4,.4),0)))
    return P
@ing
def coconut():
    m=M('cco',[(0,'#c98a3c'),(.4,'#e8c387'),(1,'#fbf0d8')],gw=.8,nw=.2,ns=7,rough=.6); q=random.Random(23); P=[]
    for k in range(9):
        x,y,a=q.uniform(-.1,.1),q.uniform(-.09,.09),q.uniform(0,6.28); l=q.uniform(.12,.18)
        P.append(xf(grid(6,3,lambda u,v,l=l:((u-.5)*l,(v-.5)*.045,.035*sin(u*PI)*(1.2-v)),m,g=lambda u,v:abs(u-.5)*2,thick=.008),(x,y,q.uniform(0,.04)),(q.uniform(-.3,.3),q.uniform(-.3,.3),a)))
    return P
@ing
def waferroll():
    m=M('wfr',[(0,'#b9772f'),(.5,'#e3a957'),(1,'#f7d38f')],nw=.1,ns=8,stripe=(30,'#8a5220',.3,.5),rough=.55); c=M('wfc',[(0,'#2a140b'),(1,'#4a2615')],rough=.4); P=[]
    for k,(x,y,a) in enumerate(((0,0,.3),(.02,.1,-.2))):
        P.append(xf(revolve([(.03,-.13),(.036,-.13),(.036,.13),(.03,.13)],14,m,h=lambda t,a:t),(x,y,.035+k*.03),(PI/2,0,a))); P.append(xf(revolve([(.001,-.129),(.029,-.129),(.029,.129),(.001,.129)],10,c),(x,y,.035+k*.03),(PI/2,0,a)))
    return P
@ing
def oreo():
    d=M('ore',[(0,'#140c09'),(1,'#2c1c15')],gw=0,off=.5,nw=.4,ns=9,rough=.7); w=M('orw',[(0,'#efe9df'),(1,'#ffffff')],gw=0,off=.5,nw=.3,rough=.5)
    return crumbs([d,d,d,w],14,.04,51,.12,.55)
@ing
def honeystars():
    m=M('hst',[(0,'#b9721c'),(.5,'#e3a33a'),(1,'#f6cd6e')],gw=.4,nw=.4,ns=9,rough=.6); q=random.Random(61); P=[]
    for k in range(7):
        pf=[(cos(t/10*2*PI)*(.055 if t%2==0 else .026),sin(t/10*2*PI)*(.055 if t%2==0 else .026)) for t in range(10)]
        V=[(x,y,0) for x,y in pf]+[(x,y,.022) for x,y in pf]; mid=len(pf)
        o=mesh_star(V,mid,m); P.append(xf(o,(q.uniform(-.11,.11),q.uniform(-.1,.1),q.uniform(0,.04)),(q.uniform(-.5,.5),q.uniform(-.5,.5),q.uniform(0,6))))
    return P
def mesh_star(V,n,m):
    F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    return obj([Vector(v) for v in V],F,m,[.5]*len(V),None,False)
@ing
def marshmallow():
    q=random.Random(71); P=[]
    for k,c in enumerate(('#fff6f2','#ffd3df','#fff2b8','#d8f0dc','#fff6f2','#dcd8ff')):
        m=M('msh%d'%k,[(0,c),(1,'#ffffff')],gw=0,off=.4,nw=.2,rough=.7); P.append(xf(revolve([(.001,-.028),(.024,-.028),(.029,-.02),(.03,0),(.029,.02),(.024,.028),(.001,.028)],12,m),(q.uniform(-.1,.1),q.uniform(-.09,.09),q.uniform(.02,.06)),(q.uniform(0,1.6),q.uniform(0,1.6),0)))
    return P
@ing
def sourcandy():
    q=random.Random(81); P=[]
    for k,(a,b) in enumerate((('#ff4f6d','#ffd23e'),('#4fc36a','#fff07a'),('#ff8a2a','#ffe3a0'),('#5aa8ff','#ff7ab8'))):
        m=M('scd%d'%k,[(0,a),(.49,a),(.51,b),(1,b)],gw=0,nw=.0,stripe=(1,b,.5,1),rough=.85); x,y,r=q.uniform(-.08,.08),q.uniform(-.07,.07),q.uniform(0,6.28)
        P.append(sweep([(x+cos(r+t*1.3)*.07*t,y+sin(r+t*1.3)*.07*t,.03+.03*sin(t*3)) for t in (0,.33,.66,1,1.33)],.02,m,7,h=lambda t,s:t))
    return P
@ing
def redbean():
    m=M('rbn',[(0,'#3a0d10'),(.5,'#6b1a1e'),(1,'#9a3a34')],gw=.5,nw=.3,ns=5,rough=.25); s=M('rbs',[(0,'#4a1416'),(1,'#7a2622')],gw=0,off=.5,nw=.3,rough=.15); q=random.Random(91)
    P=[xf(ball(.11,s,sub=2,disp=.08,seed=2,sq=(1.1,1,.3)),(0,0,-.02))]
    for k in range(11): P.append(xf(ball(.032,m,g=lambda v:.5+.5*v.z/.032,sub=2,sq=(1.35,.95,.85)),(q.uniform(-.09,.09),q.uniform(-.08,.08),q.uniform(.0,.03)),(0,0,q.uniform(0,3))))
    return P
# ---------- Ah Cai's ----------
@ing
def icedgems(): # little round biscuits, each with a peak of coloured icing
    b=M('igb',[(0,'#c98a44'),(.5,'#e0ac68'),(1,'#f0c98a')],gw=0,off=.5,nw=.5,ns=8,rough=.75); q=random.Random(101); P=[]
    for k,c in enumerate(('#f6a6c1','#fff3c4','#a9d8f2','#f9e27a','#f6a6c1','#c9f0c4')):
        ic=M('igi%d'%k,[(0,c),(1,'#ffffff')],gw=0,off=.3,nw=.2,rough=.35); x,y=q.uniform(-.1,.1),q.uniform(-.09,.09); z=q.uniform(0,.03); t=(q.uniform(-.3,.3),q.uniform(-.3,.3),0)
        P.append(xf(revolve([(.001,0),(.044,0),(.048,.01),(.046,.02),(.001,.022)],14,b),(x,y,z),t))
        P.append(xf(revolve([(.001,.02),(.03,.02),(.026,.034),(.016,.05),(.007,.062),(.001,.066)],12,ic,wob=.15,seed=k),(x,y,z),t))
    return P
@ing
def cococrunch(): # chocolate cereal shells
    m=M('ccr',[(0,'#3a1c0e'),(.5,'#5a2e16'),(1,'#7a4424')],gw=.3,nw=.5,ns=9,rough=.6); q=random.Random(111); P=[]
    for k in range(12): P.append(xf(revolve([(.001,.0),(.02,.002),(.032,.01),(.036,.02),(.03,.019),(.026,.013),(.001,.008)],10,m,wob=.2,seed=k),(q.uniform(-.11,.11),q.uniform(-.1,.1),q.uniform(0,.05)),(q.uniform(-.6,.6),q.uniform(-.6,.6),q.uniform(0,6))))
    return P
@ing
def chia(): # a heap of tiny grey-black seeds
    a=M('ch1',[(0,'#2a2826'),(1,'#5a5550')],gw=0,off=.5,nw=.6,ns=9,rough=.4); b=M('ch2',[(0,'#8a8279'),(1,'#c9c1b6')],gw=0,off=.5,nw=.6,ns=9,rough=.4); q=random.Random(121); P=[]
    V=[(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]; F=[(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)]
    hm=M('ch0',[(0,'#4a4642'),(1,'#6e6860')],gw=0,off=.5,nw=.8,ns=40,speck=('#b9b1a6',95,.34),rough=.5); P.append(ball(.115,hm,sub=2,sq=(1,.92,.36)))
    for k in range(44):
        r=.11*q.random()**.5; t=q.uniform(0,6.28); s=.0135; P.append(xf(obj([(x*s*1.4,y*s,z*s*.6) for x,y,z in V],F,q.choice((a,a,b))),(cos(t)*r,sin(t)*r*.92,.041*(1-(r/.117)**2)**.5+.003),(q.uniform(-.4,.4),q.uniform(-.4,.4),q.uniform(0,3))))
    return P
@ing
def walnut(): # walnut halves, lumpy and two-lobed
    m=M('wal',[(0,'#6b4220'),(.5,'#9a6634'),(1,'#c8924e')],gw=.3,nw=.6,ns=11,rough=.7); q=random.Random(131); P=[]
    for k in range(5):
        x,y,t=q.uniform(-.09,.09),q.uniform(-.08,.08),q.uniform(0,6)
        for d in (-1,1): P.append(xf(ball(.034,m,sub=2,disp=.35,ds=6,seed=k*2+d,sq=(1.3,.8,.6)),(x+cos(t)*d*.028,y+sin(t)*d*.028,.02),(0,0,t)))
    return P
# ---------- Sogurt's ----------
@ing
def grapepearl(): return pearls('gpe',[(0,'#3c1450'),(.6,'#6a2a86'),(1,'#b27ad0')])
@ing
def chendol(): # pale green rice-flour worms, glossy
    m=M('cdl',[(0,'#7fb04a'),(.5,'#a4cf6a'),(1,'#d6edaa')],gw=0,off=.5,nw=.2,rough=.15); q=random.Random(141); P=[]
    for k in range(8):
        x,y,r=q.uniform(-.08,.08),q.uniform(-.07,.07),q.uniform(0,6.28); P.append(sweep([(x+cos(r+t*.9)*.05*t,y+sin(r+t*.9)*.05*t,.02+.012*sin(t*4)) for t in (0,.5,1,1.5,2,2.4)],.013,m,7,h=lambda t,s:t))
    return P
@ing
def pocky(): # crushed strawberry Pocky: pink-coated biscuit stick pieces
    p=M('pkp',[(0,'#e77fa2'),(1,'#f8b6cc')],gw=0,off=.5,nw=.4,ns=8,rough=.6); b=M('pkb',[(0,'#d49a58'),(1,'#ecc287')],gw=0,off=.5,nw=.5,ns=8,rough=.8); q=random.Random(151); P=[]
    for k in range(9):
        x,y,z,t=q.uniform(-.1,.1),q.uniform(-.09,.09),q.uniform(0,.03),q.uniform(0,6.28); L=q.uniform(.05,.09)
        P.append(xf(revolve([(.001,-L/2),(.013,-L/2),(.014,L/2),(.001,L/2)],8,q.choice((p,p,b))),(x,y,z),(PI/2,0,t)))
    return P
@ing
def sprinkles(): # rainbow jimmies
    q=random.Random(161); P=[]; cols=('#ff4f6d','#ffd23e','#4fc36a','#5aa8ff','#ff8a2a','#ffffff','#b07ae8')
    ms=[M('spr%d'%i,[(0,c),(1,c)],gw=0,rough=.35) for i,c in enumerate(cols)]
    P.append(ball(.115,M('sprm',[(0,'#f3c9d6'),(1,'#fff1d2')],gw=0,off=.5,nw=.9,ns=30,speck=('#7cc9e8',60,.3),rough=.5),sub=2,sq=(1,.92,.32)))
    for k in range(36):
        r=.11*q.random()**.5; t=q.uniform(0,6.28); P.append(xf(revolve([(.001,-.018),(.0075,-.015),(.0075,.015),(.001,.018)],3,ms[k%7]),(cos(t)*r,sin(t)*r*.92,.036*(1-(r/.117)**2)**.5+.005),(PI/2+q.uniform(-.3,.3),0,q.uniform(0,6.28))))
    return P
@ing
def redvelvet(): # a warm red velvet cake square, a lick of cream cheese on top
    m=M('rvl',[(0,'#5a0d14'),(.5,'#8a1a22'),(1,'#b02a30')],gw=.4,off=.3,nw=.5,ns=9,rough=.65); c=M('rvc',[(0,'#f3ece0'),(1,'#fffaf2')],gw=0,off=.5,nw=.3,rough=.4)
    return [slab(.22,.2,.15,m,bev=.02,disp=.2,seed=4),xf(ball(.06,c,sub=2,disp=.2,seed=3,sq=(1.4,1.1,.35)),(0,0,.155))]
# ---------- Yo-Chi's own list (yochi.com.sg/our-toppings) ----------
@ing
def watermelon(): # cubes with fresh mint
    m=M('wtm',[(0,'#c8162e'),(.6,'#e8364a'),(1,'#ff6a72')],gw=0,off=.5,nw=.5,ns=6,stretch=(1,1,2),speck=('#2a1410',6,.08),rough=.35); g=M('mnt',[(0,'#2f6f2a'),(1,'#5aa83c')],rough=.5); q=random.Random(5)
    P=[slab(.19,.18,.17,m,bev=.02,disp=.08,seed=6)]
    for k in range(4): a=q.uniform(0,6.28); P.append(xf(grid(5,2,lambda u,v:((u-.5)*.09,(v-.5)*.012,.006*sin(u*3)),g,thick=.003),(q.uniform(-.06,.06),q.uniform(-.06,.06),.09),(0,q.uniform(-.3,.3),a)))
    return P
@ing
def pineapple():
    m=M('pin',[(0,'#e9b51c'),(.5,'#f8d046'),(1,'#fff08a')],gw=0,off=.5,nw=.5,ns=7,stretch=(1,6,1),rough=.3); return [slab(.18,.17,.15,m,bev=.02,disp=.1,seed=9)]
@ing
def lychee():
    m=M('lyc',[(0,'#e6ddd0'),(.6,'#f6f1e8'),(1,'#ffffff')],gw=.4,nw=.25,ns=5,rough=.12); return [ball(.105,m,g=lambda v:.5+.5*v.z/.105,sub=3,disp=.06,ds=3,seed=3,sq=(1,.95,1.08))]
@ing
def caramelbanana():
    b=M('cbn',[(0,'#efd58a'),(.5,'#fbedc0'),(1,'#f2d27a')],nw=.1,ns=8,rough=.35); c=M('cbc',[(0,'#7a3a0e'),(.5,'#b8681e'),(1,'#e09a3a')],gw=0,off=.5,nw=.3,rough=.08)
    pf=[(.001,.03),(.05,.033),(.11,.032),(.13,.025),(.136,0),(.13,-.025),(.001,-.03)]
    return [revolve(pf,18,b,g=lambda t,a:min(1,pf[round(t*(len(pf)-1))][0]/.136),wob=.06),xf(ball(.15,c,sub=2,disp=.1,seed=2,sq=(1,1,.16)),(.01,.0,-.03))]
def minicubes(name,ramp):
    m=M(name,ramp,gw=0,off=.6,nw=.3,ns=3,rough=.6); return [xf(slab(.085,.08,.07,m,bev=.028,disp=.05,seed=k),p,(0,0,k*.7)) for k,p in enumerate(((0,0,0),(.1,.02,.005),(.03,.1,0),(-.07,.07,.01)))]
@ing
def strawmochi(): return minicubes('smc',[(0,'#ef9fb3'),(1,'#ffc8d6')])
@ing
def mangomochi(): return minicubes('mmc',[(0,'#f6c9a8'),(1,'#ffe8d6')])
@ing
def kiwipearl(): return pearls('kpe',[(0,'#5f9a1a'),(.6,'#8cc43a'),(1,'#cdeb8a')])
@ing
def strawpearl(): return pearls('spe',[(0,'#b80a1e'),(.6,'#e8202e'),(1,'#ff7a7a')])
@ing
def malteser():
    m=M('mlt',[(0,'#4a2414'),(.6,'#6b3a1e'),(1,'#8a5330')],gw=0,off=.5,nw=.3,ns=12,rough=.55); return [xf(ball(.058,m,sub=2,disp=.03,seed=k),p) for k,p in enumerate(((0,0,0),(.11,.02,0),(.05,.1,.005),(-.06,.08,0)))]
@ing
def soil():
    a=M('sl1',[(0,'#22110a'),(1,'#3d2213')],gw=0,off=.5,nw=.6,ns=9,rough=.9); b=M('sl2',[(0,'#3a1f10'),(1,'#5a3420')],gw=0,off=.5,nw=.6,ns=9,rough=.9); return crumbs([a,a,b],30,.02,13,.12,.7)
@ing
def pretzel():
    m=M('prz',[(0,'#22100a'),(.6,'#3a1c0e'),(1,'#5a2e18')],gw=.5,nw=.15,ns=8,rough=.25); P=[]
    path=[(.075*sin(t),.05*sin(2*t)*.9+.035*cos(t)-.01,.0) for t in [i/28*2*PI for i in range(28)]]
    for k,(x,y,a) in enumerate(((0,0,.3),(.09,.08,2.2))): P.append(xf(sweep(path,.013,m,6,closed=True),(x,y,.012*k),(0,.15*k,a)))
    return P
@ing
def milkdrops():
    m=M('mdp',[(0,'#5a3018'),(.6,'#7a4628'),(1,'#9a6038')],gw=.5,nw=.2,ns=6,rough=.3); q=random.Random(19); P=[]
    for k in range(14): P.append(xf(revolve([(.001,.04),(.011,.03),(.024,.011),(.031,0),(.001,0)],10,m),(q.uniform(-.12,.12),q.uniform(-.1,.1),q.uniform(0,.03)),(q.uniform(-.4,.4),q.uniform(-.4,.4),0)))
    return P
@ing
def zebra(): # toasted coconut chips with chocolate drizzle
    m=M('zbr',[(0,'#c98a3c'),(.4,'#e8c387'),(1,'#fbf0d8')],gw=.8,nw=.2,ns=7,stripe=(5,'#3a1c0e',.18,.5),rough=.6); q=random.Random(29); P=[]
    for k in range(9):
        x,y,a=q.uniform(-.1,.1),q.uniform(-.09,.09),q.uniform(0,6.28); l=q.uniform(.12,.18)
        P.append(xf(grid(6,3,lambda u,v,l=l:((u-.5)*l,(v-.5)*.05,.035*sin(u*PI)*(1.2-v)),m,g=lambda u,v:abs(u-.5)*2,thick=.008),(x,y,q.uniform(0,.04)),(q.uniform(-.3,.3),q.uniform(-.3,.3),a)))
    return P
@ing
def cornflake():
    m=M('cfl',[(0,'#b9721c'),(.5,'#e3a33a'),(1,'#f6cd6e')],gw=.4,nw=.45,ns=8,rough=.6); q=random.Random(37); P=[]
    for k in range(10):
        r=q.uniform(.045,.07); P.append(xf(grid(6,6,lambda u,v,r=r:((u-.5)*2*r*(1+.15*sin(v*9)),(v-.5)*2*r*(1+.15*cos(u*7)),.03*((u-.5)**2+(v-.5)**2)*4),m,g=lambda u,v:.5+.5*sin(u*9+v*5),thick=.006),(q.uniform(-.1,.1),q.uniform(-.09,.09),q.uniform(0,.05)),(q.uniform(-.5,.5),q.uniform(-.5,.5),q.uniform(0,6))))
    return P
@ing
def cashew():
    m=M('csh',[(0,'#b8701e'),(.5,'#dc9a3e'),(1,'#f2c470')],gw=.5,nw=.3,ns=7,rough=.35); P=[]
    for k,(x,y,a) in enumerate(((0,0,.2),(.11,.04,1.9),(.03,.11,3.6),(-.08,.06,5.0))):
        P.append(xf(sweep([(cos(t)*.045,sin(t)*.045,0) for t in [PI*(.15+.7*i/7) for i in range(8)]],.024,m,8,flat=.75),(x,y,.012*(k%2)),(0,0,a)))
    return P
@ing
def almondbits():
    a=M('ab1',[(0,'#f2e2c4'),(1,'#fbf2e0')],gw=0,off=.5,nw=.5,ns=7,rough=.6); b=M('ab2',[(0,'#a8683a'),(1,'#c98a54')],gw=0,off=.5,nw=.5,rough=.6); return crumbs([a,a,a,b],20,.028,43,.12,.6)
ORDER='strawberry mango blueberry kiwi banana compote mochi pinkmochi dough nata cocojelly mangopearl passionpearl brownie cookie crumble buttons milkball kunafa granola almond wafer popcandy cinnamelt macadamia grapes pistnut stickyrice chocchips coconut waferroll oreo honeystars marshmallow sourcandy redbean watermelon pineapple lychee caramelbanana strawmochi mangomochi kiwipearl strawpearl malteser soil pretzel milkdrops zebra cornflake cashew almondbits icedgems cococrunch chia walnut grapepearl chendol pocky sprinkles redvelvet'.split()
G=8

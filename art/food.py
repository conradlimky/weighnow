"""Builds every ingredient, bakes one shared colour+roughness atlas, exports food.glb.
Units: 1 = 10 cm (real size). Run: blender -b --factory-startup -P art/food.py"""
import bpy, bmesh, math, random, os, sys
import numpy as np
from mathutils import Vector, noise, Matrix
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'build'); os.makedirs(OUT,exist_ok=True)
QUICK='--quick' in sys.argv; SET=sys.argv[sys.argv.index('--set')+1] if '--set' in sys.argv else 'food'  # 'food' or 'toppings'
PI=math.pi; sin=math.sin; cos=math.cos
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene

# ---------- materials ----------
def rgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(1,)
def M(name,ramp,gw=1,nw=.35,ns=5,nd=5,off=0,speck=None,stripe=None,rough=.5,stretch=(1,1,1)):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links
    b=next(n for n in N if n.type=='BSDF_PRINCIPLED') if any(n.type=='BSDF_PRINCIPLED' for n in N) else N.new('ShaderNodeBsdfPrincipled')
    b.inputs['Roughness'].default_value=rough
    def math_(op,a,c,clamp=False):
        n=N.new('ShaderNodeMath'); n.operation=op; n.use_clamp=clamp
        for i,v in enumerate((a,c)):
            if v is None: continue
            if hasattr(v,'links'): L.new(v,n.inputs[i])
            else: n.inputs[i].default_value=v
        return n.outputs[0]
    ga=N.new('ShaderNodeAttribute'); ga.attribute_name='g'
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; L.new(tc.outputs['Object'],mp.inputs['Vector'])
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=ns; nz.inputs['Detail'].default_value=nd; L.new(mp.outputs[0],nz.inputs['Vector'])
    no=math_('MULTIPLY',math_('SUBTRACT',nz.outputs[0],.5),nw*2)
    f=math_('ADD',math_('ADD',math_('MULTIPLY',ga.outputs['Fac'],gw),no),off,True)
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(ramp): e.new(.5)
    for el,(p,c) in zip(e,sorted(ramp)): el.position=p; el.color=rgb(c)
    L.new(f,r.inputs[0]); col=r.outputs[0]
    def mix(fac,c2):
        n=N.new('ShaderNodeMix'); n.data_type='RGBA'; L.new(fac,n.inputs[0]); L.new(col,n.inputs[6]); n.inputs[7].default_value=rgb(c2); return n.outputs[2]
    if stripe:
        fr,c2,w,k=stripe; h=N.new('ShaderNodeAttribute'); h.attribute_name='h'
        s=math_('SINE',math_('MULTIPLY',h.outputs['Fac'],fr),None); s=math_('MULTIPLY',math_('SUBTRACT',s,1-w),k/w,True); col=mix(s,c2)
    if speck:
        c2,ss,th=speck; v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=ss; L.new(tc.outputs['Object'],v.inputs['Vector'])
        s=math_('MULTIPLY',math_('SUBTRACT',th,v.outputs['Distance']),12,True); col=mix(s,c2)
    L.new(col,b.inputs['Base Color']); m['rough']=rough
    return m

# ---------- mesh helpers: every part carries g (gradient) and h (stripe) values ----------
def obj(verts,faces,mat,g=None,h=None,smooth=True):
    me=bpy.data.meshes.new('p'); me.from_pydata([tuple(v) for v in verts],[],faces); me.update()
    n=len(me.vertices)
    for nm,fn in (('g',g),('h',h)):
        a=me.attributes.new(nm,'FLOAT','POINT')
        if fn is not None: a.data.foreach_set('value',[fn[i] if not callable(fn) else fn(Vector(verts[i])) for i in range(n)])
    me.materials.append(mat)
    me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons))
    o=bpy.data.objects.new('p',me); sc.collection.objects.link(o); return o
def join(parts,name):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    if len(parts)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=name; o.data.name=name
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    return o
def xf(o,loc=(0,0,0),rot=(0,0,0),s=(1,1,1)):
    from mathutils import Euler
    m=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*s,1)); o.data.transform(m); return o
def grid(nu,nv,fn,mat,g=None,h=None,closeu=False,closev=False,smooth=True,thick=0):
    V=[];G=[];H=[]
    for i in range(nu+(0 if closeu else 1)):
        for j in range(nv+(0 if closev else 1)):
            u=i/nu; v=j/nv; V.append(Vector(fn(u,v))); G.append(g(u,v) if g else 0); H.append(h(u,v) if h else 0)
    cv=nv if closev else nv+1; cu=nu if closeu else nu+1
    F=[(i*cv+j,((i+1)%cu)*cv+j,((i+1)%cu)*cv+(j+1)%cv,i*cv+(j+1)%cv) for i in range(nu) for j in range(nv)]
    o=obj(V,F,mat,G,H,smooth)
    if thick:
        m=o.modifiers.new('s','SOLIDIFY'); m.thickness=thick; m.offset=0
        bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='s')
    return o
def nz(p,s=1,seed=0): return noise.noise(Vector((p[0]*s+seed,p[1]*s+seed*1.7,p[2]*s-seed)))
def revolve(profile,n,mat,g=None,h=None,wob=0,seed=0,axis='z'):
    """profile: list of (r,z). Closed solid of revolution."""
    V=[];G=[];H=[];k=len(profile)
    for i,(r,z) in enumerate(profile):
        for j in range(n):
            a=j/n*2*PI; rr=r*(1+wob*nz((cos(a)*1.5,sin(a)*1.5,z*2),1,seed)); V.append(Vector((cos(a)*rr,sin(a)*rr,z))); G.append(g(i/(k-1),a) if g else 0); H.append(h(i/(k-1),a) if h else 0)
    F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n)]
    o=obj(V,F,mat,G,H)
    if axis=='x': xf(o,rot=(0,PI/2,0))
    return o
def ball(r,mat,g=None,sub=3,disp=0,ds=3,seed=0,sq=(1,1,1),power=2):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); V=[];F=[]
    for v in bm.verts:
        p=v.co.copy()
        if power!=2:
            k=(abs(p.x)**power+abs(p.y)**power+abs(p.z)**power)**(-1/power); p=p*k
        d=1+disp*nz(p,ds,seed); V.append(Vector((p.x*r*sq[0]*d,p.y*r*sq[1]*d,p.z*r*sq[2]*d)))
    for f in bm.faces: F.append([v.index for v in f.verts])
    bm.free(); G=[g(v) for v in V] if g else None
    return obj(V,F,mat,G)
def slab(w,d,t,mat,g=None,bev=.04,nx=8,ny=6,disp=0,seed=0,h=None,bend=0):
    """Rounded box with subdivided top, good for slices and blocks."""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(w,d,t),verts=bm.verts)
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,t*.48),segments=2,affect='EDGES',profile=.6)
    bmesh.ops.triangulate(bm,faces=bm.faces)
    bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>max(w,d)/3.2],cuts=2,use_grid_fill=True)
    bm.verts.ensure_lookup_table()
    for v in bm.verts:
        k=nz(v.co,4,seed)*disp; v.co*=1+k; v.co.z+=bend*(v.co.x/w*2)**2
    V=[v.co.copy() for v in bm.verts]; bm.verts.index_update(); F=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
    return obj(V,F,mat,[g(v) for v in V] if g else None,[h(v) for v in V] if h else None)
def sweep(pts,rad,mat,ns=6,g=None,h=None,flat=1,closed=False,caps=True):
    """Tube along points. rad: number or fn(t)."""
    n=len(pts); P=[Vector(p) for p in pts]; V=[];G=[];H=[]; up=Vector((0,0,1)); prev=None
    for i,p in enumerate(P):
        t=((P[(i+1)%n]-P[i-1]) if closed else (P[min(i+1,n-1)]-P[max(i-1,0)])).normalized()
        a=(prev-t*prev.dot(t)) if prev is not None else (up.cross(t) if abs(t.z)<.95 else Vector((1,0,0)).cross(t))
        a.normalize(); prev=a; b=t.cross(a); r=rad(i/(n-1)) if callable(rad) else rad
        for j in range(ns):
            q=j/ns*2*PI; V.append(p+a*cos(q)*r+b*sin(q)*r*flat); G.append(g(i/(n-1),q) if g else 0); H.append(h(i/(n-1),q) if h else 0)
    m=n if closed else n-1
    F=[(i*ns+j,i*ns+(j+1)%ns,((i+1)%n)*ns+(j+1)%ns,((i+1)%n)*ns+j) for i in range(m) for j in range(ns)]
    if caps and not closed: F+= [tuple(reversed(range(ns))),tuple((n-1)*ns+j for j in range(ns))]
    return obj(V,F,mat,G,H)
def leaf(L,W,stem,curl,ruf,mat,seed,th=.018,rib=.16):
    def fn(u,v):
        s=v*2-1; x=u*L
        blade=max(0,(u-stem)/(1-stem)); w=(rib*(1-.25*u))*(1-blade)+W*(math.sin(min(1,blade**.75)*PI*.93+.12)**.8)*min(1,blade*3) if blade>0 else rib*(1-.25*u)
        y=s*w; z=curl*(u-.35)**2*L+(s*s)*.10*L*(1 if u<stem else .45)+ruf*sin(u*17+seed+s*3)*abs(s)**1.5*blade+.03*nz((x,y,0),4,seed)
        return (x-L/2,y,z)
    return grid(16,8,fn,mat,g=lambda u,v:max(0,min(1,(u-stem+.04)*5))*(.45+.55*min(1,abs(v*2-1)*2.4+.12)),h=lambda u,v:u*9-abs(v*2-1)*2.6,thick=th)

ING={}
def ing(f): ING[f.__name__]=f; return f
R=random.Random(7)

# ---------- vegetables ----------
@ing
def bokchoy():
    m=M('bok',[(0,'#f3f6e4'),(.35,'#cfe3a0'),(.6,'#5d9c3c'),(1,'#2f6f2a')],nw=.14,ns=7,stripe=(6.28,'#a8cf7c',.10,.55),rough=.38)
    return [leaf(1.5,.36,.42,.16,.035,m,1,th=.03,rib=.20)]
@ing
def napa():
    m=M('napa',[(0,'#fbfaf0'),(.4,'#f0f1cf'),(.7,'#d5e394'),(1,'#9fc25a')],nw=.2,ns=6,stripe=(6.28,'#f4f4da',.14,.6),rough=.42)
    return [leaf(1.6,.46,.30,.10,.08,m,4,th=.035,rib=.30)]
@ing
def broccoli():
    s=M('brst',[(0,'#dbe8b0'),(1,'#9cc46a')],nw=.2,rough=.5); f=M('brfl',[(0,'#2f6a2c'),(.5,'#4d8f3a'),(1,'#8fbd58')],gw=0,off=.45,nw=.9,ns=26,rough=.75)
    P=[sweep([(-.42,0,0),(-.2,.01,0),(0,0,.02)],lambda t:.085+.02*t,s,9,g=lambda t,q:t)]
    for i,(x,y,z,r) in enumerate([(.16,0,.12,.17),(.1,.17,.03,.15),(.1,-.17,.03,.15),(.28,.1,.0,.14),(.28,-.1,.0,.14),(.12,0,-.13,.14),(.3,0,.08,.12)]):
        P.append(sweep([(-.04,0,0),(x*.6,y*.6,z*.6)],.045,s,6,g=lambda t,q:1)); P.append(xf(ball(r,f,sub=3,disp=.34,ds=7,seed=i),(x,y,z)))
    return P
@ing
def enoki():
    m=M('eno',[(0,'#e6d2a4'),(.25,'#f6ecd2'),(1,'#fffaf0')],nw=.1,rough=.4); P=[]
    for i in range(22):
        a=R.uniform(0,6.28); r=.17*math.sqrt(R.random()); y,z=cos(a)*r,sin(a)*r*.8; e=R.uniform(.36,.56); k=R.uniform(1.0,1.35); dy,dz=R.uniform(-.05,.05),R.uniform(-.04,.05)
        P.append(sweep([(-.52,y*.75,z*.75),(-.05,y*.95+dy*.4,z),(e,y*k+dy,z*k+dz)],.017,m,4,g=lambda t,q:.15+t*.8,caps=False))
        P.append(xf(ball(R.uniform(.036,.052),m,g=lambda v:1,sub=1,sq=(.75,1,1)),(e,y*k+dy,z*k+dz)))
    P.append(xf(ball(.2,m,g=lambda v:0,sub=2,disp=.25,ds=6,sq=(.45,1,.8)),(-.5,0,0)))
    return P
@ing
def woodear():
    m=M('wood',[(0,'#1d1210'),(.5,'#3c241c'),(1,'#7a5138')],gw=.55,nw=.4,ns=4,rough=.22); 
    def fn(u,v):
        a=v*2*PI; r=u*.34*(1+.22*sin(a*3+1)); return (cos(a)*r,sin(a)*r*.9,.13*u*u*sin(a*4+u*2)+.07*u*sin(a*7)+.05*(1-u))
    return [grid(6,26,fn,m,g=lambda u,v:u,closev=True,thick=.022)]
@ing
def corn():
    m=M('corn',[(0,'#f3dc94'),(.3,'#b9740f'),(.6,'#f0ae1c'),(1,'#ffdc55')],nw=.1,ns=5,rough=.3); L=.46
    def fn(u,v):
        a=v*2*PI; k=abs(sin(a*6))**.5*abs(sin(u*PI*5))**.45; r=.165+.07*k; return (u*L-L/2,cos(a)*r,sin(a)*r)
    P=[grid(10,24,fn,m,g=lambda u,v:.3+.7*abs(sin(v*2*PI*6))**.6*abs(sin(u*PI*5))**.6,closev=True)]
    for s in (-1,1):
        P.append(grid(2,24,lambda u,v:(s*(L/2-.012*(1-u)),cos(v*2*PI)*u*(.175+.02*abs(sin(v*2*PI*6))),sin(v*2*PI)*u*(.175+.02*abs(sin(v*2*PI*6)))),m,g=lambda u,v:0 if u<.5 else .25+.6*abs(sin(v*2*PI*6)),closev=True))
    return P
@ing
def potato():
    m=M('pot',[(0,'#f6e7ae'),(.8,'#efd88c'),(.93,'#d9b868'),(1,'#8c6438')],nw=.05,ns=9,rough=.4)
    return [revolve([(.001,.03),(.16,.032),(.27,.03),(.3,.012),(.3,-.012),(.27,-.03),(.001,-.03)],26,m,g=lambda t,a:[0,.4,.82,1,1,.82,0][round(t*6)],wob=.16,seed=2)]
@ing
def lotus():
    m=M('lot',[(0,'#fbf3e4'),(.7,'#f1e2c8'),(1,'#c79f78')],nw=.12,ns=8,rough=.38)
    c=bpy.data.curves.new('l','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=.038
    def ring(cx,cy,rx,ry,n,rot=0):
        s=c.splines.new('POLY'); s.points.add(n-1); s.use_cyclic_u=True
        for i in range(n):
            a=i/n*2*PI; x,y=cos(a)*rx,sin(a)*ry; s.points[i].co=(cx+x*cos(rot)-y*sin(rot),cy+x*sin(rot)+y*cos(rot),0,1)
    ring(0,0,.34,.325,20)
    for i in range(8): a=i/8*2*PI; ring(cos(a)*.205,sin(a)*.2,.066,.046,7,a)
    ring(0,0,.04,.04,6)
    o=bpy.data.objects.new('l',c); sc.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    V=[v.co.copy() for v in me.vertices]; F=[tuple(p.vertices) for p in me.polygons]
    def g(v):
        r=math.hypot(v.x,v.y); d=min([math.hypot(v.x-cos(i/8*2*PI)*.205,v.y-sin(i/8*2*PI)*.2) for i in range(8)]); return 1 if r>.315 else (.85 if d<.07 else .2)
    return [obj(V,F,m,g,smooth=False)]
@ing
def kelp():
    m=M('kel',[(0,'#16261a'),(.5,'#2c4a2a'),(1,'#57743a')],gw=.3,off=.2,nw=.4,ns=5,rough=.2)
    pts=[((sin(t)+2*sin(2*t))*.085,(cos(t)-2*cos(2*t))*.085,-sin(3*t)*.075) for t in [i/44*2*PI for i in range(44)]]
    P=[sweep(pts,.075,m,7,flat=.22,closed=True,g=lambda t,q:.5+.5*cos(q))]
    for s in (-1,1): P.append(sweep([(s*.1,.0,0),(s*.28,s*.06,.03),(s*.44,s*.04,-.02)],.085,m,7,flat=.16,g=lambda t,q:.5+.5*cos(q)))
    return P
# ---------- tofu, noodles ----------
@ing
def puff():
    m=M('puf',[(0,'#a8641f'),(.4,'#cf8d3a'),(.7,'#e3ae5c'),(1,'#f2d08a')],gw=0,off=.5,nw=.75,ns=7,rough=.7); return [ball(.24,m,sub=3,disp=.16,ds=3.2,seed=3,sq=(1,1,.88),power=5)]
@ing
def frozentofu():
    m=M('fro',[(0,'#dcc491'),(1,'#f3e6c2')],gw=0,off=.5,nw=.5,ns=4,speck=('#b4935a',13,.26),rough=.85); return [ball(.23,m,sub=3,disp=.09,ds=9,seed=5,power=7)]
@ing
def beancurd():
    m=M('bea',[(0,'#a5651f'),(.35,'#d4973f'),(.7,'#ecc069'),(1,'#f8dd98')],gw=0,off=.5,nw=.95,ns=8,rough=.55)
    def fn(u,v):
        a=u*2*PI*2.1; r=.05+.085*u*2; x=(v-.5)*1.05; return (x,cos(a)*r*1.25+.012*nz((x,a,0),5),sin(a)*r+.03*nz((x*3,a,1),2,3))
    return [grid(30,9,fn,m,thick=.02)]
@ing
def cheesetofu():
    m=M('che',[(0,'#f3cf6d'),(1,'#fdeaa8')],gw=0,off=.5,nw=.4,ns=3,rough=.35); return [ball(.2,m,sub=3,disp=.04,seed=2,power=6,sq=(1.05,1.05,.95))]
@ing
def fishtofu():
    m=M('fit',[(0,'#fbeecb'),(.45,'#f1cf86'),(.7,'#d99a45'),(1,'#b9742a')],nw=.35,ns=7,rough=.5); return [slab(.5,.42,.2,m,g=lambda v:.55+.35*(abs(v.z)>.08),bev=.05,disp=.05,seed=2)]
@ing
def ricecake():
    m=M('ric',[(0,'#efe7d6'),(1,'#fffdf6')],gw=0,off=.6,nw=.3,ns=3,rough=.25); return [revolve([(.001,-.33),(.06,-.325),(.078,-.3),(.08,0),(.078,.3),(.06,.325),(.001,.33)],14,m,wob=.06,axis='x')]
@ing
def instant():
    m=M('ins',[(0,'#c98f35'),(.5,'#efc668'),(1,'#fbe39c')],nw=.18,ns=8,rough=.5); W,D=1.0,.92; P=[]
    for s in (1,-1):
        def z(u,v): return .1+.045*sin(u*PI*2*8+sin(v*PI*2*6)*1.5)*1+.02*sin(v*PI*2*13)
        def fn(u,v): e=min(1,min(u,1-u)*12,)*min(1,min(v,1-v)*12); return ((u-.5)*W,(v-.5)*D,s*(z(u,v)*(.35+.65*e)))
        P.append(grid(34,24,fn,m,g=lambda u,v:.5+.5*sin(u*PI*2*8+sin(v*PI*2*6)*1.5)))
    P.append(slab(W*.97,D*.97,.13,m,g=lambda v:.2,bev=.03)); return P
def nest(m,seed,n=9,r0=.40,rad=.032):
    q=random.Random(seed); P=[]
    for i in range(n):
        a0=q.uniform(0,6.28); rr=r0*q.uniform(.45,1); cx,cy=q.uniform(-.06,.06),q.uniform(-.06,.06); z0=q.uniform(-.1,.13); k=q.uniform(.75,1.1); w=q.uniform(0,6)
        pts=[(cx+cos(a0+t*2*PI)*rr*(1+.10*sin(5*t*PI*2+w)),cy+sin(a0+t*2*PI)*rr*k*(1+.08*cos(4*t*PI*2+w)),z0*(1.4-rr/r0)+.055*sin(t*2*PI*3+w)) for t in [j/26 for j in range(26)]]
        P.append(sweep(pts,rad,m,4,closed=True,g=lambda t,s:.5+.5*sin(s)))
    return P
@ing
def glass(): return nest(M('gla',[(0,'#8f8798'),(.5,'#c9c0cb'),(1,'#f0eaf0')],gw=.6,nw=.2,off=.15,rough=.15),3)
@ing
def spinach(): return nest(M('spi',[(0,'#6f9a3c'),(.5,'#a6c765'),(1,'#d3e495')],gw=.6,nw=.2,off=.15,rough=.4),8,n=10,rad=.028)
# ---------- meat and eggs ----------
@ing
def spam():
    m=M('spa',[(0,'#d97f78'),(.5,'#ee9f95'),(1,'#f8bdb1')],gw=0,off=.5,nw=.6,ns=14,speck=('#fbd9cf',16,.16),rough=.4); return [slab(.74,.48,.085,m,bev=.035)]
@ing
def sausage():
    m=M('sau',[(0,'#8e2a1c'),(.5,'#c24a30'),(1,'#e2724e')],nw=.3,ns=5,rough=.22); P=[]
    pf=[(.001,-.5),(.06,-.49),(.1,-.45),(.115,-.39)]
    for c in (-.25,-.08,.09,.26): pf+=[(.118,c-.045),(.117,c-.02),(.092,c),(.117,c+.02),(.118,c+.045)]
    pf+=[(.115,.39),(.1,.45),(.06,.49),(.001,.5)]
    return [revolve(pf,14,m,g=lambda t,a:.95 if .1<pf[round(t*(len(pf)-1))][0]<.101 or pf[round(t*(len(pf)-1))][0]==.092 else .45,axis='x')]
def roll(m,seed):
    def fn(u,v):
        a=u*2*PI*2.4; r=.035+.055*a/PI; x=(v-.5)*.62+.03*sin(a*2+seed); return (x,cos(a)*r,sin(a)*r*.82+.012*sin(v*9+a*2))
    return [grid(34,7,fn,m,g=lambda u,v:u,h=lambda u,v:v,thick=.02)]
@ing
def beef(): return roll(M('bee',[(0,'#8f1f26'),(.42,'#b8343a'),(.6,'#d4696a'),(.72,'#f7ddd2'),(1,'#fdf0e6')],gw=0,off=.4,nw=.95,ns=4,nd=3,stretch=(.6,2.4,2.4),rough=.35),1)
@ing
def lamb(): return roll(M('lam',[(0,'#c9656a'),(.4,'#e08f90'),(.56,'#f3c3bb'),(.66,'#fdeee6'),(1,'#fffaf4')],gw=0,off=.46,nw=.95,ns=3.4,nd=3,stretch=(.6,2.2,2.2),rough=.35),4)
@ing
def porkbelly():
    m=M('por',[(0,'#e9a79c'),(.3,'#d98580'),(.45,'#fbe6dc'),(.6,'#fff3ea'),(.72,'#dd8a84'),(1,'#f7d8cb')],nw=.16,ns=5,rough=.35)
    def fn(u,v):
        x=(u-.5)*.95; y=(v-.5)*.42; return (x,y+.05*sin(u*7),.12*sin(u*PI*2.6)*(.6+.4*v)+.02*sin(v*9))
    return [grid(20,9,fn,m,g=lambda u,v:v,thick=.035)]
@ing
def chicken():
    m=M('chi',[(0,'#eeb3a1'),(.5,'#f8cfc0'),(1,'#fde8db')],gw=0,off=.5,nw=.6,ns=4,stretch=(1,3,1),rough=.3); return [ball(.22,m,sub=3,disp=.42,ds=1.7,seed=9,sq=(1.35,.9,.62))]
@ing
def quail():
    m=M('qua',[(0,'#f4ead6'),(1,'#fffcf2')],gw=0,off=.6,nw=.2,ns=2,rough=.18); return [ball(.145,m,sub=3,sq=(1.24,1,1),g=None)]
@ing
def fishball():
    m=M('fib',[(0,'#ece2cc'),(1,'#fffaf0')],gw=0,off=.6,nw=.35,ns=5,rough=.3); return [ball(.17,m,sub=3,disp=.05,ds=3)]
@ing
def blood():
    m=M('blo',[(0,'#4a1013'),(.6,'#6d1d1f'),(1,'#8f3230')],gw=0,off=.5,nw=.4,ns=4,rough=.15); return [ball(.19,m,sub=3,disp=.03,power=8)]
# ---------- seafood ----------
@ing
def cuttle():
    m=M('cut',[(0,'#e6dfe0'),(1,'#fffdfb')],gw=0,off=.6,nw=.3,ns=5,speck=('#8d7fa6',11,.14),rough=.3); return [ball(.175,m,sub=3,disp=.05,ds=3,seed=3)]
@ing
def shrimpball():
    m=M('shb',[(0,'#f0a084'),(.5,'#f9c3a9'),(1,'#ffe0cd')],gw=0,off=.5,nw=.6,ns=6,speck=('#e8673f',11,.17),rough=.35); return [ball(.17,m,sub=3,disp=.10,ds=4,seed=6)]
@ing
def crab():
    m=M('cra',[(0,'#fff8ee'),(.46,'#fdf0e4'),(.54,'#f0583a'),(1,'#d93c24')],nw=.04,ns=5,stripe=(60,'#ffd9c8',.25,.25),rough=.35)
    return [revolve([(.001,-.46),(.08,-.455),(.092,-.44),(.092,-.2),(.092,.2),(.092,.44),(.08,.455),(.001,.46)],20,m,g=lambda t,a:(.75 if sin(a)>-.1 else .2) if .2<t<.8 else (.75 if .1<t<.9 and sin(a)>-.1 else .2),h=lambda t,a:a/6.28*6,axis='x')]
@ing
def prawn():
    m=M('pra',[(0,'#d95a34'),(.35,'#f08a60'),(.65,'#f9b795'),(1,'#fde3d2')],nw=.16,ns=6,rough=.28); P=[]
    def c(t): a=-.5+t*4.0; return (cos(a)*.22*(1+.15*t),sin(a)*.22*(1+.15*t),0)
    n=33; P.append(sweep([c(i/n) for i in range(n+1)],lambda t:(.098*(1-.62*t)+.02)*(1+.09*(1-((t*7)%1)))*min(1,(t+.04)*9),m,9,g=lambda t,q:.25+.7*((t*7)%1),flat=1.1))
    e=Vector(c(1))
    for k in (-1,0,1):
        d=Vector((cos(3.5+1.57+k*.5),sin(3.5+1.57+k*.5),k*.12)); P.append(sweep([e,e+d*.1,e+d*.2],lambda t:.016+.045*sin(t*PI*.8),m,6,flat=.25,g=lambda t,q:.1))
    return P
@ing
def fishslice():
    m=M('fis',[(0,'#e9b7a6'),(.25,'#f8e3d6'),(1,'#fffaf3')],nw=.2,ns=4,stripe=(26,'#f3d9cb',.3,.55),rough=.3); return [slab(.78,.42,.1,m,g=lambda v:min(1,(v.y+.21)*3.2),h=lambda v:v.x+abs(v.y),bev=.045,disp=.16,seed=5,bend=.07)]
@ing
def squid():
    m=M('squ',[(0,'#fffaf4'),(.6,'#f7e9e4'),(1,'#c79ab0')],nw=.2,ns=9,rough=.25)
    pts=[(cos(a)*.22*(1+.05*sin(3*a)),sin(a)*.2,.03*sin(2*a)) for a in [i/30*2*PI for i in range(30)]]
    return [sweep(pts,.055,m,8,closed=True,flat=1.5,g=lambda t,q:max(0,-cos(q)))]
@ing
def octopus():
    m=M('oct',[(0,'#7d3550'),(.5,'#b0607f'),(1,'#eeb9c4')],nw=.4,ns=7,rough=.22); P=[xf(ball(.17,m,g=lambda v:.4,sub=3,disp=.08,sq=(1,1,1.15)),(0,0,.16))]
    for i in range(8):
        a=i/8*2*PI; c=R.uniform(.7,1.2)
        P.append(sweep([(cos(a+b*t)*(.08+.28*t),sin(a+b*t)*(.08+.28*t),.06-.2*t+.22*c*t**3) for b in [R.uniform(-.5,.6)] for t in [j/8 for j in range(9)]],lambda t:.052*(1-.72*t),m,6,g=lambda t,q:.45+.5*max(0,-sin(q))))
    return P
@ing
def clam():
    m=M('cla',[(0,'#8d6c49'),(.4,'#c3a074'),(.75,'#e6cfa6'),(1,'#f6ead0')],nw=.3,ns=5,stripe=(30,'#a27c52',.35,.7),rough=.4); i_=M('clm',[(0,'#f5c08b'),(1,'#fde0b8')],gw=0,off=.5,nw=.5,rough=.3); P=[]
    for s,t in ((1,.28),(-1,0)):
        o=grid(9,20,lambda u,v:(cos(v*2*PI)*.27*u+.02*(1-u),sin(v*2*PI)*.235*u,s*.125*(1-u*u)**.6),m,g=lambda u,v:1-u*.7,h=lambda u,v:u,closev=True,thick=.02)
        P.append(xf(xf(o,(.27,0,0)),(-.27,0,s*.01),(0,-t*s,0)))
    P.append(xf(ball(.15,i_,sub=2,sq=(1.1,1,.4)),(.05,0,.05))); return P
@ing
def mussel():
    m=M('mus',[(0,'#0f1524'),(.6,'#273352'),(1,'#5b6f94')],nw=.3,ns=5,stripe=(34,'#0b0f1a',.35,.6),rough=.18); i_=M('mum',[(0,'#d9752c'),(.5,'#f2a04e'),(1,'#fbc887')],gw=0,off=.5,nw=.6,ns=5,rough=.3); n_=M('mun',[(0,'#aeb9cc'),(1,'#e8ecf4')],nw=.3,rough=.15)
    def sh(u,v,k=1): a=v*2*PI; w=.17*(1-.35*cos(a)); return (cos(a)*.34*u*k,sin(a)*w*u*k,-.13*(1-u*u)**.6)
    return [grid(8,20,sh,m,g=lambda u,v:1-u,h=lambda u,v:u,closev=True),grid(6,20,lambda u,v:tuple(Vector(sh(u,v,.95))+Vector((0,0,.015))),n_,g=lambda u,v:u,closev=True),xf(ball(.17,i_,sub=2,disp=.25,ds=3,sq=(1.25,.62,.42)),(.01,0,-.03))]

# ---------- more, from the shops' own chillers ----------
@ing
def kingoyster(): # a king oyster mushroom cut lengthwise
    m=M('kgo',[(0,'#e9dcc2'),(.55,'#f6eedd'),(.8,'#c9a77c'),(1,'#9a774f')],gw=0,off=.5,nw=.3,ns=4,stretch=(1,4,1),rough=.45)
    return [revolve([(.001,-.42),(.1,-.41),(.12,-.3),(.11,0),(.13,.2),(.2,.3),(.22,.36),(.17,.42),(.001,.44)],18,m,g=lambda t,a:.5+.5*(t>.75),axis='x',wob=.05,seed=3)]
@ing
def shiitake():
    c=M('shi',[(0,'#3a2112'),(.5,'#5e3a1f'),(1,'#8a5a32')],gw=0,off=.5,nw=.6,ns=6,speck=('#c8a57a',9,.2),rough=.5); g=M('shg',[(0,'#d8c4a2'),(1,'#f0e2c8')],gw=0,off=.5,nw=.3,rough=.6)
    return [revolve([(.001,.12),(.15,.11),(.24,.06),(.26,.02),(.001,.03)],22,c,wob=.08,seed=5),revolve([(.001,.02),(.25,.02),(.001,-.0)],22,g),xf(revolve([(.04,-.14),(.045,.02)],10,g),(0,0,0))]
@ing
def friedegg():
    w=M('feg',[(0,'#c9883a'),(.3,'#f4e6cc'),(1,'#fffaf0')],gw=0,off=.5,nw=.5,ns=5,rough=.4); y=M('fey',[(0,'#f29a16'),(1,'#ffc23a')],gw=0,off=.5,nw=.2,rough=.15)
    return [grid(6,30,lambda u,v:(cos(v*2*PI)*.34*u*(1+.12*sin(v*2*PI*3+1)),sin(v*2*PI)*.3*u*(1+.1*cos(v*2*PI*4)),.03*(1-u*u)+.01*sin(v*30)*u),w,g=lambda u,v:1-u*.8,closev=True,thick=.02),xf(ball(.1,y,sub=3,sq=(1,1,.55)),(.04,.02,.04))]
@ing
def scallop(): # a half-shell scallop
    s=M('scs',[(0,'#b8664a'),(.5,'#e2a07c'),(1,'#f6d8bf')],nw=.3,ns=5,stripe=(40,'#c9805e',.3,.6),rough=.4); m=M('scm',[(0,'#efe2cc'),(1,'#fffaf0')],gw=0,off=.5,nw=.3,rough=.25); r=M('scr',[(0,'#e86a2a'),(1,'#ffa25a')],gw=0,off=.5,rough=.3)
    return [grid(8,24,lambda u,v:(cos(v*PI*1.5-PI*.25)*.34*u,sin(v*PI*1.5-PI*.25)*.34*u-.1,.06*u*u+.012*abs(sin(v*PI*14))*u),s,g=lambda u,v:u,closev=False,thick=.02),xf(ball(.11,m,sub=2,sq=(1,1,.55)),(0,.04,.06)),xf(ball(.06,r,sub=2,sq=(1.8,.6,.35)),(.0,.16,.05))]
@ing
def beansprout():
    m=M('bsp',[(0,'#e6e8c8'),(.6,'#fbfbef'),(1,'#fffff8')],gw=0,off=.5,nw=.2,rough=.35); h=M('bsh',[(0,'#d2c860'),(1,'#f0e890')],gw=0,off=.5,rough=.4); q=random.Random(21); P=[]
    for i in range(16):
        x,y,t=q.uniform(-.15,.15),q.uniform(-.12,.12),q.uniform(0,6.28); L=q.uniform(.22,.34); b=q.uniform(-.06,.06)
        e=(x+cos(t)*L,y+sin(t)*L,.04+b); P.append(sweep([(x,y,.02),((x+e[0])/2+b,(y+e[1])/2-b,.05),e],.018,m,5)); P.append(xf(ball(.03,h,sub=1,sq=(1.3,1,1)),e))
    return P
@ing
def purplenoodle(): return nest(M('pnd',[(0,'#4a2a5a'),(.5,'#7a4a8e'),(1,'#a878b8')],gw=.6,nw=.2,off=.15,rough=.2),12,n=10,rad=.03)
@ing
def udon():
    m=M('udn',[(0,'#e9dfc8'),(1,'#fffbf0')],gw=0,off=.5,nw=.25,rough=.3); P=[]
    return [slab(.66,.5,.2,m,bev=.06)]+[xf(sweep([(-.3,y,.11),(0,y+.03*sin(y*30),.12),(.3,y,.11)],.035,m,6),(0,0,0)) for y in (-.18,-.09,0,.09,.18)]
@ing
def meatball():
    m=M('mtb',[(0,'#8a5a42'),(.5,'#b78466'),(1,'#d8ac8e')],gw=0,off=.5,nw=.6,ns=8,speck=('#6a3e2a',14,.2),rough=.55); return [ball(.17,m,sub=3,disp=.12,ds=6,seed=8)]
@ing
def roeball():
    m=M('rob',[(0,'#efe2c8'),(1,'#fff8ea')],gw=0,off=.5,nw=.3,speck=('#f08a2a',22,.24),rough=.3); return [ball(.17,m,sub=3,disp=.05,ds=3,seed=11)]
@ing
def lobsterball():
    m=M('lob',[(0,'#e4552a'),(.5,'#f58a4e'),(1,'#ffc6a0')],gw=0,off=.4,nw=.7,ns=5,speck=('#fff0e0',12,.14),rough=.35); return [ball(.17,m,sub=3,disp=.06,ds=4,seed=13,sq=(1.1,1,1))]
@ing
def lettuce():
    m=M('let',[(0,'#e8f2c8'),(.4,'#b8dc7a'),(1,'#6fae3e')],nw=.2,ns=6,stripe=(6.28,'#d8ecaa',.12,.6),rough=.45); return [leaf(1.1,.55,.12,.2,.14,m,9,th=.02,rib=.12)]
@ing
def carrot():
    m=M('car',[(0,'#e2621a'),(.6,'#f08a32'),(1,'#f8b060')],gw=0,off=.5,nw=.3,rough=.4)
    return [revolve([(.001,-.03),(.16,-.03),(.18,-.015),(.18,.015),(.16,.03),(.001,.03)],22,m,g=lambda t,a:.4,wob=.04,seed=4)]
@ing
def okra():
    m=M('okr',[(0,'#3f7a2a'),(.5,'#5f9a3c'),(1,'#9ac46a')],nw=.2,ns=6,rough=.4)
    return [revolve([(.001,-.4),(.05,-.36),(.08,-.2),(.085,.1),(.07,.28),(.05,.34),(.03,.42),(.001,.44)],10,m,g=lambda t,a:.5+.5*cos(a*5),axis='x')]
@ing
def youtiao():
    m=M('ytt',[(0,'#a8601a'),(.4,'#d4923c'),(.8,'#ecc068'),(1,'#f6dc98')],gw=0,off=.5,nw=.8,ns=6,rough=.6)
    return [xf(ball(.1,m,sub=3,disp=.3,ds=5,seed=s_,sq=(3.4,1,.9)),(0,(s_-.5)*.15,0)) for s_ in (0,1)]
@ing
def dumpling():
    m=M('dmp',[(0,'#efe6d0'),(1,'#fffbf2')],gw=0,off=.5,nw=.3,rough=.3)
    return [grid(12,24,lambda u,v:(cos(v*2*PI)*.24*sin(u*PI)*(1+.06*sin(v*2*PI*9)*(u>.5)),sin(v*2*PI)*.14*sin(u*PI),.16*(1-cos(u*PI))/2+.02*sin(v*2*PI*9)*(u>.8)),m,closev=True)]
@ing
def tako(): # a slice of boiled octopus leg with its suckers
    m=M('tak',[(0,'#8a2a3a'),(.5,'#b84a5a'),(1,'#f0d8d0')],gw=0,off=.4,nw=.3,rough=.3); w=M('taw',[(0,'#f6ecea'),(1,'#fffaf8')],gw=0,rough=.3)
    return [revolve([(.001,-.05),(.17,-.05),(.20,0),(.17,.05),(.001,.05)],16,m,g=lambda t,a:.45*(sin(a)>.3)),revolve([(.001,-.056),(.135,-.054),(.135,.054),(.001,.056)],14,w)]+[xf(ball(.042,w,sub=1),(cos(a)*.185,sin(a)*.185,0)) for a in (3.5,4.1,4.7,5.3,5.9)]
@ing
def taukwa():
    m=M('tkw',[(0,'#e6d0a0'),(.6,'#f2e2bc'),(1,'#fbf2dc')],gw=0,off=.5,nw=.4,ns=6,rough=.6); return [slab(.42,.42,.18,m,bev=.03,disp=.04,seed=7)]
@ing
def mantou(): # a deep-fried mini bun
    m=M('mtu',[(0,'#b8701e'),(.4,'#e2a440'),(1,'#f8dc92')],gw=0,off=.5,nw=.6,ns=6,rough=.5); return [ball(.17,m,sub=3,disp=.05,ds=3,seed=2,sq=(1.15,1,.9))]
@ing
def otah(): # a cheese otah in its banana-leaf wrap
    l=M('ota',[(0,'#3e6a2a'),(.5,'#6a8e3a'),(1,'#a4b86a')],nw=.2,ns=6,stripe=(28,'#527a30',.2,.6),rough=.4); f=M('otf',[(0,'#d2552a'),(1,'#f0884a')],gw=0,off=.5,nw=.4,rough=.5)
    return [slab(.7,.26,.08,l,bev=.03),xf(slab(.6,.18,.04,f,bev=.02),(0,0,.05))]
@ing
def bamboo():
    m=M('bmb',[(0,'#d8c48a'),(.5,'#ecdcaa'),(1,'#f8eed2')],nw=.2,ns=6,stripe=(40,'#e2cf98',.25,.6),rough=.4)
    return [grid(10,8,lambda u,v:((u-.5)*.5,(v-.5)*.32*(1-.4*abs(u-.5)*2),.06*sin(v*PI)*(1-u*.5)),m,thick=.04)]
@ing
def pumpkin():
    s=M('pmk',[(0,'#3e6a2a'),(1,'#6a8e3a')],nw=.2,rough=.4); f=M('pmf',[(0,'#e88a1a'),(1,'#f8b04a')],gw=0,off=.5,nw=.3,rough=.5)
    return [grid(8,10,lambda u,v:((u-.5)*.6,(v-.5)*.2+.05*sin(u*PI),.0),f,thick=.12),xf(grid(8,2,lambda u,v:((u-.5)*.6,.1+.05*sin(u*PI)+.015*v,.0),s,thick=.12),(0,0,0))]

@ing
def cauliflower():
    s=M('cfs',[(0,'#e6ecc0'),(1,'#c3d69a')],nw=.2,rough=.5); f=M('cff',[(0,'#e0d3ab'),(.5,'#f3ead0'),(1,'#fffaf0')],gw=0,off=.45,nw=.8,ns=24,rough=.7)
    P=[sweep([(-.40,0,0),(-.2,.01,0),(0,0,.02)],lambda t:.09+.03*t,s,9,g=lambda t,q:t)]
    for i,(x,y,z,r) in enumerate([(.15,0,.12,.18),(.1,.17,.03,.16),(.1,-.17,.03,.16),(.27,.1,.0,.14),(.27,-.1,.0,.14),(.12,0,-.13,.14),(.29,0,.08,.12)]):
        P.append(sweep([(-.04,0,0),(x*.6,y*.6,z*.6)],.05,s,6,g=lambda t,q:1)); P.append(xf(ball(r,f,sub=3,disp=.24,ds=6,seed=i+20),(x,y,z)))
    return P
@ing
def oystermush(): # a small clump of fan-shaped caps on pale stems
    c=M('oyc',[(0,'#7d6f63'),(.5,'#a8998a'),(1,'#cfc3b4')],gw=.6,nw=.3,ns=5,rough=.45); s=M('oys',[(0,'#efe5d2'),(1,'#fbf6ea')],gw=0,off=.5,nw=.3,rough=.5); P=[]
    for k,(a,d,r,z) in enumerate(((0,.16,.21,.06),(1.1,.14,.17,.0),(-1.0,.15,.18,.02),(.3,.05,.13,.12))):
        x,y=cos(a)*d,sin(a)*d; P.append(xf(grid(6,18,lambda u,v,r=r,k=k:(cos(v*2*PI)*r*u*(1+.07*sin(v*2*PI*3+k)),sin(v*2*PI)*r*u*(1+.06*sin(v*2*PI*4+k)),.05*(1-u*u)-.03*u**3),c,g=lambda u,v:u,closev=True,thick=.03),(x+.06,y,z),(0,.25,a)))
        P.append(sweep([(-.34,y*.25,-.06),(-.1,y*.6,-.03),(x+.02,y,z)],lambda t:.045+.02*t,s,7,g=lambda t,q:t))
    return P
@ing
def konjac(): # thin konjac noodles tied in a knot
    m=M('kon',[(0,'#b9b8b0'),(.5,'#d8d7cf'),(1,'#f2f1ec')],gw=.5,off=.2,nw=.3,ns=5,speck=('#6f6a60',16,.16),rough=.18); P=[]
    for j in range(3):
        q=j/3*2*PI; pts=[((sin(t)+2*sin(2*t))*.080+cos(q+t*2)*.045,(cos(t)-2*cos(2*t))*.080+sin(q+t*2)*.045,-sin(3*t)*.07+sin(q)*.03) for t in [i/22*2*PI for i in range(22)]]
        P.append(sweep(pts,.040,m,5,closed=True,g=lambda t,q:.5+.5*cos(q)))
    return P
@ing
def intestine(): # braised pork intestine, a short curled tube
    o=M('ini',[(0,'#8f5540'),(.5,'#bd8064'),(1,'#e2b598')],gw=.4,off=.2,nw=.5,ns=5,rough=.28); d=M('ind',[(0,'#6a3527'),(1,'#93553f')],gw=0,off=.5,nw=.3,rough=.5); pts=[(cos(t)*.21,sin(t)*.19,.03*sin(t*2)) for t in [.3+i/22*4.7 for i in range(23)]]
    P=[sweep(pts,lambda t:.098+.012*sin(t*44),o,10,g=lambda t,q:.5+.5*cos(q))]
    for t in (.3,5.0): P.append(xf(ball(.062,d,sub=2),(cos(t)*.21+(.030*sin(t) if t<1 else -.030*sin(t)),sin(t)*.19-(.030*cos(t) if t<1 else -.030*cos(t)),.03*sin(t*2))))
    return P
@ing
def babycorn():
    m=M('bbc',[(0,'#e8c65a'),(.5,'#f3dc86'),(1,'#fbf0bc')],nw=.2,ns=6,rough=.35)
    return [revolve([(.001,-.42),(.07,-.41),(.085,-.36)]+[(.088-.03*(i/14)**2+.005*(i%2),-.34+i*.048) for i in range(15)]+[(.03,.40),(.001,.43)],12,m,g=lambda t,a:.5+.4*cos(a*6),axis='x')]

ORDER=['bokchoy','napa','broccoli','enoki','woodear','corn','potato','lotus','kelp','puff','frozentofu','beancurd','cheesetofu','fishtofu','ricecake','instant','glass','spinach','spam','sausage','beef','lamb','porkbelly','chicken','quail','fishball','blood','cuttle','shrimpball','crab','prawn','fishslice','squid','octopus','clam','mussel','kingoyster','shiitake','friedegg','scallop','beansprout','purplenoodle','udon','meatball','roeball','lobsterball','lettuce','carrot','okra','youtiao','dumpling','tako','taukwa','mantou','otah','bamboo','pumpkin','cauliflower','oystermush','konjac','intestine','babycorn']
G=8
if SET!='food': ING.clear(); exec(compile(open(os.path.join(HERE,SET+'.py')).read(),SET,'exec'))
assert sorted(ORDER)==sorted(ING), set(ORDER)^set(ING)
objs=[]
for n in ORDER:
    o=join(ING[n](),n)
    V=np.array([v.co for v in o.data.vertices]); c=(V.min(0)+V.max(0))/2; o.data.transform(Matrix.Translation(-Vector(c)))
    objs.append(o)
# ---------- unwrap each into its own atlas tile ----------
SIZE=1024 if QUICK else 2048; pad=.006
for i,o in enumerate(objs):
    o.location=((i%9)*3,-(i//9)*3,0)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.012,correct_aspect=False,scale_to_bounds=True); bpy.ops.object.mode_set(mode='OBJECT')
    uv=o.data.uv_layers[0].data; a=np.empty(len(uv)*2,'f'); uv.foreach_get('uv',a); a=a.reshape(-1,2); a=np.clip(a,0,1)
    a=(a*(1-2*pad*G)+pad*G+np.array([i%G,G-1-i//G]))/G; uv.foreach_set('uv',a.ravel().astype('f')); o.data.uv_layers[0].active_render=True
# ---------- bake ----------
sc.render.engine='CYCLES'; sc.cycles.samples=16 if QUICK else 96; sc.cycles.use_denoising=False
try:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
    for d in pr.devices: d.use=True
    sc.cycles.device='GPU'
except Exception as e: print('CPU bake',e)
w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=.5
def bake(kind,size,cs,**k):
    import time; t0=time.time(); sc.cycles.samples=(16 if QUICK else 48) if kind=='AO' else 4
    img=bpy.data.images.new(kind,size,size,float_buffer=False); img.colorspace_settings.name=cs
    for m in bpy.data.materials:
        if not m.node_tree: continue
        n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=img; m.node_tree.nodes.active=n
    bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active=objs[0]
    sc.render.bake.margin=6; bpy.ops.object.bake(type=kind,**k)
    a=np.empty(size*size*4,'f'); img.pixels.foreach_get(a); print('BAKE',kind,round(time.time()-t0)); return a.reshape(size,size,4)
col=bake('DIFFUSE',SIZE,'sRGB',pass_filter={'COLOR'}); ao=bake('AO',SIZE,'Non-Color'); ro=bake('ROUGHNESS',SIZE//2,'Non-Color')
k=np.clip(ao[...,:1],0,1)**.85; warm=np.array([.10,.055,.05]); out=col.copy(); out[...,:3]=col[...,:3]*(k+(1-k)*(.28+warm*2))
def save(a,name,cs):
    im=bpy.data.images.new(name,a.shape[1],a.shape[0]); im.colorspace_settings.name=cs; b=a.copy(); b[...,3]=1; im.pixels.foreach_set(b.ravel().astype('f')); im.filepath_raw=os.path.join(OUT,name+'.png'); im.file_format='PNG'; im.save(); return im
tex=save(out,SET+'_color','sRGB'); rough=save(ro,SET+'_rough','Non-Color')
# ---------- one shared material, then export ----------
m=bpy.data.materials.new('food'); m.use_nodes=True; N=m.node_tree.nodes; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); t=N.new('ShaderNodeTexImage'); t.image=tex; m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']); t2=N.new('ShaderNodeTexImage'); t2.image=rough; m.node_tree.links.new(t2.outputs[0],b.inputs['Roughness'])
tot=0
for o in objs:
    o.data.materials.clear(); o.data.materials.append(m); o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons))
    for a in ('g','h'):
        if a in o.data.attributes: o.data.attributes.remove(o.data.attributes[a])
    n=sum(len(p.vertices)-2 for p in o.data.polygons); tot+=n; print('TRI',o.name,n)
print('TOTAL',tot)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,SET+'.blend'))
loc=[o.location.copy() for o in objs]
for o in objs: o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,SET+'_raw.glb'),export_materials='NONE',export_yup=True)
for o,l in zip(objs,loc): o.location=l
# ---------- preview sheet ----------
for o in objs: s=1.9/max(o.dimensions); o.scale=(s,s,s)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); cam.data.type='ORTHO'; cam.data.ortho_scale=27; cam.location=(12,-4.5-14,17); cam.rotation_euler=(math.radians(40),0,0); sc.camera=cam
L=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); L.data.energy=3; L.data.angle=.3; L.rotation_euler=(.7,.35,0); sc.collection.objects.link(L)
w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.75,.8,.85,1); bg.inputs[1].default_value=.75
sc.render.film_transparent=False; sc.view_settings.view_transform='Standard'; sc.render.resolution_x=1600; sc.render.resolution_y=820; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.filepath=os.path.join(OUT,SET+'_preview.png'); bpy.ops.render.render(write_still=True)

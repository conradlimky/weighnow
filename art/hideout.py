"""A Hot Hideout shop. Metres, +Y = into the shop, Z up. Bakes light into 2 texture atlases + vertex colours.
Run: blender -b --factory-startup -P art/hideout.py [-- --quick]"""
import bpy, bmesh, math, random, os, sys, time
import numpy as np
from mathutils import Vector, Matrix, Euler, noise
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); OUT=os.path.join(HERE,'build'); os.makedirs(OUT,exist_ok=True)
QUICK='--quick' in sys.argv; DETAIL='--detail' in sys.argv; LOOK='--look' in sys.argv  # --detail: only people, plants and lamps changed, keep the baked textures
PI=math.pi; sin=math.sin; cos=math.cos; R=random.Random(11)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def rgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)
MATS={}
def mat(name,c,c2=None,scale=4,stretch=(1,1,1),emit=0,brick=None,hard=False):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; b=next(n for n in N if n.type=='BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value=.8; b.inputs['Specular IOR Level'].default_value=0
    if emit:
        b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*rgb(c),1); b.inputs['Emission Strength'].default_value=emit
    elif c2 or brick:
        tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; L.new(tc.outputs['Object'],mp.inputs[0])
        col=None
        if c2:
            nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=6; L.new(mp.outputs[0],nz.inputs['Vector'])
            r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.46 if hard else .3; r.color_ramp.elements[1].position=.54 if hard else .7; r.color_ramp.elements[0].color=(*rgb(c),1); r.color_ramp.elements[1].color=(*rgb(c2),1); L.new(nz.outputs[0],r.inputs[0]); col=r.outputs[0]
        if brick:
            w,h,g,gc,ax=brick; bt=N.new('ShaderNodeTexBrick'); bt.inputs['Scale'].default_value=1; bt.inputs['Brick Width'].default_value=w; bt.inputs['Row Height'].default_value=h; bt.inputs['Mortar Size'].default_value=g; bt.inputs['Mortar Smooth'].default_value=.2
            rt=N.new('ShaderNodeMapping'); rt.inputs['Rotation'].default_value=ax; L.new(tc.outputs['Object'],rt.inputs[0]); L.new(rt.outputs[0],bt.inputs['Vector'])
            for k in ('Color1','Color2'):
                if col: L.new(col,bt.inputs[k])
                else: bt.inputs[k].default_value=(*rgb(c),1)
            bt.inputs['Mortar'].default_value=(*rgb(gc),1); col=bt.outputs['Color']
        L.new(col,b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(*rgb(c),1)
    MATS[name]=m; return m
GROUP={'room':[],'props':[],'detail':[],'signs':[]}; cur='room'
def add(me,m,g=None,smooth=False):
    me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons)); o=bpy.data.objects.new('p',me); sc.collection.objects.link(o); GROUP[g or cur].append(o); return o
def box(c,s,m,g=None,bev=0,rot=(0,0,0),seg=1,smooth=False):
    """c = centre, s = full size"""
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=s,verts=bm.verts)
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,affect='EDGES',profile=.6)
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4(),verts=bm.verts); me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); return add(me,m,g,smooth)
def lohi(a,b,m,**k): return box([(x+y)/2 for x,y in zip(a,b)],[abs(y-x) for x,y in zip(a,b)],m,**k)
def mesh(V,F,m,g=None,smooth=False):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V],[],F); me.update(); return add(me,m,g,smooth)
def lathe(pf,c,m,n=16,g=None,smooth=True,scale=(1,1,1),rot=(0,0,0)):
    V=[];k=len(pf); M=Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*scale,1))
    for r,z in pf: V+=[M@Vector((cos(j/n*2*PI)*r,sin(j/n*2*PI)*r,z)) for j in range(n)]
    return mesh(V,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n)],m,g,smooth)
def ell(c,r,m,g=None,sub=2,rot=(0,0,0),cut=None):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    if cut is not None: bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=cut[0],plane_no=cut[1],clear_outer=True)
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*r,1)),verts=bm.verts); me=bpy.data.meshes.new('e'); bm.to_mesh(me); bm.free(); return add(me,m,g,True)
def tube(pts,r,m,n=6,g=None,r2=None):
    P=[Vector(p) for p in pts];V=[];prev=None;k=len(P)
    for i,p in enumerate(P):
        t=(P[min(i+1,k-1)]-P[max(i-1,0)]).normalized(); a=(prev-t*prev.dot(t)) if prev is not None else (Vector((0,0,1)).cross(t) if abs(t.z)<.95 else Vector((1,0,0)).cross(t)); a.normalize(); prev=a; b=t.cross(a); q=r+(r2-r)*i/(k-1) if r2 else r
        V+=[p+a*cos(j/n*2*PI)*q+b*sin(j/n*2*PI)*q for j in range(n)]
    F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n)]+[tuple(reversed(range(n))),tuple((k-1)*n+j for j in range(n))]
    return mesh(V,F,m,g,True)
F_LG=bpy.data.fonts.load(os.path.join(HERE,'../node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff'))
F_CN=bpy.data.fonts.load('/System/Library/Fonts/STHeiti Medium.ttc')
def text(s,size,loc,rot,m,ext=.0,font=None,align='CENTER',g='signs',off=0,res=1):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=font or F_LG; c.size=size; c.extrude=ext; c.offset=off; c.align_x=align; c.align_y='CENTER'; c.resolution_u=res
    o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    me.transform(Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()); return add(me,m,g)
def light(kind,loc,e,col='#ffffff',size=(1,1),rot=(0,0,0)):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=rgb(col)
    if kind=='AREA': l.shape='RECTANGLE'; l.size,l.size_y=size
    elif kind=='POINT': l.shadow_soft_size=size[0]
    o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=rot; sc.collection.objects.link(o)

# ---------- palette ----------
BLACK=mat('black','#1d1c1f','#29272a',3); STONE=mat('stone','#1a1a1e','#33323a',7); FLOOR=mat('floor','#b4aaa0','#c7beb4',2.2,brick=(1.2,.6,.006,'#857c74',(0,0,0)))
OUTF=mat('outf','#7d7b7c','#8f8d8d',2,brick=(.6,.6,.008,'#59585a',(0,0,0))); RED=mat('red','#c5241f'); DRED=mat('dred','#8e1b1c'); MESHR=mat('meshr','#b9363a','#c94448',60)
WOOD=mat('wood','#b98550','#d6a66e',5,(1,1,9)); WOODB=mat('woodb','#9c6a41','#ba8556',5,(6,1,1)); STEEL=mat('steel','#9da3a8','#b3b8bc',3,(1,1,14)); STEELD=mat('steeld','#83888c','#9aa0a4',3,(14,1,1)); WHITE=mat('white','#eeece8'); TUBW=mat('tubw','#f3f5f5'); TUBB=mat('tubb','#1b1b1d')
TABLE=mat('table','#e9e6e1','#f3f1ed',3); SEAT=mat('seat','#1c1b1d'); LEATH=mat('leath','#b3201d','#c22a25',6); NAVY=mat('navy','#23262d'); CREAM=mat('cream','#fff3df')
LEDW=mat('ledw','#fff1da',emit=9); LEDC=mat('ledc','#f2f8ff',emit=12); NEON=mat('neon','#ff9a6a',emit=7); BULB=mat('bulb','#ffd08a',emit=16)
GOLD=mat('gold','#c58d45'); GLASS=mat('glass','#ffac52',emit=1.15)
H=3.3; X=4.5; Y1=10.0
# ---------- room shell ----------
cur='room'
lohi((-X,0,-.05),(X,Y1,0),FLOOR)
lohi((-X,Y1,0),(X,Y1+.1,H),STONE); lohi((X,0,0),(X+.1,Y1,H),STONE); lohi((-X-.1,0,0),(-X,Y1,H),DRED)
lohi((-X,0,H),(X,Y1,H+.08),BLACK)
# red lit slat wall on the left
n=74
for i in range(n):
    y=1.2+i*(6.9/n); box((-X+.035,y,1.95),(.07,.05,2.3),RED)
lohi((-X,1.1,3.08),(-X+.16,8.2,3.16),BLACK); lohi((-X+.01,1.15,3.05),(-X+.12,8.15,3.075),LEDW); lohi((-X+.01,1.15,.78),(-X+.10,8.15,.80),LEDW)
lohi((-X,0,0),(-X+.14,1.1,H),STONE); lohi((-X,8.2,0),(-X+.14,Y1,H),STONE)
# ceiling tray: red mesh border with timber lattice and LED line
tx0,tx1,ty0,ty1=-1.35,2.75,1.7,7.6
for a,b in (((tx0+.03,ty0+.03),(tx1-.03,ty0+.7)),((tx0+.03,ty1-.7),(tx1-.03,ty1-.03)),((tx0+.03,ty0+.7),(tx0+.7,ty1-.7)),((tx1-.7,ty0+.7),(tx1-.03,ty1-.7))): lohi((*a,3.06),(*b,3.12),MESHR)
for a,b in (((tx0,ty0),(tx1,ty0+.04)),((tx0,ty1-.04),(tx1,ty1)),((tx0,ty0+.04),(tx0+.04,ty1-.04)),((tx1-.04,ty0+.04),(tx1,ty1-.04))): lohi((*a,3.0),(*b,H),BLACK)
ix0,ix1,iy0,iy1=tx0+.7,tx1-.7,ty0+.7,ty1-.7
for a,b in (((ix0,iy0),(ix1,iy0+.03)),((ix0,iy1-.03),(ix1,iy1)),((ix0,iy0+.03),(ix0+.03,iy1-.03)),((ix1-.03,iy0+.03),(ix1,iy1-.03))): lohi((*a,3.03),(*b,3.07),LEDW)
for k in range(-3,8):
    for s in (1,-1):
        c=iy0+k*.78; pts=[]
        x0,x1=ix0,ix1; ya,yb=(c,c+(x1-x0)*s)
        # clip the diagonal to the tray
        t0,t1=0,1
        for lim,sg in ((iy0,1),(iy1,-1)):
            fa,fb=(ya-lim)*sg,(yb-lim)*sg
            if fa<0 and fb<0: t1=-1
            elif fa<0: t0=max(t0,fa/(fa-fb))
            elif fb<0: t1=min(t1,fa/(fa-fb))
        if t1-t0>.06:
            p=Vector((x0+(x1-x0)*t0,ya+(yb-ya)*t0,3.16)); q=Vector((x0+(x1-x0)*t1,ya+(yb-ya)*t1,3.16)); d=q-p; box((p+q)/2+Vector((0,0,.004*s)),(d.length,.06,.09),WOODB,rot=(0,0,math.atan2(d.y,d.x)))
for x,y in ((-2.9,2),(-2.9,4.4),(-2.9,6.8),(3.6,3),(3.6,6),(0,8.6),(-2.4,8.6),(2.6,8.6)): lathe([(.001,H-.012),(.09,H-.012),(.11,H-.002)],(x,y,0),CREAM if 0 else LEDW,14)
# facade: black frame, zig-zag columns, open doorway
lohi((-7,-.22,2.62),(7,0,H+.5),BLACK)
def zig(x,w,f=-.2,b=0):
    L=[];RR=[];zs=[0,.25,.55,.8,1.05,1.3,1.55,1.8,2.05,2.3,2.62]; of=[.10,.0,.12,.02,.15,.03,.0,.12,.06,.18,.30]
    V=[];F=[]
    for z,o in zip(zs,of): V+=[(x-w-o,f,z),(x+w+o,f,z),(x+w+o,b,z),(x-w-o,b,z)]
    for i in range(len(zs)-1):
        for j in range(4): F.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    mesh(V,F,STONE)
for x,w in ((-1.45,.10),): zig(x,w)
for x in (-4.4,4.4): zig(x,.3,-.245,.025)
lohi((-7,-.2,0),(-4.5,0,2.62),STONE); lohi((4.5,-.2,0),(7,0,2.62),STONE)
lohi((-4.3,-.12,0),(-1.55,-.06,.012),BLACK)
# ---------- chiller: built facing the corridor, then turned round as one piece so it opens into the shop ----------
cur='props'; CH0={g:len(v) for g,v in GROUP.items()}
CX0,BAY=-1.3,1.42; CX1=CX0+BAY*4; FY=.3; CB=FY+1.05; TILT=math.radians(34); TW,TD,TH=.43,.36,.11
ROWS=[(.93,FY+.20),(1.27,FY+.40),(1.61,FY+.60)]
lohi((CX0-.06,FY+.02,.08),(CX1+.06,CB,.74),STEELD); lohi((CX0-.06,FY+.1,0),(CX1+.06,CB,.08),BLACK); lohi((CX0-.06,FY-.26,.74),(CX1+.06,FY+.04,.775),STEEL,bev=.008)
for i in range(8):
    x=CX0+.02+i*BAY/2; lohi((x+.02,FY,.12),(x+BAY/2-.04,FY+.02,.70),STEEL,bev=.006); lohi((x+BAY/2-.10,FY-.02,.45),(x+BAY/2-.07,FY,.62),STEELD)
lohi((CX0-.03,CB-.08,.745),(CX1+.03,CB-.04,2.35),STEEL)
for i in range(16): lohi((CX0,CB-.10,.82+i*.09),(CX1,CB-.08,.83+i*.09),STEELD)
for i in range(5): lohi((CX0+BAY*i-.03,FY+.028,.745),(CX0+BAY*i+.03,FY+.09,2.12),BLACK,bev=.006)
for x in (CX0-.06,CX1+.03): lohi((x,FY+.035,.745),(x+.03,CB,2.36),STEEL)
lohi((CX0-.03,FY-.02,2.10),(CX1+.03,CB,2.16),STEEL); lohi((CX0-.075,FY-.04,2.12),(CX1+.075,FY+.06,2.52),BLACK); lohi((CX0-.085,FY-.055,2.095),(CX1+.085,FY-.03,2.125),RED)
lohi((CX0,FY+.10,2.07),(CX1,FY+.14,2.10),LEDC)
def tub(x,z,y,m):
    M=Matrix.Translation((x,y,z))@Euler((TILT,0,0)).to_matrix().to_4x4(); w,d,h,t=TW/2,TD/2,TH,.012
    # outer box + inner box + rim, open at the top
    o=[(-w*.94,-d*.94,0),(w*.94,-d*.94,0),(w*.94,d*.94,0),(-w*.94,d*.94,0),(-w,-d,h),(w,-d,h),(w,d,h),(-w,d,h)]; i=[(a*(1-t/w),b*(1-t/d),c if c else t) for a,b,c in o]
    V=[M@Vector(v) for v in o+i]; F=[(3,2,1,0)]+[(j,(j+1)%4,(j+1)%4+4,j+4) for j in range(4)]+[(8,9,10,11)]+[(8+(j+1)%4,8+j,12+j,12+(j+1)%4) for j in range(4)]+[(4+j,4+(j+1)%4,12+(j+1)%4,12+j) for j in range(4)]
    mesh(V,F,m)
for b in range(4):
    for r,(z,y) in enumerate(ROWS):
        x0=CX0+BAY*b
        M=Matrix.Translation((x0+BAY/2,y,z))@Euler((TILT,0,0)).to_matrix().to_4x4(); c=M@Vector((0,0,-.015)); box(c,(BAY-.07,TD+.04,.02),STEELD,rot=(TILT,0,0)); c=M@Vector((0,-TD/2-.03,.045)); box(c,(BAY-.07,.014,.115),BLACK,rot=(TILT,0,0))
        for k in range(3): tub(x0+BAY/2+(k-1)*(TW+.015),z,y,TUBW if b<2 else TUBB)
# the chiller's back, seen from inside: red slats like the shop's other walls, and a board of its signatures
lohi((CX0-.06,CB,0),(CX1+.06,CB+.04,2.52),BLACK)
for i in range(int((CX1-CX0)/.09)): lohi((CX0+.02+i*.09,CB+.04,.15),(CX0+.07+i*.09,CB+.08,2.3),RED)
lohi((.6,CB+.08,1.15),(3.6,CB+.11,2.2),BLACK)
TURN=Matrix.Translation((CX0+CX1,1.51,0))@Matrix.Rotation(PI,4,'Z')
def turned(start):
    for g,v in GROUP.items():
        for o in v[start.get(g,0):]: o.data.transform(TURN)
turned(CH0)
# ---------- pay and weigh counter, at the right end of the bowl collection pass ----------
DX,DY=0,0; KX0,KX1,KY=2.35+DX,4.5+DX,8.62+DY
lohi((KX0,KY,0),(KX1,KY+.55,.9),BLACK); lohi((KX0-.04,KY-.05,.9),(KX1,KY+.6,.95),WHITE,bev=.01)
for i in range(26): lohi((KX0+.02+i*.083,KY-.02,.06),(KX0+.07+i*.083,KY,.88),RED)
lohi((KX0+.28,KY+.06,.95),(KX0+.70,KY+.42,.985),STEELD,bev=.01); lohi((KX0+.26,KY+.04,.985),(KX0+.72,KY+.44,1.0),STEEL,bev=.006)
lohi((KX0+1.1,KY+.1,.95),(KX0+1.2,KY+.3,1.0),BLACK); box((KX0+1.15,KY+.2,1.18),(.42,.03,.3),BLACK,rot=(-.2,0,0),bev=.01)
TILE=mat('tileb','#151417','#2a282c',8,brick=(.15,.3,.004,'#3a383c',(0,0,0)))
lohi((KX0-.05,KY+1.25,0),(KX1+.05,KY+1.4,2.5),TILE); lohi((KX0-.05,KY,0),(KX0+.05,KY+1.25,.9),TILE); lohi((KX1-.05,KY,0),(KX1+.05,KY+1.4,2.5),TILE)
lohi((KX0+1.35,KY+1.23,1.0),(KX0+1.85,KY+1.26,1.45),mat('hatch','#3a3236',emit=.3)); lohi((KX0+1.3,KY+1.2,.98),(KX0+1.9,KY+1.25,1.0),STEEL)
# ---------- tables, banquette, booths ----------
def table(x,y,w,d,round_=False): box((x,y,.735),(w,d,.035),TABLE,bev=.012); box((x,y,.37),(.07,.07,.7),BLACK); box((x,y,.015),(min(w,.5),min(d,.5),.03),BLACK)
lohi((-X+.12,1.4,0),(-X+.62,8.0,.30),BLACK); lohi((-X+.12,1.4,.30),(-X+.66,8.0,.46),LEATH,bev=.03)
for i in range(11): lohi((-X+.10,1.4+i*.6,.46),(-X+.24,1.99+i*.6,.98),LEATH,bev=.03)
LT=[2.1,3.7,5.3,6.9]
for y in LT: table(-3.45,y,.62,1.15)
BT=[5.6]
for y in BT:
    table(3.45,y,1.5,.75)
for y in (4.6,6.6):
    box((3.5,y,.62),(1.9,.12,1.24),NAVY,bev=.03); 
    for s in (-1,1):
        if (y,s) in ((4.6,-1),(6.6,1)): continue
        box((3.5,y+s*.27,.38),(1.86,.42,.16),LEATH,bev=.03); box((3.5,y+s*.27,.15),(1.86,.38,.3),BLACK); box((3.5,y+s*.10,.75),(1.86,.10,.62),LEATH,bev=.03)
for y in (4.6,6.6): box((3.5,y,1.28),(1.7,.16,.09),BLACK)
# collection pass along the back: steel counter, a long kitchen window, heat lamps
lohi((-3.8,8.94,0),(2.26,9.34,1.0),STEELD); lohi((-3.84,8.9,1.0),(2.28,9.38,1.04),STEEL,bev=.006)
lohi((-3.8,9.9,0),(2.3,10.0,2.6),TILE); lohi((-3.8,9.7,1.75),(2.28,9.9,1.77),STEEL)
for x in (-3.2,-2.3,.8,1.7): lathe([(.001,0),(.09,0),(.12,-.12)],(x,9.14,1.95),RED,14); tube([(x,9.14,1.95),(x,9.14,H)],.008,BLACK,4)
# arch mirrors with neon, back left
for y in (9.0,):
    pts=[(-X+.17,y-.33,.95),(-X+.17,y-.33,1.9)]+[(-X+.17,y-cos(a)*.33,1.9+sin(a)*.33) for a in [i/10*PI for i in range(1,10)]]+[(-X+.17,y+.33,1.9),(-X+.17,y+.33,.95)]
    tube(pts,.014,NEON,6)
# ---------- detail (vertex colours) ----------
cur='detail'
def chair(x,y,a):
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z'); s=len(GROUP['detail'])
    for dx in (-1,1):
        tube([(dx*.20,-.19,0),(dx*.185,-.17,.44)],.016,WOOD,6); tube([(dx*.21,.20,0),(dx*.205,.19,.44),(dx*.225,.17,.70)],.016,WOOD,6)
    box((0,0,.45),(.43,.42,.05),SEAT,bev=.02,seg=2,smooth=True)
    tube([(cos(t)*.25,sin(t)*.24-.02,.70+.06*max(0,sin(t))) for t in [i/12*PI for i in range(13)]],.02,WOOD,7)
    for o in GROUP['detail'][s:]: o.data.transform(M)
for y in LT:
    for d in (-.28,.28): chair(-2.78,y+d,-PI/2+R.uniform(-.12,.12))
def lamp(x,y,z):
    tube([(x,y,H),(x,y,z+.2)],.005,GOLD,4); lathe([(.001,.22),(.03,.21),(.03,.15)],(x,y,z),GOLD,10)
    lathe([(.035,.16),(.11,.14),(.15,.09),(.155,.03),(.13,-.02),(.10,-.03)],(x,y,z),GLASS,16); lathe([(.157,.035),(.160,.025),(.157,.015)],(x,y,z),GOLD,16); ell((x,y,z+.055),(.045,.045,.055),BULB,sub=1)
LAMPS=[(-3.45,y,2.15) for y in LT]+[(3.3,y,2.15) for y in BT]+[(.7,y,2.45) for y in (3.0,4.65,6.3)]
for l in LAMPS: lamp(*l)
G1=mat('g1','#2f5d2b'); G2=mat('g2','#4a8038'); G3=mat('g3','#6fa347')
def leaves(n,fn,size):
    by={0:([],[]),1:([],[]),2:([],[])}
    for i in range(n):
        p,dr=fn(i); d=Vector(dr)+Vector((R.uniform(-.7,.7),R.uniform(-.7,.7),R.uniform(-.5,.5))); d.normalize(); s=size*R.uniform(.6,1.3); w=d.cross(Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1)))); w.normalize(); V,F=by[R.choice((0,1,1,2))]; k=len(V)
        p=Vector(p); V+=[p,p+d*s*.5+w*s*.28,p+d*s,p+d*s*.5-w*s*.28]; F.append((k,k+1,k+2,k+3))
    for (V,F),m in zip(by.values(),(G1,G2,G3)): mesh(V,F,m)
per=[((tx0,ty0),(tx1,ty0)),((tx1,ty0),(tx1,ty1)),((tx1,ty1),(tx0,ty1)),((tx0,ty1),(tx0,ty0))]
def garland(i):
    a,b=per[R.choice((0,1,1,2,3,3))]; t=R.random(); x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t; dr=max(0,noise.noise(Vector((x*1.7,y*1.7,3))))*.55+.10
    return (x+R.uniform(-.07,.07),y+R.uniform(-.07,.07),3.12-R.random()**1.4*dr),(0,0,-1)
leaves(1500 if QUICK else 3400,garland,.085)
def planter(i): y=R.choice((4.6,6.6)); return (3.5+R.uniform(-.82,.82),y+R.uniform(-.06,.06),1.3+R.random()**1.5*.20),(0,0,1)
leaves(700 if QUICK else 1500,planter,.13)
# ---------- people ----------
PEOPLE=[]
def person(x,y,a,colour,pose='rest',hat=None,apron=False,lift=0): PEOPLE.append(dict(at=[round(x,3),round(lift,3),round(-y,3)],turn=round(a,3),colour=colour,pose=pose,hat=hat,apron=apron))
BOWLK=mat('bowlk','#19181a'); SOUP=mat('soup','#b8391a','#d8601f',30); EGG=mat('egg','#f6d26b','#fff2c4',20); GRN=mat('grn','#4d8f3a')
def served(x,y):
    z=.755; lathe([(.05,0),(.06,.012),(.10,.045),(.135,.10),(.142,.105),(.132,.10),(.10,.06)],(x,y,z),BOWLK,18); lathe([(.001,.086),(.125,.086)],(x,y,z),SOUP,18)
    for i in range(7): a=R.uniform(0,6.28); r=R.uniform(0,.085); ell((x+cos(a)*r,y+sin(a)*r,z+.088),(R.uniform(.015,.032),R.uniform(.012,.026),.014),R.choice((EGG,GRN,CREAM,RED)),sub=1)
    for d in (0,.014): tube([(x+.175+d,y-.1,z+.004),(x+.175+d*1.8,y+.12,z+.004)],.003,WOOD,5)
PP=[(-4.01,LT[0],-PI/2,'#ff8fa3','rest','bow',0),(-2.80,LT[0]-.28,PI/2,'#58bd86','eat','mushroom',.025),(-2.80,LT[1]+.28,PI/2,'#66a6f0','rest','beanie',.025),(-4.01,LT[1]+.1,-PI/2,'#ff9a3d','cheer','chilli',0),
    (3.1,BT[0]-.615,0,'#b28df2','eat','sprout',0),(3.02,BT[0]+.615,PI,'#4fc3c7','rest',None,0),(3.80,BT[0]+.615,PI,'#ff7d62','cheer','bow',0)]
for x,y,a,c,ps,ht,lf in PP: person(x,y,a,c,ps,ht,lift=lf)
for x,y in ((-3.61,LT[0]),(-3.29,LT[0]-.28),(-3.29,LT[1]+.28),(-3.61,LT[1]+.1),(3.1,BT[0]-.19),(3.02,BT[0]+.19),(3.80,BT[0]+.19)): served(x,y)
person(2.93+DX,9.56+DY,PI,'#3d383b','wave','cap',True,.42); person(-.8,9.62,PI,'#d92419','wave','cap',True,.42)
import json; json.dump(PEOPLE,open(os.path.join(OUT,'hideout_people.json'),'w'))
# stack of clean bowls and tongs at the start of the chiller
for i in range(7): lathe([(.05,0),(.06,.012),(.10,.045),(.135,.10),(.142,.105),(.132,.10),(.09,.05),(.001,.04)],(4.26,1.95,.80+i*.03),BOWLK,20)
box((4.26,1.95,.4),(.42,.5,.8),STEELD,'props')
for i in range(6): tube([(4.12+i*.015,2.14,.8),(4.12+i*.015,2.14,1.15)],.008,RED,4)
# ---------- signs: flat crisp colours, no bake ----------
S_RED=mat('s_red','#ee2a2d'); S_WH=mat('s_wh','#ffffff'); S_BK=mat('s_bk','#131214'); S_OR=mat('s_or','#f2913a'); S_YE=mat('s_ye','#f7c548'); S_GY=mat('s_gy','#8b8b90'); S_DR=mat('s_dr','#c9201f'); S_GR=mat('s_gr','#69a844'); S_CR=mat('s_cr','#fff0dc')
cur='signs'
FR=(PI/2,0,0)
# banner on the slat wall
BY0,BY1,BZ0,BZ1=2.6,6.6,1.30,2.62; LR=(PI/2,0,PI/2); bx=-X+.11
mesh([(bx,BY0,BZ0),(bx,BY1,BZ0),(bx,BY1,BZ1),(bx,BY0,BZ1)],[(0,1,2,3)],S_BK)
def wave(z0,amp,ph,m,e,y0,y1):
    n=26; V=[];F=[]
    for i in range(n+1): y=y0+(y1-y0)*i/n; V+=[(bx+e,y,BZ0),(bx+e,y,z0+amp*sin(i/n*4.4+ph))]
    mesh(V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],m)
wave(1.76,.07,.3,S_RED,.004,BY0,4.75); wave(1.60,.06,1.5,S_OR,.006,BY0,4.75); wave(1.45,.05,2.6,S_YE,.008,BY0,4.75); wave(1.74,.07,-1.0,S_GY,.004,4.75,BY1)
text('SINGAPOREAN MALA',.225,(bx+.014,3.62,2.40),LR,S_RED,0); text('VS',.30,(bx+.03,4.75,2.38),LR,S_YE,0); text('TRADITIONAL MALA',.20,(bx+.014,5.68,2.40),LR,S_WH,0)
for i,(a,c) in enumerate((('THICK & SAVOURY SOUP',S_WH),('CRISPY FRIED TOPPINGS',S_WH),('LOCAL KIND OF SPICE',S_BK))): text(a,.098,(bx+.016,3.35,(2.14,1.98,1.52)[i]),LR,c,0)
for i,(a,c) in enumerate((('CLEAR & NUMBING',S_WH),('DRIED CHILLI OIL',S_WH))): text(a,.098,(bx+.016,5.95,(2.14,1.98)[i]),LR,c,0)
SG0={'signs':len(GROUP['signs'])}
for i,n_ in enumerate(('VEGETABLES','TOFU & NOODLES','MEAT & EGGS','SEAFOOD')): text(n_,.150,(CX0+BAY*(i+.5),FY-.045,2.315),FR,S_CR,.004)
for o in GROUP['signs'][SG0['signs']:]: o.data.transform(TURN)
KC=(KX0+KX1)/2; text('PAY & WEIGH HERE',.17,(KC,KY+1.23,2.2),FR,S_RED,.004); text('S$3.25 PER 100G',.12,(KC,KY+1.23,1.98),FR,S_WH,.004); text('PUSH YOUR BOWLS IN HERE',.06,(KX0+1.6,KY+1.23,1.55),FR,S_CR,.004); text('RETURN TONGS HERE',.06,(KX0+.5,KY+1.23,1.55),FR,S_CR,.004)
SG1=len(GROUP['signs']); BK=(PI/2,0,PI); text('OVER 70 INGREDIENTS',.16,(2.1,CB+.115,1.95),BK,S_YE,.004); text('OUR SIGNATURES',.1,(2.1,CB+.115,1.72),BK,S_WH,.004)
for q,t in enumerate(('CREAMY SCRAMBLED EGG','CHEESE-STUFFED OTAH','CRISPY POTATO SLICES','FRIED LOTUS ROOT')): text(t,.07,(2.1,CB+.115,1.55-q*.1),BK,S_CR,.004)
for o in GROUP['signs'][SG1:]: o.data.transform(TURN)
text('COLLECT YOUR BOWL HERE',.16,(-.8,9.88,2.25),FR,S_RED,.004)
text('HOT STUFF THIS WAY',.15,(0,Y1-.005+0,2.86),FR,S_RED,.004) if 0 else None
# ---------- lights ----------
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(*rgb('#dfe8f2'),1); bg.inputs[1].default_value=.9
light('AREA',(-1.2,4.5,3.25),95,'#ffdcb4',(2.2,6),(0,0,0)); light('AREA',(.7,4.6,2.98),95,'#ffe0bd',(2.4,4.2)); light('AREA',(3.6,4.5,3.25),60,'#ffdcb4',(1.2,6)); light('AREA',(-.8,8.3,3.25),70,'#fff0de',(6.5,.8)); light('AREA',(KX0+.5,KY-.4,2.3),5,'#fff0de',(.7,.2),(math.radians(62),0,0)); light('AREA',(3.4,8.6,3.25),34,'#ffe6c9',(1.8,1))
light('AREA',((CX0+CX1)/2,1.51-FY-.12,2.06),40,'#f3f8ff',(5.6,.08),(math.radians(-18),0,0)); light('AREA',((CX0+CX1)/2,1.51-FY+.5,2.5),42,'#fff8ee',(5.6,.2),(math.radians(-48),0,0))
light('AREA',(0,-3.2,4.6),240,'#fff4e6',(9,2.5),(math.radians(32),0,0))
for x,y,z in LAMPS: light('POINT',(x,y,z-.06),7,'#ffbe78',(.05,))
light('AREA',(-X+.2,4.7,3.02),22,'#ff9a70',(.08,6.8),(0,math.radians(-12),0)); light('AREA',(-X+.2,4.7,.84),13,'#ff8a60',(.08,6.8),(0,math.radians(192),0))

if LOOK: # quick pictures without baking
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=12; sc.cycles.use_denoising=True; sc.view_settings.view_transform='Standard'; sc.render.resolution_x=880; sc.render.resolution_y=512; sc.render.image_settings.file_format='JPEG'
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.angle=math.radians(62)
    for nm,p,t in (('out',(0,-5.4,1.7),(0,0,2.0)),('in',(-3.0,.6,1.8),(.8,8,1.2)),('bar',(.6,5.6,1.9),(2.0,.8,1.1)),('back',(-.4,4.6,1.8),(1.6,9.6,1.2))):
        cam.location=p; cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=os.path.join(OUT,'hideout_view_%s.jpg'%nm); bpy.ops.render.render(write_still=True)
    print('DONE'); sys.exit()
# ---------- join, unwrap, bake ----------
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; o.name=o.data.name=name
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); print('TRI',name,len(o.data.polygons)); return o
room,props,detail,signs=[join(GROUP[g],g) for g in ('room','props','detail','signs')]
for o in (room,props):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50),island_margin=0); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.0012,rotate=True,margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT')
sc.render.engine='CYCLES'; sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=4; sc.cycles.sample_clamp_indirect=4
pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
for d in pr.devices: d.use=d.type!='CPU'
sc.cycles.device='GPU'
def curve(a):
    a=np.maximum(a,0); k=.62; hi=a>k; a[hi]=k+(1-k)*(1-np.exp(-(a[hi]-k)/(1-k)*.8)); return a
SIZE=1024 if QUICK else 4096; SP=32 if QUICK else 112
def srgb(a): return np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-6)**(1/2.4)-.055)
def oidn(a):
    """denoise a baked image with the compositor-free python fallback: edge-aware 3x3 median on luminance outliers"""
    p=np.pad(a[...,:3],((1,1),(1,1),(0,0)),'edge'); s=np.stack([p[1+dy:p.shape[0]-1+dy,1+dx:p.shape[1]-1+dx] for dy in (-1,0,1) for dx in (-1,0,1)]); m=np.median(s,0); d=np.abs(a[...,:3]-m); a[...,:3]=np.where(d>.25*m+.02,m,a[...,:3]); return a
for o in () if DETAIL else (room,props):
    t0=time.time(); img=bpy.data.images.new(o.name,SIZE,SIZE,float_buffer=True,alpha=False)
    for sl in o.material_slots:
        n=sl.material.node_tree.nodes.new('ShaderNodeTexImage'); n.image=img; n.name='BAKE'; sl.material.node_tree.nodes.active=n
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; sc.cycles.samples=SP; sc.cycles.use_denoising=True; sc.render.bake.margin=10
    bpy.ops.object.bake(type='COMBINED',pass_filter={'DIRECT','INDIRECT','DIFFUSE','EMIT'})
    for sl in o.material_slots:
        for n in [n for n in sl.material.node_tree.nodes if n.name.startswith('BAKE')]: sl.material.node_tree.nodes.remove(n)
    a=np.empty(SIZE*SIZE*4,'f'); img.pixels.foreach_get(a); a=a.reshape(SIZE,SIZE,4); a[...,:3]=srgb(curve(a[...,:3])); a[...,3]=1
    im=bpy.data.images.new(o.name+'_o',SIZE,SIZE); im.colorspace_settings.name='Non-Color'; im.pixels.foreach_set(a.ravel()); im.filepath_raw=os.path.join(OUT,'hideout_%s.png'%o.name); im.file_format='PNG'; im.save(); print('BAKE',o.name,round(time.time()-t0),'mean',a[...,:3].mean())
t0=time.time(); c=detail.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); detail.data.color_attributes.active_color=c; bpy.ops.object.select_all(action='DESELECT'); detail.select_set(True); bpy.context.view_layer.objects.active=detail; sc.cycles.samples=64 if QUICK else 400
bpy.ops.object.bake(type='COMBINED',pass_filter={'DIRECT','INDIRECT','DIFFUSE','EMIT'},target='VERTEX_COLORS'); n=len(detail.data.vertices); a=np.empty(n*4,'f'); c.data.foreach_get('color',a); a=a.reshape(-1,4); a[:,:3]=np.sqrt(curve(a[:,:3])); a[:,3]=1; c.data.foreach_set('color',a.ravel()); print('BAKE detail',round(time.time()-t0))
c=signs.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); signs.data.color_attributes.active_color=c; a=np.ones((len(signs.data.vertices),4),'f')
for p in signs.data.polygons:
    q=signs.material_slots[p.material_index].material.node_tree.nodes; q=next(n for n in q if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value
    for v in p.vertices: a[v,:3]=[math.sqrt(x) for x in q[:3]]
c.data.foreach_set('color',a.ravel())
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'hideout.blend'))
# ---------- reference renders from the shop's main viewpoints ----------
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.angle=math.radians(62); sc.view_settings.view_transform='Standard'; sc.render.resolution_x=1100; sc.render.resolution_y=640; sc.cycles.samples=40; sc.render.image_settings.file_format='JPEG'
for nm,p,t in (('out',(0,-5.4,1.7),(0,0,2.0)),('in',(-3.0,.6,1.8),(.8,8,1.2)),('bar',(.6,5.6,1.9),(2.0,.8,1.1)),('back',(-.4,4.6,1.8),(1.6,9.6,1.2))):
    cam.location=p; cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=os.path.join(OUT,'hideout_view_%s.jpg'%nm); bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action='DESELECT')
for o in (room,props,detail,signs): o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'hideout_raw.glb'),use_selection=True,export_materials='NONE',export_yup=True,export_vertex_color='ACTIVE',export_normals=False)
print('DONE')

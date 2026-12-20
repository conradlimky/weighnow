"""Shared tools for building a shop: materials, shapes, people, the food chiller, and the light bake.
Used by shops.py. Metres, +Y = into the shop, Z up. (hideout.py is the original, self-contained version.)"""
import bpy, bmesh, math, random, os, sys, time
import numpy as np
from mathutils import Vector, Matrix, Euler, noise
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); OUT=os.path.join(HERE,'build'); os.makedirs(OUT,exist_ok=True)
QUICK='--quick' in sys.argv; DETAIL='--detail' in sys.argv; LOOK='--look' in sys.argv  # --look: fast pictures only, no bake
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
F_CN=bpy.data.fonts.load('/System/Library/Fonts/STHeiti Medium.ttc')
def text(s,size,loc,rot,m,ext=.0,font=None,align='CENTER',g='signs',off=0,res=1):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=font or F_BOLD; c.size=size; c.extrude=ext; c.offset=off; c.align_x=align; c.align_y='CENTER'; c.resolution_u=res
    o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    me.transform(Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()); return add(me,m,g)
def light(kind,loc,e,col='#ffffff',size=(1,1),rot=(0,0,0)):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=rgb(col)
    if kind=='AREA': l.shape='RECTANGLE'; l.size,l.size_y=size
    elif kind=='POINT': l.shadow_soft_size=size[0]
    o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=rot; sc.collection.objects.link(o)

import json
NAME=sys.argv[sys.argv.index('--')+1]; LAYOUT={'solid':[],'walls':[],'brand':[],'people':[]}

def use(g): global cur; cur=g
def solid(x0,x1,y0,y1): LAYOUT['solid'].append([round(v,3) for v in (x0,x1,-y1,-y0)])
def wall(x0,x1,z0,z1,y0,y1): LAYOUT['walls'].append([round(v,3) for v in (x0,x1,z0,z1,-y1,-y0)])
def brand(art,x,y,z,w,face='front',raised=0): LAYOUT['brand'].append(dict(art=art,at=[x,z,-y],w=w,face=face,raised=raised))
def F(p): return bpy.data.fonts.load('/System/Library/Fonts/'+p)
F_BOLD=F('Supplemental/Arial Rounded Bold.ttf'); F_DIN=F('Supplemental/DIN Condensed Bold.ttf'); F_BLACK=F('Supplemental/Arial Black.ttf')
ROOMS={'yochi':(5.0,15.0),'ahcai':(2.5,8.0),'yogeek':(2.75,11.4),'sogurt':(5.0,10.0),'ocd':(4.5,12.0)} # half width and depth, for shops that are not 9 m by 10 m
H=3.3; X,Y1=ROOMS.get(NAME,(4.5,10.0))
if NAME in ROOMS: LAYOUT['room']=dict(x=X,d=Y1)
YB=10.0; CX0,BAY=-3.7,1.42; CX1=CX0+BAY*4; FY=8.95; FW=9.30; FR=(PI/2,0,0)
STEEL=mat('steel','#a4aaaf','#b9bec2',3,(1,1,14)); STEELD=mat('steeld','#83888c','#9aa0a4',3,(14,1,1)); BLK=mat('blk','#1b1a1c','#262427',4); WHT=mat('wht','#f1eeea'); LEDC=mat('ledc','#f2f8ff',emit=12); LEDW=mat('ledw','#fff1da',emit=9); BULB=mat('bulb','#ffd9a0',emit=14)
G1=mat('g1','#2f5d2b'); G2=mat('g2','#4a8038'); G3=mat('g3','#6fa347'); DIRT=mat('dirt','#4a3527')
OAK=mat('oak','#c99a63','#dcb27c',5,(1,1,9)); OAKX=mat('oakx','#c99a63','#dcb27c',5,(9,1,1)); OAKY=mat('oaky','#c99a63','#dcb27c',5,(1,9,1))
def shell(floor,left,right,back,ceil,mall='#8a8886',grout='#63615f'):
    use('room'); lohi((-X,0,-.05),(X,Y1,0),floor)
    lohi((-X,Y1,0),(X,Y1+.1,H),back); lohi((X,0,0),(X+.1,Y1,H),right); lohi((-X-.1,0,0),(-X,Y1,H),left); lohi((-X,0,H),(X,Y1,H+.08),ceil)
def spots(P,z=H): 
    for x,y in P: lathe([(.001,z-.012),(.07,z-.012),(.09,z-.002)],(x,y,0),LEDW,12)
# ---------- self-service units along the back ----------
def tub(x,z,y,m):
    TILT=math.radians(34); M=Matrix.Translation((x,y,z))@Euler((TILT,0,0)).to_matrix().to_4x4(); w,d,h,t=.215,.18,.11,.012
    o=[(-w*.94,-d*.94,0),(w*.94,-d*.94,0),(w*.94,d*.94,0),(-w*.94,d*.94,0),(-w,-d,h),(w,-d,h),(w,d,h),(-w,d,h)]; i=[(a*(1-t/w),b*(1-t/d),c if c else t) for a,b,c in o]
    V=[M@Vector(v) for v in o+i]; mesh(V,[(3,2,1,0)]+[(j,(j+1)%4,(j+1)%4+4,j+4) for j in range(4)]+[(8,9,10,11)]+[(8+(j+1)%4,8+j,12+j,12+(j+1)%4) for j in range(4)]+[(4+j,4+(j+1)%4,12+(j+1)%4,12+j) for j in range(4)],m)
def chiller(body,kick,top,trim,ink,names,tubs,font=None,size=.15,posts=None):
    use('props'); T=math.radians(34); posts=posts or BLK; B=CX1; n=4
    lohi((CX0-.06,FY+.02,.08),(B+.06,YB,.74),body); lohi((CX0-.06,FY+.1,0),(B+.06,YB,.08),kick); lohi((CX0-.06,FY-.26,.74),(B+.06,FY+.04,.775),STEEL,bev=.008)
    for i in range(n*2): x=CX0+.02+i*BAY/2; lohi((x+.02,FY,.12),(x+BAY/2-.04,FY+.02,.70),body,bev=.006); lohi((x+BAY/2-.10,FY-.02,.45),(x+BAY/2-.07,FY,.62),STEELD)
    lohi((CX0-.03,YB-.08,.745),(B+.03,YB-.04,2.35),STEEL)
    for i in range(16): lohi((CX0,YB-.10,.82+i*.09),(B,YB-.08,.83+i*.09),STEELD)
    for i in range(n+1): lohi((CX0+BAY*i-.03,FY+.028,.745),(CX0+BAY*i+.03,FY+.09,2.12),posts,bev=.006)
    for x in (CX0-.06,B+.03): lohi((x,FY+.035,.745),(x+.03,YB,2.36),STEEL)
    lohi((CX0-.03,FY-.02,2.10),(B+.03,YB,2.16),STEEL); lohi((CX0-.075,FY-.04,2.12),(B+.075,FY+.06,2.52),top); lohi((CX0-.085,FY-.055,2.095),(B+.085,FY-.03,2.125),trim); lohi((CX0,FY+.10,2.07),(B,FY+.14,2.10),LEDC)
    for b in range(n):
        for z,y in [(.93,FY+.20),(1.27,FY+.40),(1.61,FY+.60)]:
            x0=CX0+BAY*b; M=Matrix.Translation((x0+BAY/2,y,z))@Euler((T,0,0)).to_matrix().to_4x4(); c=M@Vector((0,0,-.015)); box(c,(BAY-.07,.40,.02),STEELD,rot=(T,0,0)); c=M@Vector((0,-.21,.045)); box(c,(BAY-.07,.014,.115),posts,rot=(T,0,0))
            for k in range(3): tub(x0+BAY/2+(k-1)*.445,z,y,tubs[b])
    for i,n_ in enumerate(names): text(n_,size,(CX0+BAY*(i+.5),FY-.045,2.315),FR,ink,.004,font)
def machines(surround,inside,face=STEEL):
    """Two sections of three soft-serve machines, each with two spouts, set into a wall whose front is at FW."""
    use('props'); M3=BAY/3; w=.20; z0,z1=.93,1.53
    for k in range(6):
        c=CX0+M3*(k+.5)
        for a,b in (((c-w-.035,FW-.03,z0-.04),(c-w,FW+.02,z1+.04)),((c+w,FW-.03,z0-.04),(c+w+.035,FW+.02,z1+.04)),((c-w,FW-.03,z1),(c+w,FW+.02,z1+.04)),((c-w,FW-.05,z0-.04),(c+w,FW+.02,z0))): lohi(a,b,surround,bev=.006)
        lohi((c-w-.01,FW+.36,z0),(c+w+.01,FW+.38,z1),inside); lohi((c-w-.02,FW,z0),(c-w,FW+.37,z1),inside); lohi((c+w,FW,z0),(c+w+.02,FW+.37,z1),inside); lohi((c-w,FW,z0-.02),(c+w,FW+.37,z0),inside); lohi((c-w,FW,z1),(c+w,FW+.37,z1+.02),inside)
        lohi((c-w+.015,FW+.20,z0+.10),(c+w-.015,FW+.35,z1-.01),face,bev=.01); lohi((c-.15,FW+.02,.955),(c+.15,FW+.19,.985),BLK,bev=.006); lohi((c-.135,FW+.03,.985),(c+.135,FW+.18,.990),STEELD)
        lohi((c-.145,FW+.085,1.275),(c+.145,FW+.21,1.395),BLK,bev=.02,seg=2); lohi((c-w+.02,FW+.02,z1-.012),(c+w-.02,FW+.05,z1-.002),LEDC)
        for s in (-1,1):
            x=c+s*.09; lathe([(.020,1.205),(.026,1.215),(.034,1.28)],(x,FW+.11,0),BLK,10); tube([(x,FW+.09,1.385),(x,FW+.06,1.43),(x,FW+.045,1.475)],.008,STEEL,6); ell((x,FW+.043,1.485),(.018,.018,.02),BLK,sub=1)
    lohi((CX0,FW-.18,.80),(CX0+2*BAY,FW-.03,.83),surround,bev=.008)
def holes(): return [(CX0+BAY/3*(k+.5)-.22,CX0+BAY/3*(k+.5)+.22,.89,1.57) for k in range(6)]
def machine_wall(m,x0,x1,top):
    """Solid wall at FW with six openings."""
    use('props'); h=holes(); lohi((x0,FW,0),(x1,Y1,.90),m); lohi((x0,FW,1.56),(x1,Y1,top),m); xs=[x0]+[v for a in h for v in (a[0]+.005,a[1]-.005)]+[x1]
    for a,b in zip(xs[::2],xs[1::2]): lohi((a,FW,.90),(b,Y1,1.56),m)
def toppings(stone,tier,bowl,post=STEEL):
    """Two sections of nine round bowls on three low steps."""
    use('props'); x0,x1=CX0+2*BAY,CX1; R=[(.92,FY+.12),(1.05,FY+.49),(1.18,FY+.86)]
    lohi((x0,FY-.02,0),(x1+.03,Y1,.80),stone); lohi((x0,FY-.16,.80),(x1+.06,FY+.32,.885),tier,bev=.008); lohi((x0,FY+.28,.80),(x1+.06,FY+.69,1.015),tier,bev=.008); lohi((x0,FY+.65,.80),(x1+.06,Y1,1.145),tier,bev=.008)
    T=math.radians(10)
    for b in (2,3):
        for z,y in R:
            for k in range(3): lathe([(.10,-.002),(.12,.0),(.158,.085),(.166,.095),(.160,.098),(.150,.085),(.11,.02),(.001,.016)],(CX0+BAY*(b+.5)+(k-1)*.445,y,z),bowl,26,rot=(T,0,0))
    for i in range(3): x=x0+.04+i*(x1-x0-.02)/2; tube([(x,FY-.10,.885),(x,FY-.10,1.02)],.011,post,8)
def weigh(front,top,slat=None,back=None,scale=STEEL,side=1):
    """The weigh counter at the back right, or at the back left when side=-1 (buffet shops)."""
    use('props'); KX0,KX1,KY=2.35,4.5,8.62; m=lambda a,b:((side*a[0],*a[1:]),(side*b[0],*b[1:])); L=lambda a,b,mt,**k: lohi(*m(a,b),mt,**k)
    L((KX0,KY,0),(KX1,KY+.55,.9),front); L((KX0-.04,KY-.05,.9),(KX1,KY+.6,.95),top,bev=.01)
    if slat:
        for i in range(26): L((KX0+.02+i*.083,KY-.02,.06),(KX0+.07+i*.083,KY,.88),slat)
    L((KX0+.28,KY+.06,.95),(KX0+.70,KY+.42,.985),STEELD,bev=.01); L((KX0+.26,KY+.04,.985),(KX0+.72,KY+.44,1.0),scale,bev=.006); L((3.45,KY+.1,.95),(3.55,KY+.3,1.0),BLK); box((side*3.5,KY+.2,1.18),(.42,.03,.3),BLK,rot=(-.2,0,0),bev=.01)
    if back: L((2.45,YB-.08,1.95),(4.4,YB-.03,2.75),back)
    if side>0: solid(CX0-.9,2.1,8.6,10); solid(2.2,4.6,8.45,10)
    else: solid(-2.1,4.6,8.6,10); solid(-4.6,-2.2,8.45,10)
# ---------- buffet shops: froyo machines on the right wall and round onto the back, everything else on an island ----------
PLAN=json.load(open(os.path.join(HERE,'..','src','data','buffet.json')))
# Must match src/three/slots.ts (ISLE_Y, ISLE_ROWS, isleSpots, MACHINE, TAP, NOZZLE). Frames are in game coordinates: x, z (= -Blender y), yaw.
ISLE_Y=.74; ISLE_ROWS=(.18,.52); IDEP=.76; IXE=1.12; YS,YN=1.55,7.55; MACH=BAY/2; TAP=.12
M2=dict(x=X-(Y1-FY),z=-(7.43-BAY/2),yaw=-PI/2); M0=dict(x=X-(Y1-FY),z=-8.14,yaw=-PI/2); M1=dict(x=2.64,z=-FY,yaw=0)
def isle_spots(n):
    front=math.ceil(n/2); out=[]
    for row,k in ((0,front),(1,n-front)):
        gap=.34 if k>3 else .44; out+=[((j-(k-1)/2)*gap,row) for j in range(k)]
    return out
def isle_bays(n,ixe=None,ys=None,yn=None,sizes=None,gaps=None):
    """One stop per kind of topping, snaking round the island: up the right side from the door end, round the back, down the left.
    With `sizes` (bowls per stop) and `gaps` the stops get lengths to match, for a single strip of bowls."""
    ixe=ixe or IXE; ys=ys or YS; yn=yn or YN; ne=math.ceil(n/2); nw=n-ne; L=yn-ys; out=[]
    for side,ids in ((1,range(ne)),(-1,range(ne,n))):
        ids=list(ids); w=[sizes[i]*gaps[i] for i in ids] if sizes else [1]*len(ids); pad=(L-sum(w))/len(ids) if sizes else 0; k=L/sum(w) if not sizes else 1; y=ys if side>0 else yn
        for i,wi in zip(ids,w):
            span=wi*k+pad; mid=y+side*span/2; y+=side*span
            fr=dict(x=side*ixe,z=-mid,yaw=side*PI/2,isle=1)
            if sizes: fr['gap']=gaps[i]
            out.append(fr)
    return out
def side_bays(x,face,ys,yn,widths,gaps=None,start='back'):
    """One stop per kind of topping along one face of a counter whose front is at x, facing +x (face=1) or -x (face=-1).
    Stops run from the back end to the front, or the reverse, each as long as `widths` asks plus an even share of what is left."""
    n=len(widths); pad=(yn-ys-sum(widths))/n; y=yn if start=='back' else ys; d=-1 if start=='back' else 1; out=[]
    for i,w in enumerate(widths):
        span=w+pad; mid=y+d*span/2; y+=d*span; fr=dict(x=x,z=-mid,yaw=face*PI/2,isle=1)
        if gaps and gaps[i]: fr['gap']=gaps[i]
        out.append(fr)
    return out
def bar(x,face,ys,yn,dep,stone,top,cap=None):
    """A low counter at bowl height, its customer face at x, `dep` deep. `cap` raises the front end to till height, this long."""
    use('props'); c=.035; a,b=sorted((x,x-face*dep)); y0=ys+(cap or 0)
    lohi((a,y0,0),(b,yn,ISLE_Y-c),stone); lohi((a-.03,y0,ISLE_Y-c),(b+.03,yn+.03,ISLE_Y),top,bev=.008)
    f=x; lohi((min(f-face*.01,f+face*.004),y0,0),(max(f-face*.01,f+face*.004),yn,.07),BLK)
    if cap: lohi((a,ys,0),(b,y0,.9),stone); lohi((a-.03,ys-.04,.9),(b+.03,y0,.95),top,bev=.01)
def along_x(y,face,x0,x1,widths,gaps=None,start='left'):
    """Stops along a counter that runs across the room, its customer face at y: customers stand on the low-y side (face=1) or the high-y side (face=-1)."""
    n=len(widths); pad=(x1-x0-sum(widths))/n; x=x0 if start=='left' else x1; d=1 if start=='left' else -1; out=[]
    for i,w in enumerate(widths):
        span=w+pad; mid=x+d*span/2; x+=d*span; fr=dict(x=mid,z=-y,yaw=0 if face>0 else PI,isle=1)
        if gaps and gaps[i]: fr['gap']=gaps[i]
        out.append(fr)
    return out
def placeM(x,y,yaw,ox=0,oy=0): return Matrix.Translation((x,y,0))@Matrix.Rotation(yaw,4,'Z')@Matrix.Translation((-ox,-oy,0))
def bayM(fr): return Matrix.Translation((fr['x'],-fr['z'],0))@Matrix.Rotation(fr['yaw'],4,'Z')@Matrix.Translation((0,-FY,0))
def framed(fn,M):
    """Build something as if it stood at the back wall with its middle at x=0, then move it where it belongs."""
    n={g:len(v) for g,v in GROUP.items()}; fn()
    for g,v in GROUP.items():
        for o in v[n[g]:]: o.data.transform(M)
CUPW=mat('cupw','#f6f1e8')
def cups(x,y,z,h=.30):
    """A stack of paper cups standing on a ledge."""
    use('detail'); n=14; pf=[(.001,0),(.032,0)]+[(.046-.002*(i%2),h*(i+1)/n) for i in range(n)]+[(.001,h)]; lathe(pf,(x,y,z),CUPW,16)
def dispenser(x,y=FW-.03,n=3,z0=.98):
    """A black column of cup dispensers set into the wall, a cup showing in each."""
    use('props'); h=.27; lohi((x-.12,y-.04,z0),(x+.12,y+.01,z0+n*h),BLK,bev=.01)
    for k in range(n): zc=z0+h*(k+.5); lathe([(.085,0),(.085,.02),(.001,.02)],(x,y-.04,zc),STEELD,20,rot=(PI/2,0,0)); lathe([(.055,0),(.062,.035),(.056,.035),(.045,.008),(.001,.008)],(x,y-.058,zc),CUPW,16,rot=(PI/2,0,0))
def machine_bay(n,wallm,surround,inside,face,top=2.7,card=None,ink=None,font=None,pitch=None,between=None,ends=True):
    """Up to two roomy soft-serve machines set into a wall, two flavours each, centred in one section.
    With `pitch` the machines stand this far apart and the section is two pitches wide, with cups in each gap."""
    use('props'); w=.29; z0,z1=.93,1.56; P=pitch or MACH; W_=n*P if pitch else BAY; x0,x1=-W_/2,W_/2; cs=[(k-(n-1)/2)*P for k in range(n)]
    lohi((x0,FW,0),(x1,YB,.90),wallm); lohi((x0,FW,z1+.03),(x1,YB,top),wallm); xs=[x0]+[v for c in cs for v in (c-w-.015,c+w+.015)]+[x1]
    for a,b in zip(xs[::2],xs[1::2]): lohi((a,FW,.90),(b,YB,z1+.03),wallm)
    for c in cs:
        for a,b in (((c-w-.035,FW-.03,z0-.04),(c-w,FW+.02,z1+.04)),((c+w,FW-.03,z0-.04),(c+w+.035,FW+.02,z1+.04)),((c-w,FW-.03,z1),(c+w,FW+.02,z1+.04)),((c-w,FW-.05,z0-.04),(c+w,FW+.02,z0))): lohi(a,b,surround,bev=.006)
        lohi((c-w-.01,FW+.36,z0),(c+w+.01,FW+.38,z1),inside); lohi((c-w-.02,FW,z0),(c-w,FW+.37,z1),inside); lohi((c+w,FW,z0),(c+w+.02,FW+.37,z1),inside); lohi((c-w,FW,z0-.02),(c+w,FW+.37,z0),inside); lohi((c-w,FW,z1),(c+w,FW+.37,z1+.02),inside)
        lohi((c-w+.015,FW+.20,z0+.10),(c+w-.015,FW+.35,z1-.01),face,bev=.01); lohi((c-.21,FW+.02,.955),(c+.21,FW+.19,.985),BLK,bev=.006); lohi((c-.195,FW+.03,.985),(c+.195,FW+.18,.990),STEELD)
        lohi((c-.2,FW+.085,1.275),(c+.2,FW+.21,1.395),BLK,bev=.02,seg=2); lohi((c-w+.02,FW+.02,z1-.012),(c+w-.02,FW+.05,z1-.002),LEDC)
        for s_ in (-1,1):
            x=c+s_*TAP; lathe([(.020,1.205),(.026,1.215),(.034,1.28)],(x,FW+.11,0),BLK,10); tube([(x,FW+.09,1.385),(x,FW+.06,1.43),(x,FW+.045,1.475)],.008,STEEL,6); ell((x,FW+.043,1.485),(.018,.018,.02),BLK,sub=1)
    lohi((x0,FW-.18,.80),(x1,FW-.03,.83),surround,bev=.008); lohi((x0,FY+.02,0),(x1,FW,.80),wallm)
    if pitch:
        for gx in ([0] if n>1 else [])+([x0] if ends else []): (between or (lambda g: cups(g,FW-.09,.83)))(gx)
    if card: lohi((-.42,FW-.03,2.16),(.42,FW-.01,2.32),mat('mcard','#ffffff'),bev=.004); use('signs'); text(card,.06,(0,FW-.035,2.215),FR,ink or BLK,.002,font); use('props')
def fountain(x,y,z,body,dark):
    """A sauce fountain: a warm pot with a pump, its spout leaning out over the front. The sauce itself is drawn by the game."""
    use('detail'); lathe([(.001,0),(.07,0),(.088,.012),(.092,.10),(.099,.118),(.094,.124),(.084,.118),(.001,.118)],(x,y,z),body,24)
    lathe([(.001,.116),(.084,.116)],(x,y,z),dark,24); tube([(x,y+.075,z+.10),(x,y+.075,z+.30)],.014,body,10)
    ell((x,y+.068,z+.318),(.042,.042,.034),body,sub=2); lathe([(.001,.34),(.016,.34),(.016,.37),(.026,.375),(.026,.39),(.001,.392)],(x,y+.068,z),dark,12)
    tube([(x,y+.05,z+.335),(x,y-.03,z+.35),(x,y-.085,z+.342),(x,y-.10,z+.33)],.0085,body,8)
STRIP=.27; SDEP=.55 # one strip of bowls: how far in from the front edge, and how deep the counter is
def isle_bay(kinds,name,bowl,body,dark,ink,font,gap=None,dep=IDEP):
    """The bowls and fountains of one stop, and a little sign with its name on the far edge."""
    T=math.radians(10); spots=[((j-(len(kinds)-1)/2)*gap,None) for j in range(len(kinds))] if gap else isle_spots(len(kinds))
    for (x,row),kind in zip(spots,kinds):
        y=FY+(STRIP if row is None else ISLE_ROWS[row])
        if kind=='f': fountain(x,y,ISLE_Y,body,dark)
        else: use('props'); lathe([(.10,-.002),(.12,.0),(.158,.085),(.166,.095),(.160,.098),(.150,.085),(.11,.02),(.001,.016)],(x,y,ISLE_Y),bowl,26,rot=(T,0,0))
    use('props'); sy=FY+dep-.05; hw=min(.34,.06+.026*len(name)); lohi((-hw,sy,1.25),(hw,sy+.016,1.38),mat('isign','#ffffff'),bev=.005); tube([(0,sy+.008,ISLE_Y),(0,sy+.008,1.25)],.008,STEEL,6)
    use('signs'); text(name.upper(),.058,(0,sy-.003,1.315),FR,ink,.002,font); text(name.upper(),.058,(0,sy+.019,1.315),(PI/2,0,PI),ink,.002,font); use('props')
def island(stone,top,inner,mat_floor,ixe=None,dep=IDEP,ys=None,yn=None,cap=True):
    """One long, low counter with room inside for staff, open at the back end where they get in. Without `cap` the door end is left for a checkout."""
    use('props'); ixe=ixe or IXE; ys=ys or YS; yn=yn or YN; D=dep; c=.035
    for s_ in (-1,1):
        a,b=sorted((s_*ixe,s_*(ixe-D)))
        lohi((a,ys,0),(b,yn,ISLE_Y-c),stone); lohi((a-(.03 if s_<0 else 0),ys-.03,ISLE_Y-c),(b+(.03 if s_>0 else 0),yn+.03,ISLE_Y),top,bev=.008)
        f=s_*ixe; lohi((min(f-s_*.01,f+s_*.004),ys,0),(max(f-s_*.01,f+s_*.004),yn,.07),BLK)
        e=s_*(ixe-D); lohi((min(e,e-s_*.012),ys+(.5 if cap else 0),.08),(max(e,e-s_*.012),yn,ISLE_Y-c-.02),inner) # the staff side
    w=ixe-D
    if cap: lohi((-w,ys,0),(w,ys+.5,ISLE_Y-c),stone); lohi((-w,ys-.03,ISLE_Y-c),(w,ys+.5,ISLE_Y),top,bev=.008)
    lohi((-w,ys+(.5 if cap else 0),0),(w,yn+.25,.012),mat_floor)
    if cap: solid(-ixe-.12,ixe+.12,ys-.12,yn+.12)
def till(ax,cf,face=None):
    """A scale and its screen on a counter whose front is at y=cf, centred on x=ax: the weigh counter's own, moved. `face` lights a screen the game does not draw on."""
    dx=ax-3.17; dy=cf-8.62; T=lambda a,b,m,**k: lohi((a[0]+dx,a[1]+dy,a[2]),(b[0]+dx,b[1]+dy,b[2]),m,**k); KX0,KY=2.35,8.62
    T((KX0+.28,KY+.06,.95),(KX0+.70,KY+.42,.985),STEELD,bev=.01); T((KX0+.26,KY+.04,.985),(KX0+.72,KY+.44,1.0),STEEL,bev=.006); T((3.45,KY+.1,.95),(3.55,KY+.3,1.0),BLK); box((3.5+dx,KY+.2+dy,1.18),(.42,.03,.3),BLK,rot=(-.2,0,0),bev=.01)
    if face: box((3.5+dx,KY+.2+dy-.0175,1.183),(.37,.002,.24),face,rot=(-.2,0,0))
def checkout(cf,ixe,ys,front,top,people,flm):
    """Weigh and pay across the door end of the island: three tills, a cashier behind each, the staff in between and the island behind them."""
    use('props'); w=ixe+.06
    lohi((-w,cf,0),(w,cf+.55,.9),front); lohi((-w-.04,cf-.05,.9),(w+.02,cf+.6,.95),top,bev=.01)
    for s_ in (-1,1): a,b=sorted((s_*(ixe-.06),s_*ixe)); lohi((a,cf+.55,0),(b,ys,.95),front); lohi((a-.01,cf+.55,.95),(b+.01,ys,.98),top,bev=.006)
    lohi((-ixe+.06,cf+.55,0),(ixe-.06,ys+.3,.012),flm)
    lit=mat('tillface','#163f2c',emit=.9)
    for ax in (-1.1,0,1.1): till(ax,cf,None if ax==0 else lit)
    for (x,y),c in zip(((-1.14,cf+.94),(-.24,cf+.94),(.86,cf+.94)),people): person(x,y,PI,c,'wave','cap',True,.42)
    solid(-w-.12,w+.12,cf-.12,ys)
def gate(yn,w,stone,top,door,ink,font):
    """The island's back end: counter either side of a waist-high swing door marked for staff, so the public can't wander in."""
    use('props'); g=.42; c=.035
    for a,b in ((-w,-g),(g,w)): lohi((a,yn,0),(b,yn+.5,ISLE_Y-c),stone); lohi((a,yn,ISLE_Y-c),(b,yn+.53,ISLE_Y),top,bev=.008)
    for s_ in (-1,1): lohi((s_*g-.025,yn+.18,0),(s_*g+.025,yn+.24,1.02),STEEL,bev=.006)
    lohi((-g+.03,yn+.19,.12),(-.01,yn+.23,.96),door,bev=.012); lohi((.01,yn+.19,.12),(g-.03,yn+.23,.96),door,bev=.012)
    for s_ in (-1,1): lohi((s_*.012-.006,yn+.17,.50),(s_*.012+.006,yn+.18,.66),STEEL)
    use('signs'); sg=mat('staffsign','#ffffff'); lohi((-.25,yn+.232,.70),(.25,yn+.236,.86),sg,bev=.004)
    text('STAFF ONLY',.065,(0,yn+.238,.755),(PI/2,0,PI),ink,.002,font); use('props')
def buffet(wallm,surround,inside,face,stone,top,bowl,body=None,dark=None,ceil=2.7,cards=('FROYO','',''),ink=None,font=None,inner=None,floor=None,back=False,strip=None,ixe=None,ys=None,yn=None,cf=None,cashiers=('#f6efe4','#f6efe4','#f6efe4'),pitch=None):
    """The whole self-serve layout for a dessert shop, from src/data/buffet.json.
    Machines on the right wall and round onto the back, or with `back` all along the back wall; a long island; the scale at the back left,
    or with `cf` a checkout across the island's door end. With `strip` the island has one row of bowls a side, this far apart."""
    plan=PLAN[NAME]; body=body or STEEL; dark=dark or mat('fdark','#3a3634'); ink=ink or BLK; ixe=ixe or IXE; ys=ys or YS; yn=yn or YN; dep=SDEP if strip else IDEP
    sauce=lambda c,i: i in plan.get('sauces',[]) or c['name']=='Sauces'
    if back:
        n=len(plan['machines']); SW=2*pitch if pitch else BAY; MB=[dict(x=(k-(n-1)/2)*SW,z=-(Y1-(YB-FY)),yaw=0,**({'pitch':pitch} if pitch else {})) for k in range(n)]
    else:
        M2=dict(x=X-(Y1-FY),z=-(7.43-BAY/2),yaw=-PI/2); M0=dict(x=X-(Y1-FY),z=-8.14,yaw=-PI/2); M1=dict(x=2.64,z=-FY,yaw=0); MB=[M2,M0,M1][3-len(plan['machines']):]
    for fr,flav,card in zip(MB,plan['machines'],(list(cards)+['']*4)[:len(MB)]): framed(lambda:machine_bay(math.ceil(len(flav)/2),wallm,surround,inside,face,ceil,card or None,ink,font,fr.get('pitch')),bayM(fr))
    use('props')
    if back: # the rest of the back wall: the same cabinet, a ledge for cups
        e=len(MB)*SW/2; fy=Y1-(YB-FY)
        for a,b in ((-X,-e),(e,X)): lohi((a,Y1-(YB-FW),0),(b,Y1,ceil),wallm); lohi((a,fy+.02,0),(b,Y1-(YB-FW),.80),wallm); lohi((a,fy+.17,.80),(b,Y1-(YB-FW)+.03,.83),surround,bev=.008)
        solid(-X-.1,X+.1,fy-.05,Y1)
    else:
        lohi((M1['x']+BAY/2,FW,0),(X,Y1,ceil),wallm); lohi((X-(Y1-FW),-M0['z']+BAY/2,0),(X,FW,ceil),wallm); lohi((M1['x']+BAY/2,-M0['z']+BAY/2,0),(X-(Y1-FW),FW,.83),surround)
        solid(X-(Y1-FY)-.02,X+.1,-MB[0]['z']-BAY/2-.05 if MB[0]['yaw'] else -M0['z']-BAY/2-.05,Y1)
    island(stone,top,inner or top,floor or mat('ifloor','#5a5550'),ixe,dep,ys,yn,cap=cf is None)
    if cf is not None: checkout(cf,ixe,ys,stone,top,cashiers,floor or mat('ifloor','#5a5550')); gate(yn,ixe-dep,stone,top,inner or top,ink,font); solid(-ixe-.12,ixe+.12,ys-.12,yn+.65)
    isle=plan['island']; IB=isle_bays(len(isle),ixe,ys,yn,[len(c['items']) for c in isle] if strip else None,[(.36 if sauce(c,c['items'][0]) else strip) for c in isle] if strip else None)
    for fr,c in zip(IB,isle): framed(lambda:isle_bay(['f' if sauce(c,i) else 'b' for i in c['items']],c['name'],bowl,body,dark,ink,font,fr.get('gap'),dep),bayM(fr))
    person(0,(ys+yn)/2+.9,-PI/2,'#f6efe4','wave','cap',True,.0)
    LAYOUT['bays']=[dict(fr) for fr in MB+IB]
    if cf is None: LAYOUT['weigh']=-1
    else: LAYOUT['checkout']=dict(x=0.0,z=-(cf+.24))
    light('AREA',(0,(ys+yn)/2,2.75),34*(yn-ys)/6,'#fff6ea',(2.2,(yn-ys)+.2))
    if back: light('AREA',(0,Y1-1.6,2.6),26,'#fff4e2',(len(MB)*SW,.4),(math.radians(30),0,0))
    else: light('AREA',(2.5,8.2,2.6),10,'#fff4e2',(1.4,.3),(math.radians(30),0,0)); light('AREA',(3.0,7.0,2.6),12,'#fff4e2',(.3,2.6),(0,math.radians(-30),0))
def puffy(word,size,y,z,cols,font,seed=5):
    """Fat, bevelled letters standing on a ledge, each nudged a little off true, in turn through `cols`."""
    use('signs'); rnd=random.Random(seed); G=[]
    for ch in word:
        if ch==' ': G.append(None); continue
        c=bpy.data.curves.new('t','FONT'); c.body=ch; c.font=font; c.size=size; c.extrude=size*.07; c.bevel_depth=size*.045; c.bevel_resolution=2; c.resolution_u=3; c.align_x='LEFT'; c.align_y='BOTTOM_BASELINE'
        o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
        xs=[v.co.x for v in me.vertices]; G.append((me,min(xs),max(xs)))
    gap=size*.07; sp=size*.34; W=sum((g[2]-g[1]+gap) if g else sp for g in G)-gap; x=-W/2; k=0
    for g in G:
        if not g: x+=sp; continue
        me,a,b=g; w=b-a; tilt=rnd.uniform(-.11,.11); bob=rnd.uniform(0,.05); dy=rnd.uniform(-.03,.03)
        me.transform(Matrix.Translation((x+w/2,y+dy,z+bob))@Euler((PI/2,0,0)).to_matrix().to_4x4()@Matrix.Rotation(tilt,4,'Z')@Matrix.Translation((-(a+w/2),0,0)))
        add(me,mat('puff%d'%(k%len(cols)),cols[k%len(cols)]),'signs',True); x+=w+gap; k+=1
    return W
# ---------- furniture ----------
def table(x,y,w,d,top,leg=BLK,legs=1):
    use('props'); box((x,y,.735),(w,d,.035),top,bev=.012)
    if legs==1: box((x,y,.37),(.07,.07,.7),leg); box((x,y,.015),(min(w,.5),min(d,.5),.03),leg)
    else:
        for a in (-1,1):
            for b in (-1,1): box((x+a*(w/2-.06),y+b*(d/2-.06),.36),(.045,.045,.72),leg)
def round_table(x,y,r,top,leg): use('props'); lathe([(.001,.7175),(r*.97,.7175),(r,.726),(r,.745),(r*.985,.7525),(.001,.7525)],(x,y,0),top,32); lathe([(.001,0),(.22,.0),(.22,.02),(.05,.05),(.04,.70),(.10,.72)],(x,y,0),leg,18)
def placed(fn,x,y,a):
    g=GROUP['detail']; s=len(g); fn(); M=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z')
    for o in g[s:]: o.data.transform(M)
def hoop(x,y,a,wood,seat): # spindle-back chair, YGF
    use('detail')
    def f():
        for dx in (-1,1): tube([(dx*.20,-.19,0),(dx*.175,-.16,.44)],.015,wood,6); tube([(dx*.21,.20,0),(dx*.18,.17,.44)],.015,wood,6)
        box((0,0,.45),(.43,.42,.05),seat,bev=.02,seg=2,smooth=True); tube([(cos(t)*.225,.18+.03*sin(t),.46+.40*sin(t)**.7) for t in [i/14*PI for i in range(15)]],.015,wood,6)
        for k in range(-3,4): tube([(k*.05,.185,.47),(k*.062,.205,.46+.40*max(0,1-(k*.062/.225)**2)**.35)],.006,wood,4)
    placed(f,x,y,a)
def ladder(x,y,a,wood,seat): # ladder-back chair, Gong Yuan
    use('detail')
    def f():
        for dx in (-1,1): box((dx*.185,-.18,.225),(.032,.032,.45),wood); box((dx*.185,.19,.42),(.032,.032,.84),wood,rot=(-.05,0,0))
        box((0,0,.455),(.42,.42,.035),seat,bev=.01)
        for z in (.60,.70,.80): box((0,.20+(z-.42)*.05,z),(.36,.018,.055),wood,bev=.005)
    placed(f,x,y,a)
def shellchair(x,y,a,cloth,leg): # padded tub chair, Zhang Liang
    use('detail')
    def f():
        for dx in (-1,1):
            for dy in (-1,1): tube([(dx*.20,dy*.19,0),(dx*.14,dy*.13,.40)],.013,leg,5)
        box((0,-.01,.45),(.46,.44,.09),cloth,bev=.035,seg=3,smooth=True); n=14; V=[];P=[]
        for i in range(n+1):
            t=PI*(i/n)*1.1-.05*PI; h=.74+.10*sin(t) if 0<t<PI else .74
            for q,(r,z) in enumerate(((.225,.44),(.262,.60),(.275,h),(.235,h),(.215,.60),(.195,.46))): V.append((cos(t)*r,sin(t)*r*.95,z))
        mesh(V,[(i*6+j,i*6+(j+1)%6,i*6+6+(j+1)%6,i*6+6+j) for i in range(n) for j in range(6)]+[tuple(range(6)),tuple(n*6+j for j in range(5,-1,-1))],cloth,None,True)
    placed(f,x,y,a)
def stool(x,y,wood,r=.17,h=.45): use('detail'); lathe([(.001,h-.05),(r*.92,h-.05),(r,h-.035),(r,h-.01),(r*.95,h),(.001,h)],(x,y,0),wood,20); [tube([(x+cos(a)*r*.62,y+sin(a)*r*.62,h-.04),(x+cos(a)*r*.95,y+sin(a)*r*.95,0)],.016,wood,6) for a in (.8,2.37,3.94,5.5)]
def plant(x,y,pot,h=1.2,n=170,size=.22,pr=.16,ph=.36): 
    use('detail'); lathe([(pr*.75,0),(pr,ph),(pr*.9,ph),(pr*.88,ph-.03)],(x,y,0),pot,16); lathe([(.001,ph-.03),(pr*.9,ph-.03)],(x,y,0),DIRT,12)
    for k in range(4): a=k*1.7; tube([(x,y,ph-.05),(x+cos(a)*.05,y+sin(a)*.05,h*.6),(x+cos(a)*.14,y+sin(a)*.14,h*.92)],.012,DIRT,5)
    leaves(n,lambda i:((x+R.gauss(0,.13)*1.1,y+R.gauss(0,.13)*1.1,ph+(h-ph)*R.random()**.7),(R.uniform(-1,1),R.uniform(-1,1),.5)),size)
def leaves(n,fn,size):
    use('detail'); n=n//2 if QUICK else n; by={0:([],[]),1:([],[]),2:([],[])}
    for i in range(n):
        p,dr=fn(i); d=Vector(dr)+Vector((R.uniform(-.7,.7),R.uniform(-.7,.7),R.uniform(-.5,.5))); d.normalize(); s=size*R.uniform(.6,1.3); w=d.cross(Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1)))); w.normalize(); V,F_=by[R.choice((0,1,1,2))]; k=len(V)
        p=Vector(p); n_=d.cross(w); e=Vector((0,0,-s*.16)); V+=[p,p+d*s*.34+w*s*.23+n_*s*.05,p+d*s*.34-w*s*.23+n_*s*.05,p+d*s*.72+w*s*.17+n_*s*.04+e*.4,p+d*s*.72-w*s*.17+n_*s*.04+e*.4,p+d*s+e]; F_+=[(k,k+1,k+2),(k+1,k+3,k+4,k+2),(k+3,k+5,k+4)] # a pointed oval that droops at the tip
    for (V,F_),m in zip(by.values(),(G1,G2,G3)):
        if V: mesh(V,F_,m)
def person(x,y,a,colour,pose='rest',hat=None,apron=False,lift=0): LAYOUT['people'].append(dict(at=[round(x,3),round(lift,3),round(-y,3)],turn=round(a,3),colour=colour,pose=pose,hat=hat,apron=apron))
EGG=mat('egg','#f6d26b','#fff2c4',20); GRN=mat('grn','#4d8f3a'); REDF=mat('redf','#c5241f'); CRM=mat('crm','#fff3df'); STICK=mat('stick','#b98550')
def bowl(x,y,z,outer,inner,soup,sides=18):
    use('detail'); sm=sides>10; lathe([(.05,0),(.06,.012),(.10,.045),(.135,.10),(.142,.105)],(x,y,z),outer,sides,smooth=sm); lathe([(.142,.105),(.132,.10),(.10,.06)],(x,y,z),inner,sides,smooth=sm)
    if soup:
        lathe([(.001,.086),(.125,.086)],(x,y,z),soup,sides)
        for i in range(7): a=R.uniform(0,6.28); r=R.uniform(0,.085); ell((x+cos(a)*r,y+sin(a)*r,z+.088),(R.uniform(.015,.032),R.uniform(.012,.026),.014),R.choice((EGG,GRN,CRM,REDF)),sub=1)
        for d in (0,.014): tube([(x+.175+d,y-.1,z+.004),(x+.175+d*1.8,y+.12,z+.004)],.003,STICK,5)
def cup(x,y,z,paper,yog,tops,s=1.35):
    use('detail'); lathe([(.001,.002),(.040*s,.0),(.055*s,.062*s),(.0585*s,.064*s),(.058*s,.068*s),(.053*s,.062*s)],(x,y,z),paper,18); pf=[(.054*s,.058*s)]
    for i in range(10): t=i/9; pf.append(((.050*(1-t)**.8+.004)*s+.004*s*cos(i*2.1),(.062+.055*t)*s))
    lathe(pf+[(.001,.121*s)],(x,y,z),yog,16)
    for i in range(5): a=R.uniform(0,6.28); r=.032*s; ell((x+cos(a)*r,y+sin(a)*r,z+.092*s),(.010*s,.010*s,.009*s),R.choice(tops),sub=1)
def stack(x,y,outer,inner,sides=20,n=7): 
    use('props'); box((x,y+.1,.4),(.42,.6,.8),STEELD)
    for i in range(n): bowl(x,y,.80+i*.03,outer,inner,None,sides)
def globe(x,y,z,r=.16,m=None): use('detail'); tube([(x,y,H),(x,y,z+r)],.005,BLK,4); ell((x,y,z),(r,r,r),m or mat('globe','#fff3e0',emit=2.2),sub=2)
def sky(strength=.9,c='#dfe8f2'):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(*rgb(c),1); bg.inputs[1].default_value=strength
def common_lights(warm='#ffe3c4',k=1,cold='#f3f8ff'):
    light('AREA',(-2.6,4.5,3.2),80*k,warm,(1.8,6)); light('AREA',(.6,4.6,3.2),95*k,warm,(2.2,5)); light('AREA',(3.5,4.5,3.2),62*k,warm,(1.4,6)); light('AREA',(-.8,8.2,3.2),66*k,'#fff0de',(6.5,.8)); light('AREA',(3.3,8.5,3.2),36*k,warm,(1.8,1)); light('AREA',(3.15,8.75,2.3),5,'#fff0de',(.7,.2),(math.radians(62),0,0))
    light('AREA',((CX0+CX1)/2,FY-.5,2.5),42*(k if k<.9 else 1)*(.5 if k<.9 else .8),'#fff8ee',(5.6,.2),(math.radians(48),0,0)); light('AREA',(0,-3.2,4.6),230,'#fff4e6',(9,2.5),(math.radians(32),0,0))
def chiller_light(): light('AREA',((CX0+CX1)/2,FY+.12,2.06),40,'#f3f8ff',(5.6,.08),(math.radians(18),0,0))

def views():
    V_MALL=(('a',(0,-1.5,1.7),(0,-13,2.6)),('b',(-6,-11.5,2.2),(4,0,3.0)),('c',(0,-12.2,1.8),(0,0,3.4)))
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.angle=math.radians(62); sc.view_settings.view_transform='Standard'; sc.render.resolution_x,sc.render.resolution_y=(880,512) if LOOK else (1100,640); sc.cycles.samples=10 if LOOK else 40; sc.cycles.use_denoising=True; sc.render.image_settings.file_format='JPEG'
    for nm,p,t in V_MALL if NAME=='mall' else (('out',(0,-3.3,1.9),(0,9,1.9)),('in',(.6,3.6,1.8),(-1,9.3,1.5)),('bar',(1.4,6.6,1.9),(3.2,9.2,1.6)),('back',(0,8,1.9),(0,-6,1.7)),('right',(-2,1,2.0),(9,5,1.9))) if NAME=='piaoxiang' else (('out',(0,-5.4,1.7),(0,0,2.0)),('in',(.6,.6,1.9),(-.7,8,1.35)),('bar',(-.9,6.9,2.0),(-.9,9.3,1.35)),('back',(1.6,7.8,2.1),(-2.6,1.5,1.1)),('right',(-1.4,1.2,2.0),(4.2,6.0,1.2)))+((('treat',(1.9,1.22*10/Y1,1.75),(4.2,1.22*10/Y1,1.0)),('side',(.2,2.6,1.9),(4.4,1.0,1.4))) if NAME=='ocd' else ()):
        if '--only' in sys.argv and nm not in sys.argv[sys.argv.index('--only')+1].split(','): continue
        p=(p[0],p[1]*Y1/10,p[2]); t=(t[0],t[1]*Y1/10,t[2]); cam.location=p; cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=os.path.join(OUT,'%s_view_%s.jpg'%(NAME,nm)); bpy.ops.render.render(write_still=True)
def gpu():
    sc.render.engine='CYCLES'; sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=4; sc.cycles.sample_clamp_indirect=4; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
    for d in pr.devices: d.use=d.type!='CPU'
    sc.cycles.device='CPU' if '--cpu' in sys.argv else 'GPU'
def finish():
    json.dump(LAYOUT,open(os.path.join(OUT,NAME+'_layout.json'),'w'))
    if '--layout' in sys.argv: print('DONE'); return
    print('TRIS',{k:sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in v) for k,v in GROUP.items()}); gpu()
    if LOOK: views(); print('DONE'); return
    bake()
def bake():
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
        im=bpy.data.images.new(o.name+'_o',SIZE,SIZE); im.colorspace_settings.name='Non-Color'; im.pixels.foreach_set(a.ravel()); im.filepath_raw=os.path.join(OUT,NAME+'_%s.png'%o.name); im.file_format='PNG'; im.save(); print('BAKE',o.name,round(time.time()-t0),'mean',a[...,:3].mean())
    t0=time.time(); c=detail.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); detail.data.color_attributes.active_color=c; bpy.ops.object.select_all(action='DESELECT'); detail.select_set(True); bpy.context.view_layer.objects.active=detail; sc.cycles.samples=64 if QUICK else 400
    bpy.ops.object.bake(type='COMBINED',pass_filter={'DIRECT','INDIRECT','DIFFUSE','EMIT'},target='VERTEX_COLORS'); n=len(detail.data.vertices); a=np.empty(n*4,'f'); c.data.foreach_get('color',a); a=a.reshape(-1,4); a[:,:3]=np.sqrt(curve(a[:,:3])); a[:,3]=1; c.data.foreach_set('color',a.ravel()); print('BAKE detail',round(time.time()-t0))
    c=signs.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); signs.data.color_attributes.active_color=c; a=np.ones((len(signs.data.vertices),4),'f')
    for p in signs.data.polygons:
        q=signs.material_slots[p.material_index].material.node_tree.nodes; q=next(n for n in q if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value
        for v in p.vertices: a[v,:3]=[math.sqrt(x) for x in q[:3]]
    c.data.foreach_set('color',a.ravel())
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,NAME+'.blend'))
    views()
    bpy.ops.object.select_all(action='DESELECT')
    for o in (room,props,detail,signs): o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,NAME+'_raw.glb'),use_selection=True,export_materials='NONE',export_yup=True,export_vertex_color='ACTIVE',export_normals=False)
    print('DONE')

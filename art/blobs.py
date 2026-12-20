"""Blob people for every shop. Faces +Y, feet at z=0, metres.
Run alone to export the player: blender -b --factory-startup -P art/blobs.py"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
PI=math.pi; sin=math.sin; cos=math.cos
CREAM='#fff4e4'; INK='#1b1514'; BLUSH='#ff9d8f'; MOUTH='#8a2f2a'
def _add(bm,fn,M):
    n=len(bm.verts); fn(bm); bm.verts.ensure_lookup_table(); bmesh.ops.transform(bm,matrix=M,verts=bm.verts[n:])
def ball(c,r,sub=3,rot=(0,0,0)): return lambda bm:_add(bm,lambda b:bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1),Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*r,1)))
def tube(pts,r0,r1,n=12):
    def f(bm):
        P=[Vector(p) for p in pts]; prev=None; rings=[]; k=len(P)
        for i,p in enumerate(P):
            t=(P[min(i+1,k-1)]-P[max(i-1,0)]).normalized(); a=(prev-t*prev.dot(t)) if prev is not None else (Vector((0,0,1)).cross(t) if abs(t.z)<.9 else Vector((1,0,0)).cross(t)); a.normalize(); prev=a; b=t.cross(a); q=r0+(r1-r0)*i/(k-1)
            rings.append([bm.verts.new(p+a*cos(j/n*2*PI)*q+b*sin(j/n*2*PI)*q) for j in range(n)])
        for A,B in zip(rings,rings[1:]):
            for j in range(n): bm.faces.new((A[j],A[(j+1)%n],B[(j+1)%n],B[j]))
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    return f
def lathe(pf,c=(0,0,0),n=28,scale=(1,1,1),rot=(0,0,0)):
    def f(bm):
        def g(b):
            R=[[b.verts.new((cos(j/n*2*PI)*r,sin(j/n*2*PI)*r,z)) for j in range(n)] for r,z in pf]
            for A,B in zip(R,R[1:]):
                for j in range(n): b.faces.new((A[j],A[(j+1)%n],B[(j+1)%n],B[j]))
            b.faces.new(R[0][::-1]); b.faces.new(R[-1])
        _add(bm,g,Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*scale,1)))
    return f
def solid(parts): # several simple shapes as one mesh
    bm=bmesh.new()
    for p in parts: p(bm)
    me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); return me
def melt(parts,tris,voxel=.012,soft=14):
    """Fuse simple shapes into one soft skin, so arms and legs grow out of the body."""
    o=bpy.data.objects.new('melt',solid(parts)); bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; m=o.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=soft
    dg=bpy.context.evaluated_depsgraph_get(); n=sum(len(p.vertices)-2 for p in o.evaluated_get(dg).to_mesh().polygons); m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,tris/n)
    dg.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return me
# Round little bean: (radius, height above its bottom), .955 tall
BEAN=[(.02,0),(.13,.006),(.21,.042),(.262,.11),(.282,.20),(.282,.29),(.272,.39),(.258,.49),(.249,.59),(.241,.68),(.222,.775),(.182,.862),(.115,.925),(.02,.955)]
def parts():
    """Everything a character is made of, as separate pieces: {name: [(mesh, colour)]}. 'TINT' takes the character's own colour."""
    out={}; T='TINT'; top=.95; S=lambda x,y,z:(x*1.05,y,z*.80); bean=lathe(BEAN,(0,0,0),scale=(1,.90,1))
    out['stand']=[(melt([bean],1700),T)]
    sit=[bean]
    for d in (-1,1): sit+=[tube([S(d*.095,.08,.12),S(d*.115,.26,.10),S(d*.115,.36,.06)],.092,.078),ball(S(d*.115,.38,.05),(.078,.085,.085),2)]
    out['sit']=[(melt(sit,2000),T)]
    for n,d in (('legL',-1),('legR',1)): out[n]=[(melt([tube([(0,0,0),(0,0,-.22)],.088,.076),ball((0,0,0),(.088,.088,.07),2),ball((d*.002,.045,-.238),(.080,.118,.062),3)],420,soft=8),T)]
    # An arm hangs from its shoulder at the origin and reaches forward; the game turns it.
    for n,d in (('armL',-1),('armR',1)): out[n]=[(melt([tube([(0,0,0),(d*.075,.09,-.075),(d*-.005,.265,-.15)],.070,.058),ball((0,0,0),(.070,)*3,2),ball((d*-.005,.265,-.15),(.074,.074,.070),2)],420,soft=8),T)]
    sk=out['stand'][0][0]; bvh=BVHTree.FromPolygons([v.co for v in sk.vertices],[p.vertices[:] for p in sk.polygons])
    def hit(x,z,side=1): h=bvh.ray_cast(Vector((x,side*1.5,z)),Vector((0,-side,0))); return (h[0],h[1]) if h[0] else (Vector((x,0,z)),Vector((0,side,0)))
    def around(a,z,off=0): d=Vector((sin(a),cos(a),0)); h=bvh.ray_cast(d*1.5+Vector((0,0,z)),-d); return h[0]+h[1]*off
    def patch(cx,cz,rx,rz,off,rings=7,n=32,power=2.0):
        V=[];F=[]
        for i in range(rings+1):
            k=min(1,i/(rings-1)); lip=i==rings
            for j in range(n):
                t=j/n*2*PI; c,q=cos(t),sin(t); ex=2/power; x=cx+rx*k*math.copysign(abs(c)**ex,c); z=cz+rz*k*math.copysign(abs(q)**ex,q); p,nr=hit(x,z); V.append(p+nr*(-.012 if lip else off*(1-.35*k**6)))
        for i in range(rings): F+=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for j in range(n)]
        me=bpy.data.meshes.new('p'); me.from_pydata([tuple(v) for v in V],[],F); me.update(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if sum(f.normal.y*f.calc_area() for f in bm.faces)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
        bm.to_mesh(me); bm.free(); return me
    fz=.665; eyes=[];glint=[];blush=[];happy=[]
    for d in (-1,1):
        p,_=hit(d*.064,fz+.012); eyes.append(ball((p.x,p.y+.009,p.z),(.0225,.010,.039),2)); glint.append(ball((p.x-.006,p.y+.0185,p.z+.015),(.0078,.003,.0098),2)); p,_=hit(d*.116,fz-.044); blush.append(ball((p.x,p.y+.0045,p.z),(.025,.0085,.0145),2,rot=(0,0,-d*.45)))
        happy.append(tube([tuple(hit(d*.066+t*.030,fz+.006+.026*(1-t*t))[0]+Vector((0,.011,0))) for t in [i/4-1 for i in range(9)]],.0078,.0078,7))
    out['face']=[(patch(0,fz,.172,.150,.010,power=2.3),CREAM),(solid(blush),BLUSH)]; out['eyes']=[(solid(eyes),INK),(solid(glint),'#ffffff')]; out['happy']=[(solid(happy),INK)]
    out['smile']=[(solid([tube([tuple(hit(t*.028,fz-.026-.017*(1-t*t))[0]+Vector((0,.0095,0))) for t in [i/4-1 for i in range(9)]],.0052,.0052,6)]),MOUTH)]
    p,_=hit(0,fz-.046); out['open']=[(solid([ball((0,p.y+.009,p.z),(.026,.008,.024),2)]),MOUTH),(solid([ball((0,p.y+.0135,p.z-.011),(.016,.006,.010),2)]),'#ff8a86')]
    out['apron']=[(patch(0,.285,.205,.165,.010,power=3.6),'#f4ead9'),(patch(0,.235,.090,.052,.018,rings=5,power=3.6),'#e2cfb2'),(solid([tube([around(a,.415,.008) for a in [i/40*2*PI for i in range(41)]],.011,.011,6)]),'#e2cfb2')]
    out['pack']=[(melt([ball((0,-.315,.40),(.160,.095,.165),3),ball((0,-.325,.34),(.160,.092,.13),3)],700,soft=6),'#e2463a'),(melt([ball((0,-.405,.325),(.105,.036,.066),3)],260,soft=3),'#b92f26'),(solid([tube([(-.035,-.29,.55),(-.03,-.295,.60),(.03,-.295,.60),(.035,-.29,.55)],.010,.010,6)]),'#b92f26'),(solid([tube([around(d*(1.62+1.12*cos(t)),.385+.155*sin(t)+.02*cos(t),.007) for t in [i/32*2*PI for i in range(33)]],.017,.017,8) for d in (-1,1)]),'#b92f26')]
    def lens(d,r=.052): p,_=hit(d*.066,fz+.010); return (p.x,p.y+.034,p.z)
    ring=lambda c,r,q:tube([(c[0]+cos(t)*r,c[1],c[2]+sin(t)*r) for t in [i/28*2*PI for i in range(29)]],q,q,7); A,B=lens(-1),lens(1); arms=[tube([(d*.118,A[1]-.002,A[2]+.008),(d*.20,A[1]-.10,A[2]+.012),(d*.245,.02,A[2]+.005)],.0062,.0062,6) for d in (-1,1)]
    out['glasses']=[(solid([ring(A,.052,.0068),ring(B,.052,.0068),tube([(A[0]+.050,A[1],A[2]+.004),(0,A[1]+.004,A[2]+.013),(B[0]-.050,B[1],B[2]+.004)],.0062,.0062,6)]+arms),'#3b2f7a')]
    sh=lambda c:lathe([(.0001,-.006),(.056,-.006),(.060,0),(.056,.006),(.0001,.006)],c,n=24,scale=(1,.86,1),rot=(PI/2,0,0)); out['shades']=[(solid([sh(A),sh(B),tube([(A[0]+.04,A[1],A[2]+.018),(B[0]-.04,B[1],B[2]+.018)],.010,.010,6)]+arms),INK)]
    out['hat-sprout']=[(solid([tube([(0,0,top-.02),(.004,-.004,top+.035),(0,0,top+.075)],.009,.007,7)]),'#5c9a3a'),(solid([ball((d*.052,0,top+.095),(.056,.030,.012),2,rot=(0,-d*.42,0)) for d in (-1,1)]),'#79bd4b')]
    out['hat-chilli']=[(solid([tube([(0,0,top-.015),(.004,0,top+.04),(.030,0,top+.095),(.072,0,top+.130),(.118,0,top+.135)],.034,.006,12),ball((0,0,top-.012),(.035,.035,.02),2)]),'#e8301f'),(solid([ball((0,0,top-.008),(.044,.044,.014),2)]),'#5c9a3a')]
    out['hat-bow']=[(solid([ball((.115+d*.056,.03,top-.050+d*-.034),(.052,.026,.042),2,rot=(0,.55,0)) for d in (-1,1)]),'#ff5f7e'),(solid([ball((.115,.036,top-.050),(.023,.025,.023),2)]),'#e8436a')]
    out['hat-mushroom']=[(solid([lathe([(.0,.0),(.215,.0),(.258,.018),(.265,.048),(.238,.105),(.178,.155),(.095,.185),(.0001,.193)],(0,-.015,top-.115),n=28,rot=(.10,0,0))]),'#ee5f36'),(solid([ball((x,y-.012,top+z),(r,r,r*.5),2,rot=(-y*4,x*4,0)) for x,y,z,r in ((.0,.03,.070,.038),(.145,.10,.012,.034),(-.14,.115,.012,.030),(.11,-.14,.022,.032),(-.14,-.09,.028,.034))]),CREAM)]
    out['hat-beanie']=[(solid([lathe([(.0,.0),(.233,.0),(.232,.05),(.212,.105),(.163,.160),(.092,.195),(.0001,.207)],(0,-.010,top-.160),n=28,rot=(.14,0,0))]),'#4a90d9'),(solid([lathe([(.224,-.014),(.246,-.004),(.246,.044),(.224,.052)],(0,-.010,top-.160),n=28,rot=(.14,0,0))]),'#fbf7f0'),(solid([ball((0,-.040,top+.066),(.046,.046,.043),2)]),'#fbf7f0')]
    out['hat-cap']=[(solid([lathe([(.0,.0),(.230,.0)]+[(.0001+.231*cos(k/11*PI/2)**.8,.012+.163*sin(k/11*PI/2)) for k in range(12)],(0,-.010,top-.150),n=40,rot=(.10,0,0))]),'#e2352a'),(solid([ball((0,.215,top-.150),(.130,.090,.013),3,rot=(-.16,0,0))]),'#c22a20')]
    CR=[i/5*2*PI+PI/2 for i in range(5)]
    out['hat-crown']=[(solid([tube([(cos(t)*.128,sin(t)*.118-.005,top-.020) for t in [i/36*2*PI for i in range(37)]],.026,.026,10)]+[tube([(cos(t)*.128,sin(t)*.118-.005,top-.02),(cos(t)*.150,sin(t)*.138-.005,top+.115)],.054,.006,10) for t in CR]),'#f09a0c'),(solid([ball((cos(t)*.152,sin(t)*.140-.005,top+.125),(.024,)*3,2) for t in CR]),'#ffffff'),(solid([ball((cos(t)*.155,sin(t)*.145-.005,top-.018),(.020,.020,.020),2) for t in [x+PI/5 for x in CR]]),'#e2203f')]
    out['hat-flower']=[(solid([ball((.13+cos(t)*.042,.055+.0,top-.045+sin(t)*.042),(.030,.016,.030),2) for t in [i/5*2*PI for i in range(5)]]),'#ffffff'),(solid([ball((.13,.066,top-.045),(.022,.018,.022),2)]),'#ffc83a')]
    out['hat-bowl']=[(solid([lathe([(.0001,.16),(.085,.16),(.092,.145),(.175,.085),(.232,.0),(.222,.0),(.0001,.02)],(0,-.010,top-.085),n=32,rot=(.08,0,0))]),'#2d2a2e'),(solid([tube([(cos(t)*.230,sin(t)*.230-.008,top-.085-sin(t)*.018) for t in [i/36*2*PI for i in range(37)]],.009,.009,7)]),'#f05a1e')]
    out['sticks']=[(solid([tube([(-.012+d*.016,.20,-.15),(-.02+d*.005,.50,-.02)],.0055,.0035,6) for d in (-1,1)]),'#c98f58')]; out['spoon']=[(solid([tube([(-.005,.20,-.15),(-.012,.40,-.06)],.006,.006,6),ball((-.014,.43,-.047),(.026,.036,.012),2,rot=(.42,0,0))]),'#ffffff')]
    return out
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'build')
    def lin(h): return [((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in (int(h[i:i+2],16)/255 for i in (1,3,5))]
    n=0
    for name,list_ in parts().items():
        bm=bmesh.new(); col=bm.verts.layers.float_color.new('Col')
        for me,c in list_:
            k0=len(bm.verts); bm.from_mesh(me); bm.verts.ensure_lookup_table(); k=(*(lin(c) if c!='TINT' else (1,1,1)),1)
            for v in bm.verts[k0:]: v[col]=k
        me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.color_attributes.active_color_index=0; o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); n+=len(me.polygons); print(name,len(me.polygons))
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'blob_raw.glb'),use_selection=True,export_materials='NONE',export_yup=True,export_vertex_color='ACTIVE',export_normals=True); print('DONE',n)

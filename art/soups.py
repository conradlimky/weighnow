"""Renders every shop's soup bases in two layers: the bowl, and the toppings that move.
Run after food.py: blender -b art/build/food.blend -P art/soups.py -- [hideout yangguofu gongyuan zhangliang]"""
import bpy, math, os, random, sys
from mathutils import Vector, Euler
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'build'); sc=bpy.context.scene; rnd=random.Random(4)
KEEP='beef lotus prawn broccoli corn potato enoki woodear napa'.split(); src={}
for o in list(sc.objects):
    if o.name in KEEP: src[o.name]=(o.data,max(o.dimensions)/max(o.scale)); 
    bpy.data.objects.remove(o)
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5))+(1,)
def mat(name,col,rough=.4,coat=0,col2=None,scale=3,sss=0,edge=(.45,.6)):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.05; b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.1,.05,.03)
    if col2:
        t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=3; c=N.new('ShaderNodeTexCoord'); L.new(c.outputs['Object'],t.inputs['Vector']); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position,r.color_ramp.elements[1].position=edge; r.color_ramp.elements[0].color,r.color_ramp.elements[1].color=lin(col),lin(col2); L.new(t.outputs['Fac'],r.inputs['Fac']); L.new(r.outputs['Color'],b.inputs['Base Color'])
    return m
def obj(name,V,F,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.materials.append(m)
    for p in me.polygons: p.use_smooth=smooth
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
def lathe(name,prof,m,n=96):
    V=[(r*math.cos(a),r*math.sin(a),z) for r,z in prof for a in [i*math.tau/n for i in range(n)]]; F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(prof)-1) for i in range(n)]; return obj(name,V,F,m)
def tube(name,pts,rad,m,n=12):
    V=[];F=[]
    for k,(p,r) in enumerate(zip(pts,rad)):
        d=(Vector(pts[min(k+1,len(pts)-1)])-Vector(pts[max(k-1,0)])).normalized(); u=d.cross(Vector((0,0,1))).normalized(); v=d.cross(u)
        V+=[tuple(Vector(p)+u*math.cos(a)*r+v*math.sin(a)*r) for a in [i*math.tau/n for i in range(n)]]
    for k in range(len(pts)-1): F+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
    return obj(name,V,F,m)
BLACK=mat('black','#2a2523',.25,.6); RED=mat('red','#e8301c',.3,.5); CHILLI=mat('chilli','#a3110a',.22,.8,'#d42a12',4); STEM=mat('stem','#8a9a3c',.6); PEP=mat('pep','#7a2a1c',.7); GREEN=mat('green','#3f9a2e',.4,.3,'#8fce4a',6); GOJI=mat('goji','#e0341a',.3,.7,sss=.2); SES=mat('ses','#fbe9bd',.5); TOM=mat('tom','#d8200f',.15,1,sss=.2); TOMIN=mat('tomin','#f4552d',.2,.8,'#ffb04a',9,.2); 
def chilli(x,y,z,yaw,s=1):
    P=[];R=[]
    for k in range(13): t=k/12; P.append((-.26+.52*t,.10*math.sin(t*3),.05*math.sin(t*3.1))); R.append(max(.004,.062*math.sin(min(1,(t*1.0+.12)*1.25)*1.57)*(1-t**3)))
    o=tube('ch',P,R,CHILLI); st=tube('st',[(-.26,0,0),(-.31,-.02,.02),(-.36,-.02,.05)],[.026,.014,.012],STEM); st.parent=o; o.location=(x,y,z); o.rotation_euler=(rnd.uniform(-.3,.3),rnd.uniform(-.2,.2),yaw); o.scale=(s,)*3; return [o,st]
def ring(x,y,z,s=1):
    o=lathe('on',[(.05,-.025),(.075,-.025),(.075,.025),(.05,.025),(.05,-.025)],GREEN,20); o.location=(x,y,z); o.scale=(s,s*rnd.uniform(.8,1),s); o.rotation_euler=(rnd.uniform(-.5,.5),rnd.uniform(-.5,.5),0); return [o]
def ball(x,y,z,r,m,sq=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=r,location=(x,y,z)); o=bpy.context.object; o.data.materials.append(m); o.scale=(1,1/sq,.8/sq); o.rotation_euler=(0,0,rnd.uniform(0,6)); bpy.ops.object.shade_smooth(); return [o]
MEAT=mat('meat','#4a2313',.45,.5,'#8a5132',2.2); FRIED=mat('fried','#c8741c',.5,.4,'#7c3a0c',2.4)
def food(n,x,y,z,size,rot):
    d,m=src[n]; d=d.copy()
    for k,c in (('beef',MEAT),('potato',FRIED)):
        if n==k: d.materials.clear(); d.materials.append(c)
    o=bpy.data.objects.new(n,d); sc.collection.objects.link(o); s=size/m; o.scale=(s,)*3; o.location=(x,y,z); o.rotation_euler=rot; return [o]
def wedge(x,y,z,yaw,s=1):
    n=18; V=[];F=[]                                                 # a thick slice of tomato, skin outside, flesh on top
    o=lathe('tm',[(0,.05),(.2,.052),(.235,.04),(.245,0),(.23,-.05),(0,-.05)],TOMIN,40); o.data.materials.append(TOM)
    for p in o.data.polygons:
        if math.hypot(*p.center[:2])>.215: p.material_index=1
    seeds=[]
    for k in range(5):
        a=k*math.tau/5; q=ball(x,y,z,.045,mat('seed%d%f'%(k,x),'#ffc65c',.2,.8),1.6)[0]; q.parent=o; q.location=(.125*math.cos(a),.125*math.sin(a),.05); q.rotation_euler=(0,0,a); seeds.append(q)
    o.location=(x,y,z); o.rotation_euler=(rnd.uniform(-.2,.2),rnd.uniform(-.2,.2),yaw); o.scale=(s,)*3; return [o]+seeds
def bowl():
    prof=[(0,0),(.42,0),(.44,.06),(.66,.16),(.88,.36),(1.0,.62),(.965,.62),(.85,.38),(.62,.2),(.4,.12),(0,.11)]; b=lathe('bowl',prof,BLACK); bpy.context.view_layer.objects.active=b; s=b.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; r=lathe('rim',[(1.0+.03*math.cos(a),.62+.03*math.sin(a)) for a in [i*math.tau/10 for i in range(11)]],RED); return [b,r]
def broth(m,z=.44,r=.9):
    o=lathe('broth',[(0,z),(r*.5,z),(r*.97,z+.002),(r,z+.014)],m); return [o]
def oil(m,n,z=.446):
    out=[]
    for _ in range(n):
        a=rnd.uniform(0,6.28); d=math.sqrt(rnd.random())*.74; q=ball(d*math.cos(a),d*math.sin(a),z,rnd.uniform(.025,.09),m); q[0].scale=(1,rnd.uniform(.7,1),.1); out+=q
    return out
def dry():
    base=bowl()+broth(mat('sauce','#5a130a',.2,.8,'#8a2413',5),.3,.8); top=[]
    for n,x,y,z,s,r in (('potato',-.45,.2,.42,.5,(.3,.3,0)),('lotus',.35,.42,.46,.55,(.5,.2,.4)),('beef',-.1,.5,.48,.5,(.2,.2,.7)),('corn',.55,-.05,.46,.42,(.4,.5,.2)),('potato',.1,-.4,.42,.5,(.1,.3,1)),('beef',-.5,-.2,.45,.5,(.2,.1,2)),('broccoli',.1,.1,.48,.5,(.5,.3,1))): base+=food(n,x,y,z,s,r)
    for n,x,y,z,s,r in (('lotus',-.3,-.22,.68,.56,(.45,-.2,.3)),('prawn',.32,-.2,.7,.56,(.3,.2,.5)),('beef',.02,.16,.74,.56,(.2,.1,.6)),('broccoli',-.42,.2,.68,.46,(.7,.1,.2)),('corn',.42,.22,.7,.36,(.6,.4,1.2))): top+=food(n,x,y,z,s,r)
    top+=chilli(-.02,-.42,.72,.3,1.15)+chilli(.1,.02,.9,2.2,1.1)+chilli(-.3,.42,.78,-.6,1)
    for _ in range(46): a=rnd.uniform(0,6.28); d=math.sqrt(rnd.random())*.55; top+=ball(d*math.cos(a),d*math.sin(a)*.9,.86-d*.24+rnd.uniform(-.03,.03),.02,SES,1.5)
    return base,top
def mala():
    base=bowl()+broth(mat('malab','#e2692f',.18,1,'#b92a10',2.6,.1))+oil(mat('oilm','#c01c08',.05,1),30); top=chilli(-.36,.22,.5,.5,1.35)+chilli(.34,-.2,.5,-.5,1.45)+chilli(.18,.45,.5,2.8,1.15)
    for x,y in ((-.1,-.1),(-.02,-.17),(-.14,-.22),(.1,.12),(-.5,-.2),(.6,.18),(-.2,.55),(.02,.2),(.45,.1)): top+=ball(x,y,.47,.042,PEP)
    for x,y in ((-.35,-.42),(.0,-.5),(.55,-.12),(-.62,.05),(.05,.02)): top+=ring(x,y,.48,1.15)
    return base,top
def collagen():
    base=bowl()+broth(mat('colb','#fff0cf',.2,.8,'#f0d39a',2.2,.2,(.5,.75)))+oil(mat('oilc','#f3c766',.05,1),22); top=[]
    for x,y in ((-.4,.1),(-.1,-.35),(.35,.28),(.5,-.2),(.05,.12),(-.25,.5)): top+=ball(x,y,.47,.075,GOJI,1.7)
    for x,y in ((-.2,-.05),(.2,-.1),(.15,.45),(-.5,-.2),(.28,-.42),(-.3,-.5),(.6,.1),(-.45,.4),(.4,.02)): top+=ring(x,y,.48,1.35)
    return base,top
def tomato():
    base=bowl()+broth(mat('tomb','#f2542a',.18,1,'#ff8a45',2.4,.1,(.45,.7)))+oil(mat('oilt','#ffa64a',.05,1),16); top=wedge(-.34,.12,.49,.3,1.45)+wedge(.36,-.12,.49,1.2,1.5)+wedge(.12,.48,.49,2,1.15)
    for x,y in ((0,-.42),(-.3,-.4),(-.02,.02),(.62,.3),(-.62,-.2),(.08,-.58)): top+=ring(x,y,.48,1.3)
    return base,top
LIME=mat('lime','#7fb83a',.3,.5,'#c9e27a',7); PICK=mat('pick','#b9b04a',.35,.5,'#e3dc8c',5); ZEST=mat('zest','#f2ead0',.4,.3); LEMON=mat('lemon','#8f9c46',.4,.3); PASTE=mat('paste','#c98a45',.35,.5,'#8f5522',3)
def soup(name,a,b,oilc,n,scale=2.3): return bowl()+broth(mat(name,a,.2,.9,b,scale,.15))+oil(mat(name+'o',oilc,.05,1),n)
def rings(top,pts,s=1.3):
    for x,y in pts: top+=ring(x,y,.48,s)
def slab(x,y,z,yaw,m,w=.19,h=.10):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.data.materials.append(m); o.scale=(w,h,.035); o.rotation_euler=(rnd.uniform(-.25,.25),rnd.uniform(-.25,.25),yaw); b=o.modifiers.new('b','BEVEL'); b.width=.3; b.segments=3; return [o]
def lime(x,y,yaw,s=1):
    o=lathe('lm',[(0,.03),(.15,.032),(.17,.03),(.185,0),(.17,-.03),(0,-.03)],LIME,36); o.location=(x,y,.5); o.rotation_euler=(.25,.1,yaw); o.scale=(s,)*3; r=lathe('lr',[(.165,.034),(.188,.02),(.192,0),(.185,-.02)],mat('peel','#3f8a1f',.35,.5),36); r.parent=o; return [o,r]
def bone(): # milky pork bone
    base=soup('boneb','#fff6e2','#f3dcae','#f7d98a',16); top=[]
    for x,y in ((-.4,.1),(.35,.28),(.1,-.4)): top+=ball(x,y,.47,.075,GOJI,1.7)
    rings(top,((-.2,-.05),(.2,-.1),(.15,.45),(-.5,-.25),(.4,-.35),(-.3,-.5),(.6,.1),(-.3,.45))); return base,top
def pickled(): # pickled mustard greens
    base=soup('pickb','#f3e3a0','#d9bd58','#e8c23c',20); top=[]
    for x,y,a in ((-.4,.1,.3),(-.1,-.35,1.2),(.35,.25,2.1),(.45,-.2,.8),(.02,.1,2.8),(-.25,.48,.2),(.2,-.52,1.7)): top+=slab(x,y,.49,a,PICK)
    top+=chilli(.12,.42,.5,.4,.95)+chilli(-.45,-.3,.5,2.2,.95); rings(top,((.62,.1),(-.62,.15),(.1,-.12))); return base,top
def sourbone(): # bone broth soured with pickles
    base=soup('sourb','#fdeec4','#eacb80','#f0b23a',18); top=chilli(.28,-.22,.5,-.5,1.1)
    for x,y,a in ((-.4,.12,.3),(.3,.32,2.1),(-.15,-.42,.8)): top+=slab(x,y,.49,a,PICK)
    rings(top,((0,.05),(-.2,.45),(.58,.05),(-.58,-.2),(.1,-.55))); return base,top
def garden(): # clear vegetable
    base=soup('gardb','#f6e8b4','#dfca78','#f3df92',10); top=food('corn',-.35,.2,.5,.46,(.4,.3,.2))+food('broccoli',.35,.25,.52,.46,(.6,.1,.4))+food('lotus',.1,-.35,.5,.5,(.3,.1,.6)); rings(top,((-.1,.5),(-.5,-.25),(.55,-.12),(0,.02),(-.2,-.1))); return base,top
def sourmix(): # dry toss, sour and spicy
    b,t=dry(); rings(t,((-.1,-.1),(.3,.35),(-.45,-.1),(.2,-.5)),1.2); return b,t
def stirfry(): # Hot Hideout's oriental stir fry: the dry toss in a dark soy glaze, spring onion, no chilli
    base=bowl()+broth(mat('soyg','#3a1a0c',.2,.8,'#6a3414',5),.3,.8); top=[]
    for n,x,y,z,s_,r in (('potato',-.45,.2,.42,.5,(.3,.3,0)),('lotus',.35,.42,.46,.55,(.5,.2,.4)),('beef',-.1,.5,.48,.5,(.2,.2,.7)),('broccoli',.1,.1,.48,.5,(.5,.3,1)),('potato',.1,-.4,.42,.5,(.1,.3,1))): base+=food(n,x,y,z,s_,r)
    for n,x,y,z,s_,r in (('lotus',-.3,-.22,.68,.56,(.45,-.2,.3)),('prawn',.32,-.2,.7,.56,(.3,.2,.5)),('beef',.02,.16,.74,.56,(.2,.1,.6)),('enoki',-.4,.25,.7,.4,(.6,.1,.2))): top+=food(n,x,y,z,s_,r)
    G=mat('scal','#5fa83a',.4)
    for _ in range(26): a=rnd.uniform(0,6.28); d=math.sqrt(rnd.random())*.5; top+=ball(d*math.cos(a),d*math.sin(a)*.9,.84-d*.22,.035,G,.45)
    for _ in range(40): a=rnd.uniform(0,6.28); d=math.sqrt(rnd.random())*.55; top+=ball(d*math.cos(a),d*math.sin(a)*.9,.86-d*.24,.02,SES,1.5)
    return base,top
def sesame(): # dry toss in sesame and peanut sauce
    base=bowl()+broth(PASTE,.34,.8); top=[]
    for n,x,y,z,s,r in (('potato',-.45,.2,.44,.5,(.3,.3,0)),('lotus',.35,.42,.48,.55,(.5,.2,.4)),('beef',-.1,.5,.5,.5,(.2,.2,.7)),('corn',.55,-.05,.48,.42,(.4,.5,.2)),('broccoli',.05,-.35,.5,.5,(.5,.3,1)),('beef',-.5,-.2,.47,.5,(.2,.1,2))): base+=food(n,x,y,z,s,r)
    cap=lathe('cap',[(0,.80),(.18,.775),(.30,.70),(.36,.62),(.30,.58)],PASTE,48); cap.scale=(1.15,.95,1); top+=[cap]
    for _ in range(60): a=rnd.uniform(0,6.28); d=math.sqrt(rnd.random())*.32; top+=ball(d*math.cos(a),d*math.sin(a),.815-d*.28,.021,SES if rnd.random()<.7 else STEM,1.5)
    rings(top,((-.35,-.4),(.45,.25),(-.4,.35),(.35,-.4)),1.25); return base,top
def mushroom():
    base=soup('mushb','#e8c98e','#c79a56','#dba84a',14); top=[]
    for x,y,a in ((-.36,.12,.2),(.34,.22,1.4),(.02,-.36,2.4)): # sliced caps
        st=lathe('ms',[(0,-.02),(.07,-.02),(.07,.02),(0,.02)],ZEST,16); st.scale=(.8,1.7,1); cp=lathe('mc',[(0,.03),(.17,.03),(.2,0),(.17,-.03),(0,-.03)],mat('mcap','#8a5a34',.4,.4,'#c99a64',5),30); cp.scale=(1,.62,1); cp.parent=st; cp.location=(0,.1,0); st.location=(x,y,.5); st.rotation_euler=(.2,.1,a); st.scale=(1.25,)*3; top+=[st,cp]
    top+=food('woodear',.4,-.22,.5,.36,(.3,.2,.5)); rings(top,((-.1,.1),(-.5,-.2),(.1,.5),(-.25,-.5),(.62,.02))); return base,top
def tomyum():
    base=soup('tomyb','#f58238','#e0531a','#e2380f',26); top=lime(-.35,.15,.3,1.25)+lime(.38,-.15,1.1,1.2)+food('prawn',.05,.38,.54,.5,(.3,.2,.5))+chilli(-.05,-.32,.5,.5,1.15)
    for x,y,a in ((.45,.3,.7),(-.45,-.25,2.2)): o=tube('lg',[(-.16,0,0),(.16,.01,0)],[.032,.028],LEMON,12); o.location=(x,y,.5); o.rotation_euler=(0,.1,a); top+=[o]
    return base,top
def malatang(): # old-school: milky, chilli oil on top, sesame
    base=soup('mltb','#f0a466','#d8622c','#c01c08',26); top=chilli(-.34,.2,.5,.5,1.2)+chilli(.3,-.28,.5,-.5,1.1); rings(top,((-.1,-.1),(.2,.35),(-.45,-.25),(.55,.1),(-.1,-.5)))
    for _ in range(70): a=rnd.uniform(0,6.28); d=math.sqrt(rnd.random())*.7; top+=ball(d*math.cos(a),d*math.sin(a),.458,.02,SES,1.5)
    return base,top
def laksa(): # coconut curry with fried tofu and prawn
    base=soup('lakb','#f7b066','#e8803a','#d8380f',30); top=food('prawn',-.3,.15,.54,.52,(.3,.2,.5))+food('prawn',.1,-.38,.54,.48,(.2,.3,2.2)); P=mat('lkp','#d99a3c',.6,.1,'#b8741f',5)
    for x,y,a in ((.38,.2,.4),(.02,.45,1.3),(-.45,-.3,2.2)): q=slab(x,y,.5,a,P,.19,.17); q[0].scale=(.2,.19,.11); top+=q
    top+=lime(.46,-.2,.9,.95); rings(top,((-.05,.0),(.2,-.1),(-.6,.1))); return base,top
def fishmaw(): # golden chicken broth, puffed fish maw, goji
    base=soup('fmwb','#fbe3a0','#eebf58','#f3c22e',20); M_=mat('maw','#fbf0d2',.5,.3,'#ecd39a',7); top=[]
    for x,y,a in ((-.35,.15,.3),(.3,.28,1.4),(.1,-.32,2.3),(-.3,-.38,.9)): q=slab(x,y,.5,a,M_,.24,.15); q[0].scale=(.25,.15,.07); top+=q
    for x,y in ((.5,-.1),(-.05,.02),(.0,.5),(-.6,-.1),(.38,-.45)): top+=ball(x,y,.47,.072,GOJI,1.7)
    rings(top,((.15,.05),(-.15,-.15),(.58,.2),(-.2,.5))); return base,top
SETS={'hideout':('#2a2523','#e8301c',(dry,stirfry,mala,collagen,tomato)),'yangguofu':('#ea5a12','#fff3e6',(bone,tomato,tomyum,collagen,sourmix)),'gongyuan':('#24211f','#d9a441',(mala,pickled,sourbone,garden,bone,tomato,sourmix,sesame)),'zhangliang':('#26272b','#f0560f',(mala,tomato,mushroom,tomyum)),'ocd':('#df4a22','#f8f3ea',(mala,malatang,pickled,laksa,bone,tomato,mushroom,fishmaw,dry,sourmix,sesame)),'piaoxiang':('#efece6','#ffffff',(dry,mala))}
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); cam.data.type='ORTHO'; cam.data.ortho_scale=2.16; cam.rotation_euler=(math.radians(42),0,0); d=cam.rotation_euler.to_matrix()@Vector((0,0,1)); cam.location=Vector((0,0,.36))+d*9; sc.camera=cam
for e,r,c in ((2.6,(.7,.55,0),(1,.95,.88)),(1.5,(-1.0,.5,0),(1,.86,.75)),(.8,(.9,-1.0,0),(.85,.92,1))):
    L=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); L.data.energy=e; L.data.angle=.2; L.data.color=c; L.rotation_euler=r; sc.collection.objects.link(L)
w=bpy.data.worlds.new('iw'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(1,.97,.93,1); bg.inputs[1].default_value=.5
sc.render.engine='CYCLES'; sc.cycles.samples=96; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.render.resolution_x=384; sc.render.resolution_y=384; sc.render.resolution_percentage=100; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
def paint(m,c): next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=lin(c)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for shop in args or SETS:
  out,rimc,list_=SETS[shop]; paint(BLACK,out); paint(RED,rimc); rnd.seed(4)
  for k,f in enumerate(list_):
      base,top=f()
      for o in top: o.visible_camera=False                            # still casts shadows on the soup
      sc.render.filepath=os.path.join(OUT,f'soup_{shop}_{k}a.png'); bpy.ops.render.render(write_still=True)
      for o in top: o.visible_camera=True
      for o in base: o.is_holdout=True
      sc.render.filepath=os.path.join(OUT,f'soup_{shop}_{k}b.png'); bpy.ops.render.render(write_still=True)
      for o in base+top: bpy.data.objects.remove(o)

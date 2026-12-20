"""Renders one transparent icon per ingredient from the real 3D food, as a 6x6 sheet.
Run after food.py: blender -b art/build/food.blend -P art/icons.py"""
import bpy, math, os, sys
from mathutils import Vector, Euler
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'build')
ORDER='bokchoy napa broccoli enoki woodear corn potato lotus kelp puff frozentofu beancurd cheesetofu fishtofu ricecake instant glass spinach spam sausage beef lamb porkbelly chicken quail fishball blood cuttle shrimpball crab prawn fishslice squid octopus clam mussel kingoyster shiitake friedegg scallop beansprout purplenoodle udon meatball roeball lobsterball lettuce carrot okra youtiao dumpling tako taukwa mantou otah bamboo pumpkin cauliflower oystermush konjac intestine babycorn'.split()
SET=sys.argv[sys.argv.index('--set')+1] if '--set' in sys.argv else 'food'; N=8
if SET=='toppings': ORDER='strawberry mango blueberry kiwi banana compote mochi pinkmochi dough nata cocojelly mangopearl passionpearl brownie cookie crumble buttons milkball kunafa granola almond wafer popcandy cinnamelt macadamia grapes pistnut stickyrice chocchips coconut waferroll oreo honeystars marshmallow sourcandy redbean watermelon pineapple lychee caramelbanana strawmochi mangomochi kiwipearl strawpearl malteser soil pretzel milkdrops zebra cornflake cashew almondbits icedgems cococrunch chia walnut grapepearl chendol pocky sprinkles redvelvet'.split(); N=8
sc=bpy.context.scene
for o in list(sc.objects):
    if o.name not in ORDER: bpy.data.objects.remove(o)
LONG={'ricecake','crab','sausage','beancurd','enoki','bokchoy','napa','broccoli','porkbelly','cauliflower','babycorn'}
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); cam.data.type='ORTHO'; cam.data.ortho_scale=N; cam.rotation_euler=(math.radians(50),0,0); d=cam.rotation_euler.to_matrix()@Vector((0,0,1)); cam.location=d*20; sc.camera=cam
right,up=cam.rotation_euler.to_matrix()@Vector((1,0,0)),cam.rotation_euler.to_matrix()@Vector((0,1,0))
for i,n in enumerate(ORDER):
    o=sc.objects[n]; o.rotation_euler=Euler((0,0,math.radians(38 if n in LONG else 24))); o.scale=(1,1,1); bpy.context.view_layer.update()
    P=[o.matrix_world.to_3x3()@v.co for v in o.data.vertices]; a=[p.dot(right) for p in P]; b=[p.dot(up) for p in P]; s=.88/max(max(a)-min(a),max(b)-min(b)); o.scale=(s,s,s)
    o.location=right*((i%N)-(N-1)/2-(max(a)+min(a))/2*s)+up*((N-1)/2-(i//N)-(max(b)+min(b))/2*s)
for e,r,c in ((2.1,(.75,.6,0),(1,.95,.88)),(.55,(1.0,-.9,0),(.85,.92,1))):
    L=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); L.data.energy=e; L.data.angle=.25; L.data.color=c; L.rotation_euler=r; sc.collection.objects.link(L)
w=bpy.data.worlds.new('iw'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(1,.97,.93,1); bg.inputs[1].default_value=.42
sc.render.engine='CYCLES'; sc.cycles.samples=64; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.render.resolution_x=sc.render.resolution_y=192*N; sc.render.resolution_percentage=100; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=os.path.join(OUT,'icons.png' if SET=='food' else 'icons-'+SET+'.png'); bpy.ops.render.render(write_still=True)

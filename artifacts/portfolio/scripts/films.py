# Blender 5.3. Render the independent short product loops, without footage or external assets.
import bpy as b, sys, os, math, random
from math import pi, sin,cos
from mathutils import Vector
op=b.ops
op.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
p=b.context.preferences.addons['cycles'].preferences
p.compute_device_type='OPTIX'
p.get_devices()
for d in p.devices:d.use=(d.type=='OPTIX')
s.cycles.device='GPU'
s.cycles.samples=7
s.cycles.denoiser='OPTIX'
s.cycles.use_denoising=True
s.cycles.max_bounces=4
s.render.use_persistent_data=True
s.render.resolution_x=s.render.resolution_y=720
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.compression=6
world=b.data.worlds.new('Studio')
s.world=world
world.use_nodes=True
world.node_tree.nodes.get("Background").inputs[0].default_value=(.39,.385,.37,1)
scene,count=sys.argv[-2:]
count=int(count)
outdir=os.path.abspath('node_modules/.qa/cinema')
random.seed(43)
def aim(o):
 o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
def light(xyz,w,a,h):
 op.object.light_add(type='AREA',location=xyz)
 l=b.context.object
 l.data.energy=w
 l.data.shape='RECTANGLE'
 l.data.size=a
 l.data.size_y=h
 aim(l)
 return l
op.object.camera_add(location=(6,-10,5.8))
cam=b.context.object
s.camera=cam
aim(cam)
cam.data.type='ORTHO'
cam.data.ortho_scale=5.75
key=light((-4,-4,6),780,5,4)
light((2,3,5),920,5,2)
light((6,-1,0),160,1,4)
light((-3,3,-1),100,4,.6)
op.object.empty_add()
rig=b.context.object
def mat(n,rgb,m=0,r=.4,bump=0):
 o=b.data.materials.new(n)
 o.use_nodes=True
 nodes=o.node_tree.nodes
 P=nodes.get('Principled BSDF')
 P.inputs[0].default_value=(*rgb,1)
 P.inputs['Metallic'].default_value=m
 P.inputs['Roughness'].default_value=r
 if bump:
  tex=nodes.new('ShaderNodeTexNoise')
  tex.inputs['Scale'].default_value=180
  tex.inputs['Detail'].default_value=3
  bumpmap=nodes.new('ShaderNodeBump')
  bumpmap.inputs['Distance'].default_value=.022
  bumpmap.inputs['Strength'].default_value=bump
  o.node_tree.links.new(tex.outputs[0],bumpmap.inputs['Height'])
  o.node_tree.links.new(bumpmap.outputs[0],P.inputs['Normal'])
 return o
ink=mat('ink',(.008,.008,.007),.1,.5)
white=mat('paper',(.865,.835,.74),0,.46,.16)
red=mat('vermilion',(.692,.064,.011),.1,.48,.31)
steel=mat('titanium',(.65,.64,.62),.94,.24,.07)
dark=mat('carbon',(.032,.03,.027),.56,.235)
def finish(o,m,r=0):
 o.parent=rig
 o.data.materials.append(m)
 if r:
  be=o.modifiers.new('Fillets','BEVEL')
  be.width=r;be.segments=4;be.harden_normals=True
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def box(m,loc,dims,r=.002):
 op.mesh.primitive_cube_add(size=1,location=loc)
 o=b.context.object
 o.dimensions=dims
 op.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(o,m,r)
def text(word,pos,size,rot=(pi/2,0,0),material=ink):
 op.object.text_add(location=pos,rotation=rot)
 o=b.context.object
 o.data.body=word;o.data.size=size;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.space_character=1.05
 return finish(o,material)
def parcel():
 light((0,-6,1),490,3,4)
 box(red,(0,0,0),(3,2.68,2.55),.052)
 for i in [-1,1]:
  box(red,(0,i*.671,1.286),(2.982,1.337,.04),.017)
  box(red,(0,i*.671,-1.286),(2.982,1.337,.04),.017)
  box(white,(0,0,i*1.31),(2.974,.56,.012),.005)
  box(white,(i*1.504,0,.972),(.014,.56,.663),.005)
  box(white,(i*1.504,0,-1.083),(.014,.56,.442),.005)
  box(ink,(0,0,i*1.317),(2.975,.008,.002),0)
 box(white,(-.38,-1.344,.36),(1.66,.016,1.225),.008)
 box(ink,(-.94,-1.357,.735),(.38,.004,.326),0)
 text("K",(-.94,-1.364,.734),.32,material=white)
 text('KT   /   0068',(-.128,-1.363,.805),.155)
 text('SEOUL    +    KR',(-.225,-1.363,.64),.079)
 box(ink,(-.38,-1.357,.512),(1.5,.004,.012),0)
 x=-1.12
 while x<.34:
  w=random.choice([.008,.012,.018,.03,.041])
  box(ink,(x,-1.357,.237),(w,.005,.365),0)
  x+=w+random.choice([.011,.02])
 text('0  6  8   2   9    0  0   1   0   4    5   8',(-.38,-1.358,-.073),.09)
 for x in [.78,1.15]:
  box(ink,(x,-1.341,.704),(.064,.006,.335),0)
  for d in [1,-1]:
   a=box(ink,(x+d*.054,-1.341,.853),(.054,.006,.21),0)
   a.rotation_euler.y=-d*.69
 box(ink,(.967,-1.341,.45),(.70,.006,.042),0)
 text('KT', (0,-1.349,-.828),.17)
 text('01', (1.501,-.033,-.078),1.02,(pi/2,0,pi/2))
 for i in range(8):
  a=box(ink,(-1.21+.1*i,-1.345,-.828),(.052,.004,.19),0)
  a.rotation_euler.y=.36
 for i in range(3):
  box(ink,(.97+i*.077,-1.345,-.813),(.038,.004,.27),0)
 text('HANDLE WITH CARE',(0,.719,1.31),.158,(0,0,0))
def ring(m,outer,inner,z,h,n=144,bevel=.024):
 pts=[];faces=[]
 for i in range(n):
  t=i*2*pi/n
  for r,bottom in [(inner,-1),(outer,-1),(outer,1),(inner,1)]:
   pts.append((r*cos(t),r*sin(t),z+bottom*h/2))
  for k in range(4):
   j=(k+1)%4
   faces.append((4*i+k,4*((i+1)%n)+k,4*((i+1)%n)+j,4*i+j))
 mesh=b.data.meshes.new('Bearing')
 mesh.from_pydata(pts,[],faces)
 mesh.flip_normals()
 obj=b.data.objects.new("Casting",mesh)
 s.collection.objects.link(obj)
 return finish(obj,m,bevel)
def surface():
 cam.data.ortho_scale=5.32
 ring(steel,1.96,.91,.23,.46)
 ring(steel,1.71,.92,-.3,.82)
 ring(steel,1.08,.9,.52,.16)
 ring(ink,1.11,1.08,.46,.01,144,0)
 ring(red,1.83,.98,-.31,.49)
 for j in range(4):ring(ink,1.82,1.64,-.64+.21*j,.055)
 ring(steel,1.88,.96,-.74,.21)
 for i in range(100):
  a=i*pi/50
  radius=1.843
  o=box(dark if i%10 else red,(radius*cos(a),radius*sin(a),.46),(.103 if i%5==0 else .063,.018,.006),0)
  o.rotation_euler.z=a
  o=box(red,(1.831*cos(a),1.831*sin(a),-.31),(.056,.032,.38),.011)
  o.rotation_euler.z=a
 for i in range(10):
  a=i*pi/5
  for color,r,h in [(steel,.192,.476),(dark,.165,.49),(ink,.108,.5)]:
   op.mesh.primitive_cylinder_add(vertices=6 if color==ink else 48,radius=r,depth=.045,location=(1.456*cos(a),1.456*sin(a),h))
   finish(b.context.object,color,.014)
 for x,z in [(0,.464),(.027,.464)]:
  a=box(ink if x==0 else white,(.847+x,-1.211,z),(.021,.635,.004),0)
  a.rotation_euler.z=.69
parts=[]
def batch():
 cam.data.ortho_scale=6.03
 porcelain=mat("Shell",(.62,.57,.50),.14,.33)
 for i in range(10):
  for j in range(10):
   x=(i-4.5)*.395;y=(j-4.5)*.395
   o=box(red if (i,j)==(5,4) else porcelain,(x,y,0),(.323,.323,.32),.035)
   parts.append((i,j,o))
if scene=='parcel':parcel()
if scene=='surface':surface()
if scene=='batch':batch()
for j in range(count):
 t=j/count*2*pi
 if scene=='parcel':rig.rotation_euler=(.05+.17*cos(t),-.185+.078*sin(t),-.14+.31*sin(t))
 elif scene=='surface':
  rig.rotation_euler=(.51+.25*sin(t),-.31+.14*cos(t),-.28+.31*sin(t))
  key.location.x=5*sin(t)
  aim(key)
 else:
  rig.rotation_euler=(.33+.14*cos(t),-.12,.21+.11*sin(t))
  for u,v,obj in parts:obj.location.z=.14*sin(t*2+u*.64+v*.67)+((.44+.25*cos(t)) if (u,v)==(5,4) else 0)
 s.render.filepath=os.path.join(outdir,scene+('%03d'%j)+'.png')
 op.render.render(write_still=True)
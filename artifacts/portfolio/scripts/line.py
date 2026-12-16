# Render orthographic elements for a single moving inspection line.
# Usage: blender -b --python scripts/line.py -- line 1
from pathlib import Path
exec(Path('scripts/films.py').read_text().split("if scene=='parcel':parcel()")[0])
s.render.resolution_x=s.render.resolution_y=1600
s.cycles.samples=18
s.cycles.max_bounces=5
s.view_settings.look='AgX - Medium High Contrast'
cam.location=(5,-10,15)
aim(cam)
cam.data.ortho_scale=10.8
outdir=os.path.abspath('node_modules/.qa/line')
def shoot(name):
 s.render.filepath=os.path.join(outdir,name+'.png')
 op.render.render(write_still=True)
 for obj in list(rig.children):b.data.objects.remove(obj,do_unlink=True)
 rig.rotation_euler=(0,0,0)
 rig.location=(0,0,0)
 rig.scale=(1,1,1)
def pin(m,loc,r,d,axis='x',n=32):
 op.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d,location=loc,rotation=(0,pi/2,0) if axis=='x' else (0,0,0))
 finish(b.context.object,m,min(d*.18,.013))
base=mat('aluminium',(.58,.57,.54),.63,.37)
shell=mat('shell',(.81,.803,.732),.28,.32)
rubber=mat('polymer',(.09,.086,.076),.16,.45)
box(dark,(0,0,-.41),(4.34,28,.47),.04)
for i in range(-24,25):
 pin(steel,(0,i*.446,-.21),.21,4.28,'x',64)
for sign in [-1,1]:
 x=sign*2.21
 box(base,(x,0,-.26),(.28,28,.68),.044)
 box(ink,(x,0,-.35),(.29,27,.07))
 box(dark,(x,0,.07),(.235,27,.114),.022)
 box(shell,(x,0,.169),(.29,28,.105),.026)
 box(red,(x+.082*sign,0,.222),(.024,28,.003))
 for i in range(-10,11):
  y=i*1.338
  pin(steel,(x+sign*.15,y,-.075),.086,.058)
  pin(dark,(x+sign*.18,y,-.075),.044,.015,'x',6)
  pin(dark,(x,y,.225),.054,.009,'z',6)
  if i%3==0:
   box(shell,(x+sign*.17,y,-.26),(.19,.31,.6),.037)
   box(dark,(x+sign*.27,y,-.26),(.021,.201,.37),.012)
   for k in [-1,1]:pin(steel,(x+sign*.29,y,-.26+k*.1),.046,.022)
 for i in range(3):
  box(ink,(x,2+i*.15,.225),(.127,.062,.01),0).rotation_euler.z=.32
shoot('line')
parcel()
# Draw the fold on the carton lid so it reads at small sizes.
box(ink,(0,-1.344,1.254),(2.93,.006,.034),.002)
# Make markings large enough for a responsive crop.
for obj in list(rig.children):
 if obj.type!='FONT':continue
 if obj.data.body in ['KT','SEOUL    +    KR','0  6  8   2   9    0  0   1   0   4    5   8']:b.data.objects.remove(obj,do_unlink=True)
 elif obj.data.body in ['KT   /   0068','HANDLE WITH CARE','K']:
  b.data.objects.remove(obj,do_unlink=True)
# Bold shipping bands remain visible at phone size.
for i,w in enumerate([.72,1.02]):
 box(ink,(-.67+w*.5,-1.36,.78-.145*i),(w,.005,.069),0)
for i in range(5):
 box(ink,(-1.18+i*.157,.849,1.312),(.073,.325,.006),0).rotation_euler.z=-.36
rig.location.z=1.32
shoot('delivery')
surface()
# A continuous engraving replaces tiny graduations on the smaller hero render.
for obj in list(rig.children):
 if obj.type=="MESH" and abs(obj.location.z-.46)<.0001 and obj.location.length>1.8:
  b.data.objects.remove(obj,do_unlink=True)
ring(ink,1.85,1.83,.462,.005,144,0)
for obj in list(rig.children):
 if obj.type=='MESH' and obj.location.z>.47 and abs(obj.location.x)+abs(obj.location.y)>.5:
  obj.data.materials[0]=ink
cam.data.ortho_scale=10.8
rig.scale=(.875,)*3
rig.location.z=.75
rig.rotation_euler.z=pi*.23
shoot('rotor')
batch()
cam.data.ortho_scale=10.8
rig.scale=(.86,)*3
rig.location.z=.15
parts[54][-1].location.z=.17
shoot('tiles')
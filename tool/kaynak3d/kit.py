import bpy,math,random,os,sys
from mathutils import Vector
FONT=None
def reset(res=300,samples=56,cam=(0,-9.2,6.0),look=(0,0,.25),lens=62,film=True,world=(.75,.83,1,.75)):
    global FONT
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;FONT=bpy.data.fonts.load('/home/claude/is/nunito.ttf')
    s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.max_bounces=6
    s.render.resolution_x,s.render.resolution_y=(res,res) if isinstance(res,int) else res
    s.render.film_transparent=film;s.view_settings.view_transform='AgX' if 'AgX' in [i.identifier for i in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    o=w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld');w.node_tree.links.new(bg.outputs[0],o.inputs[0])
    bg.inputs[0].default_value=(world[0],world[1],world[2],1);bg.inputs[1].default_value=world[3]
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);s.collection.objects.link(co);co.location=cam;c.lens=lens
    co.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat('-Z','Y').to_euler();s.camera=co
    def area(loc,e,size,col=(1,1,1)):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=size;l.color=col;ob=bpy.data.objects.new('l',l);s.collection.objects.link(ob);ob.location=loc
        ob.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-4.5,-4,7.5),410,3.2,(1,.96,.9));area((6,-2,4),150,4,(.8,.88,1));area((2.5,8,2.2),260,3,(1,.95,1))
    return s
MC={}
def hexc(h):
    h=h.lstrip('#');f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def mat(col,rough=.28,metal=0,coat=.6,sss=.12,emit=0,alpha=1,trans=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];c=hexc(col) if isinstance(col,str) else col
    b.inputs['Base Color'].default_value=c;b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    if sss and not metal:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.3,.2,.15);b.inputs['Subsurface Scale'].default_value=.25
    if emit:b.inputs['Emission Color'].default_value=c;b.inputs['Emission Strength'].default_value=emit
    if trans:b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=1.25
    b.inputs['Alpha'].default_value=alpha
    return m
def fin(o,m,loc=None,rot=None,scale=None,bevel=0,seg=4,smooth=True):
    if loc is not None:o.location=loc
    if rot is not None:o.rotation_euler=[math.radians(a) for a in rot]
    if scale is not None:o.scale=scale
    if isinstance(m,(str,tuple)):m=mat(m)
    o.data.materials.clear();o.data.materials.append(m)
    if bevel:
        bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE'
    if smooth and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
        try:
            o.modifiers.new('wn','WEIGHTED_NORMAL')
        except Exception:pass
    return o
def box(m,loc,size,rot=(0,0,0),bevel=.14):
    bpy.ops.mesh.primitive_cube_add(size=1);return fin(bpy.context.object,m,loc,rot,size,bevel)
def ball(m,loc,r=1,scale=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1);return fin(bpy.context.object,m,loc,rot,tuple(r*k for k in scale))
def cyl(m,loc,r=1,h=1,rot=(0,0,0),n=64,bevel=.08,r2=None):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h)
    else:bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r2,depth=h)
    return fin(bpy.context.object,m,loc,rot,None,bevel)
def tor(m,loc,R=1,r=.2,rot=(0,0,0),scale=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=20);return fin(bpy.context.object,m,loc,rot,scale)
def text(t,m,loc,size=1,rot=(0,0,0),depth=.08,bev=.02):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=FONT;c.size=size;c.extrude=depth;c.bevel_depth=bev;c.bevel_resolution=3;c.align_x='CENTER';c.align_y='CENTER'
    o=bpy.data.objects.new('t',c);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot]
    c.materials.append(m if not isinstance(m,(str,tuple)) else mat(m));return o
def poly(m,pts,h,loc=(0,0,0),rot=(0,0,0),bevel=.08):
    me=bpy.data.meshes.new('p');n=len(pts);v=[(x,y,0) for x,y in pts]+[(x,y,h) for x,y in pts]
    a=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n))
    idx=list(range(n)) if a>0 else list(range(n))[::-1]
    f=[tuple(reversed(idx)),tuple(i+n for i in idx)]+[(idx[k],idx[(k+1)%n],idx[(k+1)%n]+n,idx[k]+n) for k in range(n)]
    me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('p',me);bpy.context.scene.collection.objects.link(o)
    return fin(o,m,loc,rot,None,bevel)
def tube(m,pts,r=.1,res=6,cyc=False):
    c=bpy.data.curves.new('u','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;c.use_fill_caps=True
    s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1)
    s.use_cyclic_u=cyc;o=bpy.data.objects.new('u',c);bpy.context.scene.collection.objects.link(o);c.materials.append(m if not isinstance(m,(str,tuple)) else mat(m));return o
def par(objs,loc=(0,0,0),rot=(0,0,0),scale=1):
    e=bpy.data.objects.new('e',None);bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o.parent is None:o.parent=e
    e.location=loc;e.rotation_euler=[math.radians(a) for a in rot];e.scale=(scale,)*3;return e
def tile(ch,loc,col='#ffffff',ink='#1b2b52',s=1,h=.42,rot=(0,0,0),ts=.98):
    a=[box(col,(0,0,0),(s*.94,s*.94,h),bevel=.13*s)]
    if ch:a.append(text(ch,ink,(0,-.01,h/2),size=s*ts,depth=.03,bev=.012))
    return par(a,loc,rot)
def star(m,loc,R=1,r=.5,h=.35,n=5,rot=(0,0,0),bevel=.08):
    p=[]
    for i in range(n*2):
        a=math.pi/2+i*math.pi/n;q=R if i%2==0 else r;p.append((q*math.cos(a),q*math.sin(a)))
    return poly(m,p,h,loc,rot,bevel)
def heart(m,loc,s=1,h=.4,rot=(0,0,0)):
    p=[]
    for i in range(44):
        t=2*math.pi*i/44;p.append((s*.0625*16*math.sin(t)**3,s*.0625*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))))
    return poly(m,p,h,loc,rot,.12*s)
GOLD=lambda:mat('#ffb81f',.22,.85,.5,0)
STEEL=lambda:mat('#c9d4e6',.22,.9,.4,0)
def ladybug(loc=(0,0,0),s=1,rot=(0,0,0),mood='mutlu'):
    red='#f0322e';bk='#20202c'
    o=[ball(red,(0,.12,.62),.95,(1,1.02,.78))]
    o+=[ball(bk,(0,-.72,.62),.56,(1.05,.85,.92))]
    o+=[tube(bk,[(0,-.45,1.19),(0,-.1,1.35),(0,.3,1.35),(0,.7,1.17),(0,1.02,.8)],.035)]
    for x,y,z,r in[(.45,-.1,1.17,.2),(.5,.55,1.07,.2),(.83,.2,.85,.17),(.28,.88,1.02,.13)]:
        for k in(1,-1):o.append(ball(bk,(k*x,y,z),r,(1,1,.55),(0,k*28,0)))
    for k in(1,-1):
        o+=[tube(bk,[(k*.2,-.85,1.02),(k*.32,-1.0,1.32),(k*.5,-1.08,1.45)],.035),ball(bk,(k*.52,-1.09,1.47),.09)]
        if mood=='uyku':
            o.append(tube('#ffffff',[(k*.27+.14*math.cos(a),-1.2,.76-.1*math.sin(a)) for a in [math.pi*j/12 for j in range(13)]],.032))
        else:
            o+=[ball(mat('#ffffff',.1,0,1,0),(k*.26,-1.1,.76),.24,(.9,.6,1.1)),ball(mat('#101018',.05,0,1,0),(k*.23,-1.24,.77),.13,(.9,.5,1.15)),ball(mat('#ffffff',.1,0,0,0,2),(k*.23-.05,-1.31,.84),.04)]
        o.append(ball('#ff8a9a',(k*.42,-1.06,.48),.09,(1,.5,.7)))
        for y in(-.2,.25,.65):o.append(ball(bk,(k*.9,y,.14),.16,(1.2,.8,.7)))
    if mood=='uzgun':o.append(tube('#ffffff',[(.13*math.cos(a),-1.22,.4+.1*math.sin(a)) for a in [math.pi*k/12 for k in range(13)]],.028))
    else:o.append(tube('#ffffff',[(.16*math.cos(a),-1.22,.52-.12*math.sin(a)) for a in [math.pi*k/12 for k in range(13)]],.028))
    return par(o,loc,rot,s)
def render(path):
    s=bpy.context.scene;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA' if s.render.film_transparent else 'RGB';s.render.filepath=path;bpy.ops.render.render(write_still=True)

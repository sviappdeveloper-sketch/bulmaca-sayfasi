import sys;sys.path.insert(0,'/home/claude/is')
from kit import *
import io,contextlib
OUT='/home/claude/is/mz/';os.makedirs(OUT,exist_ok=True);rnd=random.Random(5)
def scene(top,bot,sun=(1,.93,.8),e=3.2,st=.9):
    s=reset((480,860),40,(0,-15,5.2),(0,4,2.6),27,False,(1,1,1,1))
    for o in list(bpy.data.objects):
        if o.type=='LIGHT':bpy.data.objects.remove(o)
    nt=s.world.node_tree;bg=[n for n in nt.nodes if n.type=='BACKGROUND'][0];bg.inputs[1].default_value=st
    tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs['Z'],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0])
    cr.color_ramp.elements[0].position=.0;cr.color_ramp.elements[0].color=hexc(bot);cr.color_ramp.elements[1].position=.55;cr.color_ramp.elements[1].color=hexc(top)
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=.12;l.color=sun;o=bpy.data.objects.new('s',l);s.collection.objects.link(o);o.rotation_euler=(math.radians(48),math.radians(-28),math.radians(-20));return s
M=lambda c,r=.7:mat(c,r,0,.05,.05)
def hill(c,x,y,r,h):ball(M(c),(x,y,-.3),1,(r,r*.8,h))
def tree(x,y,z=0,s=1,c='#2f9e4f'):
    m=M(c);cyl(M('#7a4a28'),(x,y,z+.3*s),.13*s,.6*s,bevel=0)
    for i in range(3):cyl(m,(x,y,z+(.9+.55*i)*s),(.75-.17*i)*s,.95*s,bevel=.05,r2=.03)
def bush(x,y,z=0,s=1,c='#57c05b'):
    m=M(c)
    for i in range(4):ball(m,(x+rnd.uniform(-.5,.5)*s,y+rnd.uniform(-.3,.3)*s,z+rnd.uniform(.2,.5)*s),rnd.uniform(.4,.6)*s)
def rtree(x,y,z=0,s=1,c='#ff9cc4'):
    cyl(M('#7a4a28'),(x,y,z+.7*s),.16*s,1.5*s,bevel=0,r2=.1*s);bush(x,y,z+1.4*s,1.5*s,c)
def cloud(x,y,z,s=1,c='#ffffff'):
    m=mat(c,.9,0,0,.3)
    for i in range(5):ball(m,(x+(i-2)*.62*s,y,z+(.25 if i in(1,3) else .42 if i==2 else 0)*s),(.5+.22*(2-abs(i-2))*.6)*s,(1,.8,.85))
def water(c='#1fa3e0',y=6):box(mat(c,.07,0,1,0),(0,y,-.55),(70,60,.5),bevel=0)
def plain(c):box(M(c),(0,8,-.4),(80,60,.4),bevel=0)
def balloon(x,y,z,s,a,b):
    ball(M(a,.35),(x,y,z),1.0*s,(1,1,1.12));
    for k in range(6):
        t=k*math.pi/3;ball(M(b,.35),(x+.36*s*math.cos(t),y+.36*s*math.sin(t),z),.72*s,(1,1,1.45))
    cyl(M(a,.4),(x,y,z-1.12*s),.18*s,.5*s,bevel=0,r2=.5*s);box(M('#8a5a30'),(x,y,z-1.75*s),(.4*s,.4*s,.34*s),bevel=.05)
def mount(x,y,r,h,c,snow='#ffffff'):
    cyl(M(c),(x,y,h/2-.4),r,h,n=7,bevel=.15,r2=.12);k=.36;cyl(M(snow),(x,y,h-.4-h*k/2+.04),r*k+.16,h*k,n=7,bevel=.08,r2=.1)
def m1():
    scene('#3aa0f5','#d4f1ff');water('#18a9d8');ball(M('#ffe2a0'),(2.5,-4,-.75),1,(7,4.5,1.0));ball(M('#ffe2a0'),(-5,9,-.6),1,(4,2.5,1));hill('#4cb866',-5.4,10,2.6,2.2);hill('#3aa35a',7,16,6,3)
    for x,y,s in[(2.9,-2.2,1.25),(1.7,-1.2,1.0)]:
        tube(M('#9a6535'),[(x,y,0),(x+.1,y,1*s),(x+.35,y,2*s),(x+.75,y,2.9*s)],.13*s)
        for k in range(7):
            a=k*2*math.pi/7;tube(M('#2fa84f'),[(x+.75,y,2.9*s),(x+.75+.7*math.cos(a)*s,y+.7*math.sin(a)*s,3.2*s),(x+.75+1.3*math.cos(a)*s,y+1.3*math.sin(a)*s,2.6*s)],.12*s)
    poly(M('#ffffff',.4),[(0,0),(1.5,0),(0,2.4)],.06,(-2.4,6,.1),(90,0,0),.0);poly(M('#ff5a4d',.4),[(-.1,0),(-1,0),(-.1,2)],.06,(-2.4,6,.1),(90,0,0),.0);ball(M('#8a4a28',.4),(-2.3,6,-.15),1,(1.3,.5,.4));cloud(-3,18,8.6,1.6);cloud(4,20,11,1.9)
def m2():
    scene('#6f8df0','#ffd9b0',(1,.85,.65));plain('#e8b983')
    for i in range(16):
        x=rnd.uniform(-7,7);y=rnd.uniform(0,16);h=rnd.uniform(1.6,3.8);r=rnd.uniform(.6,1.1);cyl(M(rnd.choice(['#f0cfa0','#e9bd8c','#f5dab2'])),(x,y,h/2-.3),r,h,bevel=.2,r2=.28);cyl(M('#a8674a'),(x,y,h-.15),.55,.5,bevel=.05,r2=.06)
    for a in[(-2.4,7,7.6,1.15,'#ff5a4d','#ffc93c'),(2.6,9,9.6,1.0,'#2f8cff','#ffffff'),(.4,15,7.0,.9,'#8f4df5','#ff9cc4'),(-3.6,17,11.6,.95,'#22b55f','#ffe27a')]:balloon(*a)
def m3():
    scene('#58b7f0','#e6ffd9');plain('#58b84f');hill('#3f9f49',-5,16,8,4.5);hill('#4db255',6,18,8,5)
    for i in range(30):
        y=rnd.uniform(1,17);x=rnd.choice([-1,1])*rnd.uniform(1.6,3+y*.45);tree(x,y,-.2,rnd.uniform(.9,1.6),rnd.choice(['#2f9e4f','#23833f','#47b35c']))
    for i in range(7):
        x,y=rnd.uniform(-3,3),rnd.uniform(-4,0);cyl(M('#fff3dd'),(x,y,0),.13,.5,bevel=0);ball(M('#f0413a',.3),(x,y,.25),.36,(1,1,.7))
    cloud(2.4,20,11.5,1.6)
def m4():
    scene('#4a86e8','#dff0ff');plain('#f4faff');mount(-4.5,20,6,9.5,'#7389ad');mount(4.6,22,7,11.5,'#647a9f');mount(0,26,6,8.5,'#8499ba')
    for i in range(18):
        y=rnd.uniform(1,14);x=rnd.choice([-1,1])*rnd.uniform(1.4,2.6+y*.4);s=rnd.uniform(.9,1.4);tree(x,y,-.2,s,'#3b8f78');cyl(M('#ffffff'),(x,y,2.1*s),.33*s,.5*s,bevel=.04,r2=.03)
    for r,z in((.75,.35),(.52,1.35),(.36,2.05)):ball(M('#ffffff'),(1.6,-2.4,z),r)
    cyl(M('#ff8427'),(1.6,-2.9,2.05),.07,.4,(90,0,0),bevel=0,r2=.01);tor(M('#e8383f'),(1.6,-2.4,1.78),.32,.1)
def m5():
    scene('#ff9ec0','#ffe9c2',(1,.8,.65));plain('#7fae5a')
    for r in range(-7,8):
        for k in range(34):
            y=-6+k*.72;ball(MV[(r+k)%3],(r*1.15,y,.12),.36,(1,1,.95))
    hill('#8f7bd0',-5,24,9,4.5);hill('#a98ddd',6,26,9,5.5);tree(3.2,16,-.2,2.2,'#4a9a58');ball(mat('#fff2c0',.5,0,0,0,2.2),(-1.5,45,13.5),2.4)
def m6():
    scene('#0b1450','#5b3f9e',(.65,.72,1),1.5,.75);plain('#c98a55');hill('#b97945',-6,14,9,3.2);hill('#d49a63',6,18,10,4);hill('#a86a3c',0,26,12,4.6);ball(mat('#fff6d0',.6,0,0,0,2.4),(2.6,40,17),1.9)
    for i in range(46):ball(mat('#ffffff',.5,0,0,0,5),(rnd.uniform(-20,20),44,rnd.uniform(10,30)),rnd.uniform(.05,.13))
    for x,y,s in[(-2.6,1,1.2),(2.8,-1,.95),(-3.4,8,1.1)]:
        m=M('#3fa565');cyl(m,(x,y,.9*s),.3*s,2.4*s,bevel=.25*s);tube(m,[(x,y,.8*s),(x+.8*s,y,.8*s),(x+.8*s,y,1.6*s)],.2*s);ball(m,(x+.8*s,y,1.6*s),.2*s);tube(m,[(x,y,1.2*s),(x-.7*s,y,1.2*s),(x-.7*s,y,1.8*s)],.18*s);ball(m,(x-.7*s,y,1.8*s),.18*s)
def m7():
    scene('#3f9bf0','#e3f7ff');water('#2c9fd0',8);ball(M('#62bf57'),(0,-5,-.9),1,(9,4,1.1));mount(-4,28,7,9,'#6d87b4');mount(5,30,8,11,'#5f79a8');hill('#3f9f49',-7,18,6,2.6);hill('#4db255',7,17,6,2.4)
    for x in(-6,-4.8,5,6.2,7.4,-7.4):tree(x*.85,15,.6,1.3)
    box(M('#a8703f'),(1.3,-1.2,.0),(.9,4,.14),bevel=.03);
    for y in(-2.4,-1,.4):
        for k in(-.45,.45):cyl(M('#7a4a28'),(1.3+k,y,-.1),.09,.7,bevel=0)
    ball(M('#e8383f',.3),(-1.6,2.2,-.12),1,(1.2,.5,.36));bush(-2.8,-3.6,0,.9);cloud(-2,30,14,2)
def m8():
    scene('#62c2ff','#fff0f6');plain('#7ed067');hill('#5fbd58',-6,17,8,4);hill('#76cc62',6,20,9,5)
    for x,y,s,c in[(-3,3,1.4,'#ff9cc4'),(3.2,5,1.5,'#ffb8d6'),(-2.6,11,1.3,'#ffa8cc'),(2.2,13,1.2,'#ffc6de'),(4.6,-.5,1.2,'#ff8fbd')]:rtree(x,y,-.2,s,c)
    for i in range(60):
        x,y=rnd.uniform(-4,4),rnd.uniform(-5,6);cyl(M('#3f9f49'),(x,y,0),.03,.4,bevel=0);ball(M(rnd.choice(['#ff5a6a','#ffd23f','#ffffff','#9b6bff']),.4),(x,y,.22),.14,(1,1,.75))
    cloud(-2.6,24,11.5,1.7);cloud(3.4,26,13.5,1.5)
for i,f in enumerate([m1,m2,m3,m4,m5,m6,m7,m8]):
    if len(sys.argv)>1 and str(i+1) not in sys.argv[1:]:continue
    if f is m5:
        _s=scene
        def scene(*a,**k):
            global MV
            r=_s(*a,**k);MV=[M(c) for c in('#8a55e0','#a06cf0','#7747cf')];return r
    f()
    with contextlib.redirect_stdout(io.StringIO()):render(OUT+f'm{i+1}.png')
    if f is m5:scene=_s

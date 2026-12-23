import sys;sys.path.insert(0,'/home/claude/is')
from kit import *
import kit,contextlib,io
OUT='/home/claude/is/ik2/';os.makedirs(OUT,exist_ok=True)
W='#ffffff';NAVY='#1b2b52';Y='#ffc21f';B='#3f82ff';G='#34c46a';R='#f2483f';P='#8f4df5';O='#ff8427';T='#18b8a6';PK='#f457a0'
def board(chars,cols=None,s=1,z=0,gap=1.0):
    n=len(chars);
    for r,row in enumerate(chars):
        for c,ch in enumerate(row):
            if ch=='_':continue
            col,ink=(W,NAVY)
            k=(cols or {}).get((r,c))
            if k:col,ink=k
            tile('' if ch=='.' else ch,((c-(len(row)-1)/2)*s*gap,((n-1)/2-r)*s*gap,z),col,ink,s)
def F(name):
    def d(f):REG[name]=f;return f
    return d
REG={}
@F('cengel')
def _():
    box(mat('#24407c'),(0,0,-.35),(3.7,3.7,.4),bevel=.25);board(['.AL','T.A','İ.Ş'],{(0,0):(Y,NAVY),(1,1):('#cfe2ff',R),(2,1):('#cfe2ff',R)},1.12)
    poly(R,[(-.32,.1),(.02,.1),(.02,.28),(.36,0),(.02,-.28),(.02,-.1),(-.32,-.1)],.12,(-1.12,1.12,.2),bevel=.02);poly(R,[(-.32,.1),(.02,.1),(.02,.28),(.36,0),(.02,-.28),(.02,-.1),(-.32,-.1)],.12,(0,0,.2),(0,0,-90),bevel=.02)
def pencil(loc,rot,s=1):
    o=[cyl(Y,(0,0,0),.26,2.2,n=6,bevel=.04),cyl('#ffe3b8',(0,0,-1.36),.05,.52,n=24,bevel=0,r2=.26),cyl('#22283a',(0,0,-1.6),.0,.16,n=24,bevel=0,r2=.085),cyl(STEEL(),(0,0,1.2),.28,.26),cyl('#ff6d86',(0,0,1.5),.26,.4,bevel=.1)]
    return par(o,loc,rot,s)
@F('kare')
def _():
    box(mat('#24407c'),(0,0,-.35),(3.7,3.7,.4),bevel=.25);board(['EV.','._K','.AY'],{(0,2):(NAVY,W),(2,0):(NAVY,W),(1,0):('#cfe2ff',NAVY)},1.12);tile('L',(0,0,.0),W,NAVY,1.12)
    pencil((1.35,.0,1.25),(0,58,40),.95)
@F('petek')
def _():
    k=0
    for q,r in[(0,0),(1,0),(0,1),(-1,1),(-1,0),(0,-1),(1,-1)]:
        x=1.28*(q+r/2);y=1.11*r;c='#fff6d8' if k in(0,) else ['#ffc21f','#ffab12','#ffd34f'][k%3]
        cyl(c,(x,y,0),.72,.5+.14*(k%3==1),(0,0,30),n=6,bevel=.09);text('?PETEKÇ'[k],NAVY,(x,y,.26+.07*(k%3==1)),.72);k+=1
@F('mozaik')
def _():
    p=['.##.##.','#######','#######','.#####.','..###..','...#...']
    for r,row in enumerate(p):
        for c,ch in enumerate(row):
            on=ch=='#';box(T if on and (r+c)%3 else ('#35dcc8' if on else '#dff4f1'),((c-3)*.56,(2.5-r)*.56,.12 if on else -.05),(.53,.53,.6 if on else .3),bevel=.08)
def magnifier(loc,rot,s=1,rim=None):
    o=[tor(rim or '#2f6bff',(0,0,0),1.0,.17),cyl(mat('#d6ecff',.03,0,1,0,0,.35),(0,0,0),.95,.08),cyl('#ffb020',(0,-1.75,0),.2,1.2,(90,0,0),bevel=.1),cyl(STEEL(),(0,-1.18,0),.16,.3,(90,0,0))]
    return par(o,loc,rot,s)
@F('avi')
def _():
    board(['KAR','LUŞ','EVİ'],{(0,0):(G,W),(1,1):(G,W),(2,2):(G,W)},1.12);magnifier((.75,-.1,1.2),(22,-8,38),.95)
@F('sudoku')
def _():
    cs=[P,PK,Y,T,B]
    for i,(ch,x,y) in enumerate([('K',0,1.15),('İ',-1.15,0),('T',0,0),('A',1.15,0),('P',0,-1.15)]):tile(ch,(x,y,.1*i),cs[i],W,1.12,.6)
@F('sudoku9')
def _():
    box('#3d3ab8',(0,0,-.35),(3.75,3.75,.4),bevel=.25);board(['5.9','.1.','7.3'],{(1,1):(Y,NAVY),(0,0):(W,'#4f46e5'),(2,2):(W,'#4f46e5'),(0,1):('#dfe3ff',W),(1,0):('#dfe3ff',W)},1.14)
@F('sifre')
def _():
    tor(STEEL(),(0,.1,1.55),.78,.2,(90,0,0),(1,1.15,1));box(PK,(0,0,.45),(2.6,1.2,2.0),bevel=.35);ball(NAVY,(0,-.62,.65),.24,(1,.4,1));box(NAVY,(0,-.62,.3),(.18,.14,.6),bevel=.05)
    tile('7',(-1.45,-1.15,-.2),W,PK,.95,.95);tile('A',(1.45,-1.2,-.2),Y,NAVY,.95,.95)
@F('kar')
def _():
    for ch,l,r,c in[('H',(-1.15,.3,0),(0,0,18),'#38bdf8'),('A',(.25,.75,0),(0,0,-14),W),('R',(1.3,-.35,0),(0,0,25),Y),('F',(-.1,-.75,.2),(0,0,-22),PK)]:tile(ch,l,c,NAVY if c in(W,Y) else W,1.2,1.2,r)
@F('bes')
def _():
    for i,(ch,c) in enumerate([('B','#7cc62a'),('E','#ffc21f'),('Ş','#7cc62a')]):tile(ch,((i-1)*1.3,.55,0),c,W,1.24,.7)
    for i,c in enumerate(['#8b97ad','#7cc62a','#ffc21f']):tile(['T','A','Ş'][i],((i-1)*1.3,-.8,-.1),c,W,1.24,.5)
@F('sayi')
def _():
    for ch,l,c in[('4',(-.72,.7,0),W),('7',(.72,.7,0),W),('+',(-.72,-.74,.1),G),('−',(.72,-.74,.1),R)]:tile(ch,l,c,R if c==W else W,1.36,.7,ts=.95)
@F('islem')
def _():
    for ch,l,c in[('+',(-.72,.7,0),B),('×',(.72,.7,.1),O),('÷',(-.72,-.74,.1),G),('=',(.72,-.74,0),R)]:tile(ch,l,c,W,1.36,.75,ts=1.0)
@F('ko')
def _():
    cyl('#e0471f',(0,0,-.1),1.55,.55,bevel=.2);cyl(Y,(0,0,.3),1.2,.55,bevel=.22);text('?',W,(0,.05,.62),1.9,depth=.16,bev=.05)
@F('ko2')
def person2():
    person((-.85,.35,0),'#ff8427','#ffd2a8',1);person((.95,-.35,0),'#3f82ff','#ffd2a8',1)
def person(loc,shirt,skin='#ffd2a8',s=1,hair='#4a2f22'):
    o=[ball(shirt,(0,0,.1),1,(.95,.62,.85)),ball(skin,(0,-.05,1.45),.72),ball(hair,(0,.1,1.68),.74,(1,1,.78)),ball(mat('#15151f',.05,0,1,0),(-.24,-.72,1.42),.09),ball(mat('#15151f',.05,0,1,0),(.24,-.72,1.42),.09),tube('#a8452f',[(-.16,-.74,1.17),(-.06,-.78,1.12),(.06,-.78,1.12),(.16,-.74,1.17)],.03)]
    return par(o,loc,(0,0,0),s)
@F('user')
def _():person((0,0,-.2),P,'#ffd2a8',1.35)
@F('en')
def _():
    for ch,l,r,c in[('A',(-.75,-.35,0),(0,0,10),R),('B',(.8,-.3,0),(0,0,-10),B),('C',(0,.1,1.3),(0,0,4),Y)]:tile(ch,l,c,W,1.35,1.3,r,.95)
    for ch,l,r in[('A',(-.75-.0,-1.05,0),(90,0,10)),('B',(.72,-1.0,0),(90,0,-10)),('C',(-.03,-.58,1.3),(90,0,4))]:text(ch,W,l,1.2,r)
@F('encw')
def _():
    box('#1e3a9a',(0,0,-.35),(3.7,3.7,.4),bevel=.25);board(['C.D','APO','T.G'],{(0,1):(NAVY,W),(2,1):(NAVY,W),(1,1):(Y,NAVY)},1.12)
@F('enws')
def _():
    board(['SUN','XCQ','CAT'],{(2,0):('#17b39a',W),(2,1):('#17b39a',W),(2,2):('#17b39a',W)},1.12);magnifier((.8,.2,1.2),(22,-8,38),.9,'#17b39a')
@F('enan')
def _():
    for ch,l,r,c in[('D',(-1.15,.3,0),(0,0,18),'#0fb5cf'),('G',(.25,.75,0),(0,0,-14),W),('O',(1.2,-.4,0),(0,0,25),Y)]:tile(ch,l,c,NAVY if c in(W,Y) else W,1.35,1.2,r)
@F('enbes')
def _():
    for i,(ch,c) in enumerate([('W','#8b97ad'),('O','#7cc62a'),('R','#ffc21f')]):tile(ch,((i-1)*1.3,.55,0),c,W,1.24,.7)
    for i,(ch,c) in enumerate([('D','#7cc62a'),('S','#7cc62a'),('!','#7cc62a')]):tile(ch,((i-1)*1.3,-.8,-.1),c,W,1.24,.5)
def jig(m,loc,rot,s=1,tabs=(1,1,-1,-1)):
    p=[];n=10
    base=[(-1,-1),(1,-1),(1,1),(-1,1)]
    for k in range(4):
        a=Vector(base[k]);b=Vector(base[(k+1)%4]);d=(b-a);nrm=Vector((d.y,-d.x)).normalized();t=tabs[k]
        p.append(tuple(a))
        if t:
            for i in range(n+1):
                ang=math.radians(-50-0+ (280)*i/n);cx=a+d*.5+nrm*.34*t
                u=-math.cos(ang+math.pi/2)*.36;v=-math.sin(ang+math.pi/2)*.36
                ang2=math.radians(230-280*i/n);u=math.cos(ang2)*.34;v=math.sin(ang2)*.34
                q=cx+d.normalized()*u+nrm*v*t;p.append((q.x,q.y))
    return par([poly(m,p,.5,(0,0,0),bevel=.1)],loc,rot,s)
@F('enes')
def _():jig(PK,(-.85,0,0),(0,0,0),.8,(0,1,0,0));jig('#3f82ff',(1.05,-.05,.0),(0,0,0),.8,(0,0,0,-1));text('CAT',W,(-.95,0,.42),.62);text('KEDİ',W,(1.2,0,.42),.5)
@F('free')
def _():jig(B,(-.78,.78,0),(0,0,0),.76,(1,1,0,0));jig(Y,(.8,.78,.12),(0,0,0),.76,(-1,0,0,-1));jig(G,(-.78,-.8,0),(0,0,0),.76,(0,-1,-1,0));jig(R,(1.0,-1.0,.35),(0,0,-12),.76,(0,0,1,1))
@F('duel')
def _():
    poly(Y,[(.35,1.9),(-1.15,-.25),(-.1,-.25),(-.45,-1.9),(1.2,.45),(.15,.45),(.75,1.9)],.7,(0,.35,.2),(28,0,0),.14)
def trophy(loc=(0,0,0),s=1):
    g=GOLD();o=[cyl('#5b2fc9',(0,0,-1.25),.95,.5,bevel=.12),cyl(g,(0,0,-.85),.62,.3,bevel=.1),cyl(g,(0,0,-.45),.2,.7),ball(g,(0,0,-.05),.42,(1,1,.6)),cyl(g,(0,0,.75),.55,1.5,bevel=.12,r2=1.08),tor(g,(0,0,1.48),1.04,.12)]
    for k in(1,-1):o.append(tube(g,[(k*.95,0,1.2),(k*1.45,0,1.2),(k*1.6,0,.85),(k*1.4,0,.45),(k*.75,0,.15)],.12))
    o.append(star(mat('#fff3c0',.2,.3),(0,-.86,.78),.42,.2,.14,rot=(80,0,0),bevel=.03));return par(o,loc,(0,0,0),s)
@F('league')
def _():trophy((0,0,.1),1.12)
@F('cal')
def _():
    box(W,(0,.1,.1),(3,.6,2.7),bevel=.25);box(R,(0,.06,1.15),(3.04,.68,.85),bevel=.25)
    for x in(-.8,.8):tor(STEEL(),(x,.1,1.65),.24,.08,(0,90,0))
    text('10',NAVY,(0,-.22,-.15),1.55,(90,0,0),.06)
@F('pg')
def _():poly(G,[(-1.2,-1.5),(1.6,0),(-1.2,1.5)],.7,(0,0,0),(20,0,0),.25)
@F('pir')
def _():
    for r,n in enumerate([1,2,3]):
        for i in range(n):tile('PİRAMİT'[r*(r+1)//2+i],((i-(n-1)/2)*1.2,(1-r)*1.2,.35*(2-r)),[Y,'#ffb347',W][r] if i else Y,NAVY if r==2 and i else W if False else NAVY,1.16,.6)
@F('cark')
def _():wheel('MEANRİ',(0,0,0),1)
def wheel(chs,loc,s,c1='#2a56d8'):
    o=[cyl(c1,(0,0,-.1),1.95,.4,bevel=.15),cyl('#163a9c',(0,0,.08),1.1,.12)]
    for i,ch in enumerate(chs):
        a=math.pi/2-i*2*math.pi/len(chs);x,y=1.35*math.cos(a),1.35*math.sin(a);on=i in(0,1,2)
        o+=[cyl(Y if on else W,(x,y,.28),.5,.36,bevel=.12),text(ch,NAVY,(x,y,.47),.68)]
    q=[(1.35*math.cos(math.pi/2-i*2*math.pi/len(chs)),1.35*math.sin(math.pi/2-i*2*math.pi/len(chs)),.2) for i in(0,1,2)];o.append(tube('#ffd65c',q,.12));return par(o,loc,(0,0,0),s)
@F('carkli')
def _():
    wheel('ATEH',(.35,-.75,.0),.78,'#e8473f')
    for ch,x,y in[('H',-1.6,1.55),('A',-.65,1.55),('T',.3,1.55),('E',-1.6,.6),('',-1.6,-.35)]:tile(ch,(x,y,.1),R if ch else W,W,.95,.45)
@F('cem')
def _():
    for i in range(8):
        a=math.pi/2-i*math.pi/4;c=[P,G,W,G,W,P,Y,W][i];x,y=1.45*math.cos(a),1.45*math.sin(a);cyl(c,(x,y,0),.52,.45,bevel=.15);text('ABCDEFGH'[i],NAVY if c in(W,Y) else W,(x,y,.24),.62)
    heart(PK,(0,0,.0),.72,.45)
@F('adam')
def _():
    for i,ch in enumerate('A_A'):tile('' if ch=='_' else ch,((i-1)*1.3,-.75,0),W if ch!='_' else '#c8d3e6',NAVY,1.22,.6)
    heart(R,(-.95,.9,0),.62,.4);heart(R,(.25,.95,0),.62,.4);heart('#aab4c6',(1.4,.9,0),.62,.4)
@F('amiral')
def _():
    cyl(mat('#2ea7f0',.08,0,1,.1),(0,0,-.75),2.05,.35,bevel=.1)
    poly('#c8d2e2',[(-1.75,.42),(-1.9,0),(-1.5,-.5),(1.1,-.5),(1.95,0),(1.1,.5),(-1.4,.5)],.7,(0,0,-.55),bevel=.1);box('#eef3fb',(-.25,0,.4),(1.3,.7,.55),bevel=.1);box('#eef3fb',(-.35,0,.85),(.7,.55,.45),bevel=.08);cyl(R,(-.35,0,1.35),.2,.6);cyl('#64748b',(.8,0,.35),.3,.3);cyl('#64748b',(1.3,-.05,.45),.08,.9,(0,90,0));
    for x in(-.6,-.25,.1):ball(NAVY,(x,-.36,.45),.09,(1,.4,1))
@F('gsayi')
def _():
    box('#4b5a78',(0,.2,.5),(3,1.6,2.9),bevel=.3);box('#6c7fa5',(0,-.62,.5),(2.4,.2,2.3),bevel=.12);cyl(GOLD(),(0,-.85,.5),.62,.3,(90,0,0),bevel=.08);text('?',NAVY,(0,-1.03,.5),1,(90,0,0),.04)
    for x in(-.9,.9):cyl('#39455e',(x,.1,-1.0),.25,.3)
@F('cdu')
def _():
    box(mat('#24407c'),(0,.3,-.35),(3.7,2.7,.4),bevel=.25)
    for r,row in enumerate(['GB.','G.B']):
        for c,k in enumerate(row):tile('AL.T.E'[r*3+c] if k!='.' else '',((c-1)*1.14,.85-r*1.14,0),{'G':G,'B':B,'.':W}[k],W,1.1)
    for i,ch in enumerate('KM'):tile(ch,((i-.5)*1.25,-1.6,.1),Y,NAVY,1.1,.55,(0,0,8-16*i))
def phone(loc,rot,c,s=1):
    o=[box('#1b2336',(0,0,0),(1.5,.26,2.7),bevel=.2),box(mat(c,.12,0,1,0,.25),(0,-.1,.02),(1.3,.12,2.36),bevel=.1),ball(W,(0,-.17,-.02),.3,(1,.3,1))];return par(o,loc,rot,s)
@F('online')
def _():
    phone((-1.05,.2,.4),(0,-8,14),G);phone((1.05,-.1,.4),(0,8,-14),B);poly(Y,[(-.5,.14),(.1,.14),(.1,.36),(.55,0),(.1,-.36),(.1,-.14),(-.5,-.14)],.22,(0,-.8,1.75),(90,0,0),.05);poly(O,[(.5,.14),(-.1,.14),(-.1,.36),(-.55,0),(-.1,-.36),(-.1,-.14),(.5,-.14)],.22,(0,-.9,-.85),(90,0,0),.05)
def tri(cells,m,loc=(0,0,0),s=1,h=.5):
    H=math.sqrt(3)/2
    for r,c in cells:
        up=(r+c)%2==0;x=c*.5;y=-r*H
        p=[(x,y),(x+1,y),(x+.5,y+H)] if up else [(x,y+H),(x+.5,y),(x+1,y+H)]
        cx=sum(q[0] for q in p)/3;cy=sum(q[1] for q in p)/3
        me=bpy.data.meshes.new('t');v=[((q[0]-cx)*.97+cx,(q[1]-cy)*.97+cy,0) for q in p];v+=[(a,b,h) for a,b,_ in v];v.append((cx,cy,h+.2))
        me.from_pydata(v,[],[(2,1,0),(0,1,4,3),(1,2,5,4),(2,0,3,5),(3,4,6),(4,5,6),(5,3,6)]);me.update();o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o)
        fin(o,m,(loc[0],loc[1],loc[2]),None,None,.05,3);o.scale=(s,s,s)
@F('parca')
def _():
    s=1.35;L=(-2.35,.1,0)
    tri([(0,0),(0,1),(0,2),(-1,1)],mat(B),L,s);tri([(-1,2),(-1,3),(0,3)],mat(Y),L,s);tri([(1,1),(1,2),(1,3)],mat(G),L,s);tri([(0,4),(1,4)],mat('#d9dfec'),L,s,.18);tri([(0,4),(1,4)],mat(R),(L[0]+.75,L[1]-.35,1.0),s)
@F('zincir')
def _():
    for a,b in[((-1.1,1.0),(.25,1.0)),((.25,1.0),(1.15,-.1))]:tube('#9a5cff',[(a[0],a[1],.1),(b[0],b[1],.1)],.2)
    for t,x,y,c,sz in[('8',-1.1,1.0,P,1.15),('8',.25,1.0,P,1.15),('8',1.25,-.25,P,1.15),('32',-.45,-1.0,O,1.55)]:tile(t,(x,y,0),c,W,sz,.75,ts=.85 if len(t)==1 else .8)
def arrow3(pts,c,r=.2):
    m=mat(c);tube(m,[(x,y,.2) for x,y in pts],r);(x0,y0),(x1,y1)=pts[-2:];a=math.degrees(math.atan2(y1-y0,x1-x0));
    for x,y in pts:ball(m,(x,y,.2),r)
    poly(m,[(-.05,.5),(.72,0),(-.05,-.5)],.4,(x1,y1,0),(0,0,a),.1)
@F('ok')
def _():arrow3([(-1.5,-1.5),(-1.5,.2),(-.5,.2),(-.5,1.2)],R);arrow3([(-.6,-1.3),(.45,-1.3),(.45,1.0),(1.15,1.0)],B);arrow3([(1.4,.1),(1.4,-1.1)],Y)
@F('bahce')
def _():
    for (x,y),c in zip([(-1.05,1.05),(1.05,1.05),(-1.05,-1.05),(1.05,-1.05)],['#7bd389','#ffd257','#6fb8ff','#f7a4c8']):box(c,(x,y,-.35),(2,2,.45),bevel=.2)
    ladybug((0,-.2,-.1),1.28,(0,0,12))
@F('trafik')
def _():pass
# --- büyük resimler ---
BIG={}
def big_kupa():trophy((0,0,.15),1.25);star(Y,(-1.75,-.2,1.2),.4,.19,.2,rot=(70,0,12));star(PK,(1.8,-.2,1.5),.32,.15,.2,rot=(70,0,-14));star('#4fd1ff',(1.7,-.6,-.7),.3,.14,.2,rot=(70,0,20))
def big_kahraman():
    box(mat('#1c3fae'),(0,0,-.4),(5.1,5.1,.45),bevel=.3);g=['B.LM_','U__A.','L_.S_','M.A.A','_CA__']
    rows=['SAYFA','_B__Y','_U_L_','BLOK_','_M__E'];
    for r,row in enumerate(rows):
        for c,ch in enumerate(row):
            if ch=='_':box('#2f5ae0',((c-2)*.98,(2-r)*.98,-.12),(.9,.9,.25),bevel=.1)
            else:tile(ch,((c-2)*.98,(2-r)*.98,.05),Y if r==0 else W,NAVY,.97,.6)
    pencil((1.75,-.55,1.5),(0,60,38),1.3);ladybug((-1.0,-2.0,.0),.72,(0,0,14))
def big_jeton():
    g=GOLD();cyl(g,(0,0,.2),1.5,.4,(68,0,18),bevel=.12);o=par([tor(mat('#ffd76a',.2,.8,.5,0),(0,0,.2),1.12,.09),star(mat('#fff0b0',.2,.7,.5,0),(0,0,.14),.75,.36,.16,bevel=.03)],(0,0,.2),(68,0,18))
DIK={'league','user','ko2','cal','gsayi','online','sifre','en','amiral','duel','bahce'}
if __name__=='__main__':
    want=sys.argv[1:]
    for n,f in REG.items():
        if n=='trafik' or (want and n not in want):continue
        if not want and os.path.exists(OUT+n+'.png'):continue
        reset(360,56,(0,-9.2,5.2) if n in DIK else (0,-6.4,8.8));f()
        with contextlib.redirect_stdout(io.StringIO()):render(OUT+n+'.png')
    for n,f,res,cam in[('b_kupa',big_kupa,420,(0,-9.6,4.2)),('b_kahraman',big_kahraman,620,(0,-8.2,11.4)),('b_jeton',big_jeton,160,(0,-9.2,4))]+[('b_'+m,None,220,(0,-7.2,5.6)) for m in('mutlu','uyku','uzgun')]:
        if want and n not in want:continue
        if not want and os.path.exists(OUT+n+'.png'):continue
        reset(res,72,cam,(0,0,.45))
        if f:f()
        else:ladybug((0,.05,-.2),1.42,(0,0,0),n[2:])
        with contextlib.redirect_stdout(io.StringIO()):render(OUT+n+'.png')

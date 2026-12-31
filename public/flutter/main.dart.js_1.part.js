((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,D={
aQq(){return new D.QM(null)},
QM:function QM(d){this.a=d},
VJ:function VJ(d){var _=this
_.e=_.d=null
_.f=!0
_.x=_.w=_.r=!1
_.y=d
_.c=_.a=null},
bak:function bak(d,e){this.a=d
this.b=e},
bal:function bal(d){this.a=d},
bai:function bai(d,e){this.a=d
this.b=e},
baj:function baj(d){this.a=d},
bam:function bam(d){this.a=d},
ban:function ban(d){this.a=d},
bas:function bas(d){this.a=d},
bar:function bar(d){this.a=d},
bat:function bat(d,e,f,g){var _=this
_.a=d
_.b=e
_.c=f
_.d=g},
baq:function baq(d,e){this.a=d
this.b=e},
bao:function bao(d,e){this.a=d
this.b=e},
bap:function bap(d,e){this.a=d
this.b=e},
ad4:function ad4(d,e){this.c=d
this.a=e}},C
J=c[1]
A=c[0]
B=c[2]
D=a.updateHolder(c[3],D)
C=c[4]
D.QM.prototype={
aj(){return new D.VJ(new A.c7(null,y.A))}}
D.VJ.prototype={
gV1(){var x=this.d
x=x==null?null:x.h(0,"skins")
y.g.a(x)
if(x==null)x=[]
return J.ec(x,y.P)},
aA(){this.aO()
this.jP()},
U9(d,e){var x
this.a.toString
x=$.cy().hJ("POST",d,e)
return x},
jP(){var x=0,w=A.y(y.H),v,u=2,t=[],s=this,r,q,p,o
var $async$jP=A.z(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:u=4
s.a.toString
q=$.cy().iY("GET","/api/shop")
x=7
return A.k(q,$async$jP)
case 7:r=e
if(s.c==null){x=1
break}s.I(new D.bak(s,r))
u=2
x=6
break
case 4:u=3
o=t.pop()
if(s.c!=null)s.I(new D.bal(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.w(v,w)
case 2:return A.v(t.at(-1),w)}})
return A.x($async$jP,w)},
yc(d,e){return this.aP7(d,e)},
aP3(){return this.yc(null,null)},
aP5(d){return this.yc(null,d)},
aP4(d){return this.yc(d,null)},
aP7(d,e){var x=0,w=A.y(y.H),v=this,u,t,s
var $async$yc=A.z(function(f,g){if(f===1)return A.v(g,w)
for(;;)switch(x){case 0:t=$.cI()
s=t.a
if(s!=null)u=d!=null||e!=null
else u=!1
if(u){u=A.iM(s,y.N,y.z)
if(d!=null)u.l(0,"skin",d)
if(e!=null)u.l(0,"trazki",A.lR(s,"trazki")+e)
t.sv(u)}v.a.toString
x=2
return A.k(A.n5(),$async$yc)
case 2:return A.w(null,w)}})
return A.x($async$yc,w)},
xG(d){return this.aCp(d)},
aCp(d){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o
var $async$xG=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:p=s.c.au(y.q).f
s.I(new D.bai(s,d))
v=3
x=6
return A.k(s.U9("/api/shop/skin",A.ac(["skinId",d.h(0,"id")],y.N,y.z)),$async$xG)
case 6:x=7
return A.k(s.aP4(A.aa(d.h(0,"id"))),$async$xG)
case 7:x=8
return A.k(s.jP(),$async$xG)
case 8:p.ce(A.dy(null,null,null,null,null,B.w,null,A.G("Str\xf3j "+A.l(d.h(0,"name"))+" za\u0142o\u017cony.",null,null,null,null,null,null,null),null,B.a0,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
o=u.pop()
r=A.a1(o)
p.ce(A.dy(null,null,null,null,null,B.w,null,A.G(A.l(r),null,null,null,null,null,null,null),null,B.a0,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.I(new D.baj(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xG,w)},
yA(){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o,n,m,l,k
var $async$yA=A.z(function(d,e){if(d===1){u.push(e)
x=v}for(;;)switch(x){case 0:l=s.c.au(y.q).f
s.I(new D.bam(s))
v=3
x=6
return A.k(s.U9("/api/shop/ad",A.q(y.N,y.z)),$async$yA)
case 6:r=e
o=A.b1(J.r(r,"reward"))
n=o==null?null:B.d.a9(o)
q=n==null?5:n
x=7
return A.k(s.aP5(q),$async$yA)
case 7:x=8
return A.k(s.jP(),$async$yA)
case 8:l.ce(A.dy(null,null,null,null,null,B.w,null,A.G("Nagroda "+A.l(q)+" TRAZK\xd3W. Dzi\u015b "+A.l(J.r(r,"used"))+"/"+A.l(J.r(r,"limit"))+".",null,null,null,null,null,null,null),null,B.a0,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
k=u.pop()
p=A.a1(k)
l.ce(A.dy(null,null,null,null,null,B.w,null,A.G(A.l(p),null,null,null,null,null,null,null),null,B.a0,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.I(new D.ban(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$yA,w)},
xq(d){return this.ay7(d)},
ay7(d){var x=0,w=A.y(y.H),v=1,u=[],t=this,s,r,q,p
var $async$xq=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:q=t.c.au(y.q).f
v=3
x=6
return A.k(t.U9("/api/shop/pack",A.q(y.N,y.z)),$async$xq)
case 6:x=7
return A.k(t.aP3(),$async$xq)
case 7:x=8
return A.k(t.jP(),$async$xq)
case 8:q.ce(B.NT)
v=1
x=5
break
case 3:v=2
p=u.pop()
s=A.a1(p)
q.ce(A.dy(null,null,null,null,null,B.w,null,A.G(A.l(s),null,null,null,null,null,null,null),null,B.a0,null,null,null,null,null,null,null,null,null,null))
x=5
break
case 2:x=1
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xq,w)},
aQJ(){var x=$.am.az$.x.h(0,this.y)
if(x==null)return
A.bmP(x,0.02,B.MA,B.e8,B.r0)},
O(d){var x,w,v,u=this,t=null,s=$.cI().a,r=s==null,q=A.aa(r?t:s.h(0,"character")),p=J.e(r?t:s.h(0,"premium"),!0),o=J.e(r?t:s.h(0,"moderator"),!0),n=u.d
r=n==null?t:n.h(0,"ad")
y.h.a(r)
n=A.km(C.aBi)
x=y.p
w=A.a([C.aAV,B.aL,new A.Qr(u.gaQI(),t)],x)
if(o)B.c.L(w,A.a([B.ar,C.aAy],x))
w.push(B.dB)
w.push(new D.ad4(A.aPo("Idle",1,!1,q,!1,t,new A.ck(q,y.b),!0,t,u.e),t))
w.push(B.V)
w.push(C.azD)
w.push(B.dB)
if(u.f)w.push(B.Ik)
else if(u.r||u.gV1().gt(0)===0)w.push(A.aC(A.a([C.aA9,B.V,A.eT(B.dD,new D.bas(u),t)],x),B.n,t,B.h,B.j))
else{v=A.a([],x)
if(J.e(r==null?t:r.h(0,"enabled"),!0)){r.toString
B.c.L(v,A.a([new A.On(r,u.x,u.gaV9(),t),B.dB],x))}v.push(A.blf(B.NQ,new D.bat(u,q,p,o),J.bd(u.gV1().a),B.nC,!0))
v.push(B.aL)
v.push(B.OT)
v.push(B.NO)
r=u.d
r=r==null?t:r.h(0,"packs")
y.g.a(r)
if(r==null)r=[]
v.push(new A.Qs(J.ec(r,y.P),p,o,u.gay5(),u.y))
B.c.L(w,v)}return A.hq(n,A.hj(w,B.zu,t,!1),t)}}
D.ad4.prototype={
O(d){var x=null,w=A.a3(24),v=y.p
return A.bR(x,x,x,new A.aZ(x,372,A.tT(A.q7(A.a3(24),A.eA(B.bi,A.a([C.a1M,A.fR(14,new A.fO(!0,A.aC(A.a([A.al(x,x,B.k,x,x,new A.ae(x,x,A.bY(B.r,1.6),C.R4,C.ae_,C.a32,B.u),x,34,x,x,x,x,x,x),A.al(x,x,B.k,x,x,C.Rw,x,10,x,C.Y6,x,x,x,x)],v),B.n,C.aEE,B.h,B.j),x),x,x,34,34,x,x),this.c],v),B.w,B.vQ,x)),new A.ae(x,x,x,w,x,B.M8,B.u),B.dq),C.aEI),!1,x,x,x,!1,x,x,x,x,x,x,x,x,"Podium TRAZKA z zielon\u0105 po\u015bwiat\u0105",x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x)}}
var z=a.updateTypes(["ap<~>()","ap<~>(a5<p,@>)","~()"])
D.bak.prototype={
$0(){var x,w=this.a
w.d=this.b
if(w.e==null){x=$.cI().a
w.e=A.aa(x==null?null:J.r(x,"skin"))}w.r=w.f=!1},
$S:0}
D.bal.prototype={
$0(){var x=this.a
x.f=!1
x.r=!0},
$S:0}
D.bai.prototype={
$0(){var x=this.a
x.w=!0
x.e=A.aa(this.b.h(0,"id"))},
$S:0}
D.baj.prototype={
$0(){return this.a.w=!1},
$S:0}
D.bam.prototype={
$0(){return this.a.x=!0},
$S:0}
D.ban.prototype={
$0(){return this.a.x=!1},
$S:0}
D.bas.prototype={
$0(){var x=this.a
x.I(new D.bar(x))
x.jP()},
$S:0}
D.bar.prototype={
$0(){return this.a.f=!0},
$S:0}
D.bat.prototype={
$2(d,e){var x=this,w=x.a,v=w.gV1(),u=v.$ti.y[1].a(J.r(v.a,e))
v=J.e(u.h(0,"id"),w.e)
return A.bwZ(w.w,x.b,x.d,new D.bap(w,u),new D.baq(w,u),x.c,v,u)},
$S:345}
D.baq.prototype={
$0(){var x=this.a
return x.I(new D.bao(x,this.b))},
$S:0}
D.bao.prototype={
$0(){return this.a.e=A.aa(this.b.h(0,"id"))},
$S:0}
D.bap.prototype={
$0(){return this.a.xG(this.b)},
$S:0};(function installTearOffs(){var x=a._instance_0u,w=a._instance_1u
var v
x(v=D.VJ.prototype,"gaV9","yA",0)
w(v,"gay5","xq",1)
x(v,"gaQI","aQJ",2)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(D.QM,A.a6)
x(D.VJ,A.a8)
w(A.Jv,[D.bak,D.bal,D.bai,D.baj,D.bam,D.ban,D.bas,D.bar,D.baq,D.bao,D.bap])
x(D.bat,A.Jw)
x(D.ad4,A.as)})()
A.bz5(b.typeUniverse,JSON.parse('{"QM":{"a6":[],"h":[]},"VJ":{"a8":["QM"]},"ad4":{"as":[],"h":[]}}'))
var y=(function rtii(){var x=A.W
return{O:x("m<E>"),p:x("m<h>"),A:x("c7<a8<a6>>"),P:x("a5<p,@>"),N:x("p"),W:x("ck<p>"),b:x("ck<p?>"),q:x("Hy"),z:x("@"),g:x("F<@>?"),h:x("a5<p,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
C.nQ=new A.aU(220,34)
C.R4=new A.cm(C.nQ,C.nQ,C.nQ,C.nQ)
C.M9=new A.aU(180,12)
C.R1=new A.cm(B.U,B.U,C.M9,C.M9)
C.TU=new A.E(1,0.10980392156862745,0.1803921568627451,0.054901960784313725,B.i)
C.UF=new A.E(1,0.047058823529411764,0.0784313725490196,0.023529411764705882,B.i)
C.a8S=x([C.TU,C.UF],y.O)
C.a38=new A.ex(B.dl,B.bU,B.aC,C.a8S,null,null)
C.Rw=new A.ae(null,null,null,C.R1,null,C.a38,B.u)
C.Y6=new A.a7(26,0,26,0)
C.PZ=new A.f9(0,0.55)
C.UG=new A.E(0.25098039215686274,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.i)
C.a8Q=x([C.UG,B.q9],y.O)
C.agl=x([0,0.75],A.W("m<C>"))
C.amz=new A.jW(C.PZ,0.85,B.aC,null,0,C.a8Q,C.agl,null)
C.Rs=new A.ae(null,null,null,null,null,C.amz,B.u)
C.W8=new A.xb(C.Rs,B.dq,null,null)
C.a1M=new A.fO(!0,C.W8,null)
C.UO=new A.E(1,0.17254901960784313,0.25882352941176473,0.0784313725490196,B.i)
C.a41=x([C.UO,B.y1],y.O)
C.a32=new A.ex(B.dl,B.bU,B.aC,C.a41,null,null)
C.UH=new A.E(0.3333333333333333,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.i)
C.RC=new A.eC(2,B.da,C.UH,B.p,26)
C.ae_=x([C.RC],A.W("m<eC>"))
C.azD=new A.a2("Przeci\u0105gnij palcem, \u017ceby zobaczy\u0107 str\xf3j z ka\u017cdej strony. Dotknij kart\u0119 stroju, \u017ceby go przymierzy\u0107.",null,B.oN,B.aB,null,null,null,null,null)
C.aA9=new A.a2("Nie uda\u0142o si\u0119 pobra\u0107 stroj\xf3w. Sprawd\u017a po\u0142\u0105czenie.",null,B.X,B.aB,null,null,null,null,null)
C.aAy=new A.a2("Moderator: skiny za darmo \xb7 sklep TRAZK\xd3W widzisz i kupujesz tak jak wszyscy.",null,B.oN,null,null,null,null,null,null)
C.aAV=new A.a2("Skiny jako ca\u0142e stroje. Przymierz na podium, kupiony zak\u0142adasz od razu.",null,B.w5,null,null,null,null,null,null)
C.aBi=new A.a2("Ubierz TRAZKA",null,null,null,null,null,null,null,null)
C.aEE=new A.ck("trazen-podium-platform",y.W)
C.aEI=new A.ck("trazen-podium",y.W)})()};
(a=>{a["o0jBMjwJIBJidY0aABzjP9qWMvM="]=a.current})($__dart_deferred_initializers__);
((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,D={
aQS(){return new D.QX(null)},
QX:function QX(d){this.a=d},
VU:function VU(d){var _=this
_.e=_.d=null
_.f=!0
_.x=_.w=_.r=!1
_.y=d
_.c=_.a=null},
baR:function baR(d,e){this.a=d
this.b=e},
baS:function baS(d){this.a=d},
baP:function baP(d,e){this.a=d
this.b=e},
baQ:function baQ(d){this.a=d},
baT:function baT(d){this.a=d},
baU:function baU(d){this.a=d},
baZ:function baZ(d){this.a=d},
baY:function baY(d){this.a=d},
bb_:function bb_(d,e,f,g){var _=this
_.a=d
_.b=e
_.c=f
_.d=g},
baX:function baX(d,e){this.a=d
this.b=e},
baV:function baV(d,e){this.a=d
this.b=e},
baW:function baW(d,e){this.a=d
this.b=e},
adu:function adu(d,e){this.c=d
this.a=e}},C
J=c[1]
A=c[0]
B=c[2]
D=a.updateHolder(c[3],D)
C=c[4]
D.QX.prototype={
ak(){return new D.VU(new A.c9(null,y.A))}}
D.VU.prototype={
gV2(){var x=this.d
x=x==null?null:x.h(0,"skins")
y.g.a(x)
if(x==null)x=[]
return J.ec(x,y.P)},
aA(){this.aO()
this.jR()},
Ua(d,e){var x
this.a.toString
x=$.cy().hM("POST",d,e)
return x},
jR(){var x=0,w=A.y(y.H),v,u=2,t=[],s=this,r,q,p,o
var $async$jR=A.z(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:u=4
s.a.toString
q=$.cy().iZ("GET","/api/shop")
x=7
return A.k(q,$async$jR)
case 7:r=e
if(s.c==null){x=1
break}s.I(new D.baR(s,r))
u=2
x=6
break
case 4:u=3
o=t.pop()
if(s.c!=null)s.I(new D.baS(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.w(v,w)
case 2:return A.v(t.at(-1),w)}})
return A.x($async$jR,w)},
yb(d,e){return this.aP4(d,e)},
aP0(){return this.yb(null,null)},
aP2(d){return this.yb(null,d)},
aP1(d){return this.yb(d,null)},
aP4(d,e){var x=0,w=A.y(y.H),v=this,u,t,s
var $async$yb=A.z(function(f,g){if(f===1)return A.v(g,w)
for(;;)switch(x){case 0:t=$.cJ()
s=t.a
if(s!=null)u=d!=null||e!=null
else u=!1
if(u){u=A.iN(s,y.N,y.z)
if(d!=null)u.l(0,"skin",d)
if(e!=null)u.l(0,"trazki",A.lU(s,"trazki")+e)
t.sv(u)}v.a.toString
x=2
return A.k(A.n8(),$async$yb)
case 2:return A.w(null,w)}})
return A.x($async$yb,w)},
xH(d){return this.aCo(d)},
aCo(d){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o
var $async$xH=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:p=s.c.av(y.q).f
s.I(new D.baP(s,d))
v=3
x=6
return A.k(s.Ua("/api/shop/skin",A.ac(["skinId",d.h(0,"id")],y.N,y.z)),$async$xH)
case 6:x=7
return A.k(s.aP1(A.a9(d.h(0,"id"))),$async$xH)
case 7:x=8
return A.k(s.jR(),$async$xH)
case 8:p.ce(A.dy(null,null,null,null,null,B.w,null,A.G("Str\xf3j "+A.l(d.h(0,"name"))+" za\u0142o\u017cony.",null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
o=u.pop()
r=A.a1(o)
p.ce(A.dy(null,null,null,null,null,B.w,null,A.G(A.l(r),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.I(new D.baQ(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xH,w)},
yz(){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o,n,m,l,k
var $async$yz=A.z(function(d,e){if(d===1){u.push(e)
x=v}for(;;)switch(x){case 0:l=s.c.av(y.q).f
s.I(new D.baT(s))
v=3
x=6
return A.k(s.Ua("/api/shop/ad",A.q(y.N,y.z)),$async$yz)
case 6:r=e
o=A.b1(J.r(r,"reward"))
n=o==null?null:B.d.a9(o)
q=n==null?5:n
x=7
return A.k(s.aP2(q),$async$yz)
case 7:x=8
return A.k(s.jR(),$async$yz)
case 8:l.ce(A.dy(null,null,null,null,null,B.w,null,A.G("Nagroda "+A.l(q)+" TRAZK\xd3W. Dzi\u015b "+A.l(J.r(r,"used"))+"/"+A.l(J.r(r,"limit"))+".",null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
k=u.pop()
p=A.a1(k)
l.ce(A.dy(null,null,null,null,null,B.w,null,A.G(A.l(p),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.I(new D.baU(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$yz,w)},
xs(d){return this.ay8(d)},
ay8(d){var x=0,w=A.y(y.H),v=1,u=[],t=this,s,r,q,p
var $async$xs=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:q=t.c.av(y.q).f
v=3
x=6
return A.k(t.Ua("/api/shop/pack",A.q(y.N,y.z)),$async$xs)
case 6:x=7
return A.k(t.aP0(),$async$xs)
case 7:x=8
return A.k(t.jR(),$async$xs)
case 8:q.ce(B.NK)
v=1
x=5
break
case 3:v=2
p=u.pop()
s=A.a1(p)
q.ce(A.dy(null,null,null,null,null,B.w,null,A.G(A.l(s),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
x=5
break
case 2:x=1
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xs,w)},
aQG(){var x=$.an.az$.x.h(0,this.y)
if(x==null)return
A.bnj(x,0.02,B.Mr,B.e8,B.qW)},
O(d){var x,w,v,u=this,t=null,s=$.cJ().a,r=s==null,q=A.a9(r?t:s.h(0,"character")),p=J.e(r?t:s.h(0,"premium"),!0),o=J.e(r?t:s.h(0,"moderator"),!0),n=u.d
r=n==null?t:n.h(0,"ad")
y.h.a(r)
n=A.ko(C.aBp)
x=y.p
w=A.a([C.aB2,B.aL,new A.QC(u.gaQF(),t)],x)
if(o)B.c.L(w,A.a([B.an,C.aAG],x))
w.push(B.dA)
w.push(new D.adu(A.aPQ("Idle",1,!1,q,!1,t,new A.ch(q,y.b),!0,t,u.e),t))
w.push(B.Z)
w.push(C.azL)
w.push(B.dA)
if(u.f)w.push(B.Ib)
else if(u.r||u.gV2().gt(0)===0)w.push(A.aE(A.a([C.aAh,B.Z,A.f6(B.dC,new D.baZ(u),t)],x),B.n,t,B.h,B.j))
else{v=A.a([],x)
if(J.e(r==null?t:r.h(0,"enabled"),!0)){r.toString
B.c.L(v,A.a([new A.Oy(r,u.x,u.gaV6(),t),B.dA],x))}v.push(A.blK(B.NH,new D.bb_(u,q,p,o),J.be(u.gV2().a),B.nz,!0))
v.push(B.aL)
v.push(B.OH)
v.push(B.NF)
r=u.d
r=r==null?t:r.h(0,"packs")
y.g.a(r)
if(r==null)r=[]
v.push(new A.QD(J.ec(r,y.P),p,o,u.gay6(),u.y))
B.c.L(w,v)}return A.ht(n,A.hm(w,B.zp,t,!1),t)}}
D.adu.prototype={
O(d){var x=null,w=A.a2(24),v=y.p
return A.bM(x,x,x,new A.aN(x,372,A.tY(A.oC(A.a2(24),A.eB(B.bj,A.a([C.a1D,A.fU(14,new A.fR(!0,A.aE(A.a([A.am(x,x,B.k,x,x,new A.ae(x,x,A.bY(B.r,1.6),C.QX,C.adM,C.a2U,B.t),x,34,x,x,x,x,x,x),A.am(x,x,B.k,x,x,C.Rp,x,10,x,C.Y9,x,x,x,x)],v),B.n,C.aEM,B.h,B.j),x),x,x,34,34,x,x),this.c],v),B.w,B.vK,x)),new A.ae(x,x,x,w,x,B.M_,B.t),B.dq),C.aEQ),!1,x,x,x,!1,x,x,x,x,x,x,x,x,"Podium TRAZKA z zielon\u0105 po\u015bwiat\u0105",x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x)}}
var z=a.updateTypes(["aq<~>()","aq<~>(a5<p,@>)","~()"])
D.baR.prototype={
$0(){var x,w=this.a
w.d=this.b
if(w.e==null){x=$.cJ().a
w.e=A.a9(x==null?null:J.r(x,"skin"))}w.r=w.f=!1},
$S:0}
D.baS.prototype={
$0(){var x=this.a
x.f=!1
x.r=!0},
$S:0}
D.baP.prototype={
$0(){var x=this.a
x.w=!0
x.e=A.a9(this.b.h(0,"id"))},
$S:0}
D.baQ.prototype={
$0(){return this.a.w=!1},
$S:0}
D.baT.prototype={
$0(){return this.a.x=!0},
$S:0}
D.baU.prototype={
$0(){return this.a.x=!1},
$S:0}
D.baZ.prototype={
$0(){var x=this.a
x.I(new D.baY(x))
x.jR()},
$S:0}
D.baY.prototype={
$0(){return this.a.f=!0},
$S:0}
D.bb_.prototype={
$2(d,e){var x=this,w=x.a,v=w.gV2(),u=v.$ti.y[1].a(J.r(v.a,e))
v=J.e(u.h(0,"id"),w.e)
return A.bxs(w.w,x.b,x.d,new D.baW(w,u),new D.baX(w,u),x.c,v,u)},
$S:345}
D.baX.prototype={
$0(){var x=this.a
return x.I(new D.baV(x,this.b))},
$S:0}
D.baV.prototype={
$0(){return this.a.e=A.a9(this.b.h(0,"id"))},
$S:0}
D.baW.prototype={
$0(){return this.a.xH(this.b)},
$S:0};(function installTearOffs(){var x=a._instance_0u,w=a._instance_1u
var v
x(v=D.VU.prototype,"gaV6","yz",0)
w(v,"gay6","xs",1)
x(v,"gaQF","aQG",2)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(D.QX,A.a8)
x(D.VU,A.aa)
w(A.JD,[D.baR,D.baS,D.baP,D.baQ,D.baT,D.baU,D.baZ,D.baY,D.baX,D.baV,D.baW])
x(D.bb_,A.JE)
x(D.adu,A.aj)})()
A.bzz(b.typeUniverse,JSON.parse('{"QX":{"a8":[],"h":[]},"VU":{"aa":["QX"]},"adu":{"aj":[],"h":[]}}'))
var y=(function rtii(){var x=A.W
return{O:x("m<E>"),p:x("m<h>"),A:x("c9<aa<a8>>"),P:x("a5<p,@>"),N:x("p"),W:x("ch<p>"),b:x("ch<p?>"),q:x("HG"),z:x("@"),g:x("F<@>?"),h:x("a5<p,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
C.nN=new A.aU(220,34)
C.QX=new A.cn(C.nN,C.nN,C.nN,C.nN)
C.M0=new A.aU(180,12)
C.QU=new A.cn(B.Y,B.Y,C.M0,C.M0)
C.TV=new A.E(1,0.10980392156862745,0.1803921568627451,0.054901960784313725,B.i)
C.UF=new A.E(1,0.047058823529411764,0.0784313725490196,0.023529411764705882,B.i)
C.a8K=x([C.TV,C.UF],y.O)
C.a3_=new A.ey(B.dl,B.bU,B.aD,C.a8K,null,null)
C.Rp=new A.ae(null,null,null,C.QU,null,C.a3_,B.t)
C.Y9=new A.a6(26,0,26,0)
C.PP=new A.fc(0,0.55)
C.UG=new A.E(0.25098039215686274,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.i)
C.a8I=x([C.UG,B.q4],y.O)
C.agc=x([0,0.75],A.W("m<C>"))
C.amA=new A.jZ(C.PP,0.85,B.aD,null,0,C.a8I,C.agc,null)
C.Rl=new A.ae(null,null,null,null,null,C.amA,B.t)
C.Wb=new A.xj(C.Rl,B.dq,null,null)
C.a1D=new A.fR(!0,C.Wb,null)
C.UP=new A.E(1,0.17254901960784313,0.25882352941176473,0.0784313725490196,B.i)
C.a3T=x([C.UP,B.xX],y.O)
C.a2U=new A.ey(B.dl,B.bU,B.aD,C.a3T,null,null)
C.UH=new A.E(0.3333333333333333,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.i)
C.Rv=new A.eD(2,B.d9,C.UH,B.p,26)
C.adM=x([C.Rv],A.W("m<eD>"))
C.azL=new A.a3("Przeci\u0105gnij palcem, \u017ceby zobaczy\u0107 str\xf3j z ka\u017cdej strony. Dotknij kart\u0119 stroju, \u017ceby go przymierzy\u0107.",null,B.oJ,B.aC,null,null,null,null,null)
C.aAh=new A.a3("Nie uda\u0142o si\u0119 pobra\u0107 stroj\xf3w. Sprawd\u017a po\u0142\u0105czenie.",null,B.a_,B.aC,null,null,null,null,null)
C.aAG=new A.a3("Moderator: skiny za darmo \xb7 sklep TRAZK\xd3W widzisz i kupujesz tak jak wszyscy.",null,B.oJ,null,null,null,null,null,null)
C.aB2=new A.a3("Skiny jako ca\u0142e stroje. Przymierz na podium, kupiony zak\u0142adasz od razu.",null,B.w0,null,null,null,null,null,null)
C.aBp=new A.a3("Ubierz TRAZKA",null,null,null,null,null,null,null,null)
C.aEM=new A.ch("trazen-podium-platform",y.W)
C.aEQ=new A.ch("trazen-podium",y.W)})()};
(a=>{a["pgerUOhVUsGs143YN44f2uJBkvs="]=a.current})($__dart_deferred_initializers__);
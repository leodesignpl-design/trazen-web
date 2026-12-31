((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,D={
aRv(){return new D.R8(null)},
R8:function R8(d){this.a=d},
W7:function W7(d){var _=this
_.e=_.d=null
_.f=!0
_.x=_.w=_.r=!1
_.y=d
_.c=_.a=null},
bbu:function bbu(d,e){this.a=d
this.b=e},
bbv:function bbv(d){this.a=d},
bbs:function bbs(d,e){this.a=d
this.b=e},
bbt:function bbt(d){this.a=d},
bbw:function bbw(d){this.a=d},
bbx:function bbx(d){this.a=d},
bbC:function bbC(d){this.a=d},
bbB:function bbB(d){this.a=d},
bbD:function bbD(d,e,f,g){var _=this
_.a=d
_.b=e
_.c=f
_.d=g},
bbA:function bbA(d,e){this.a=d
this.b=e},
bby:function bby(d,e){this.a=d
this.b=e},
bbz:function bbz(d,e){this.a=d
this.b=e},
ae1:function ae1(d,e){this.c=d
this.a=e}},C
J=c[1]
A=c[0]
B=c[2]
D=a.updateHolder(c[3],D)
C=c[4]
D.R8.prototype={
am(){return new D.W7(new A.c9(null,y.A))}}
D.W7.prototype={
gVe(){var x=this.d
x=x==null?null:x.h(0,"skins")
y.g.a(x)
if(x==null)x=[]
return J.ed(x,y.P)},
aB(){this.aU()
this.jU()},
Um(d,e){var x
this.a.toString
x=$.cu().hQ("POST",d,e)
return x},
jU(){var x=0,w=A.y(y.H),v,u=2,t=[],s=this,r,q,p,o
var $async$jU=A.z(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:u=4
s.a.toString
q=$.cu().j2("GET","/api/shop")
x=7
return A.k(q,$async$jU)
case 7:r=e
if(s.c==null){x=1
break}s.I(new D.bbu(s,r))
u=2
x=6
break
case 4:u=3
o=t.pop()
if(s.c!=null)s.I(new D.bbv(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.w(v,w)
case 2:return A.v(t.at(-1),w)}})
return A.x($async$jU,w)},
yf(d,e){return this.aPC(d,e)},
aPy(){return this.yf(null,null)},
aPA(d){return this.yf(null,d)},
aPz(d){return this.yf(d,null)},
aPC(d,e){var x=0,w=A.y(y.H),v=this,u,t,s
var $async$yf=A.z(function(f,g){if(f===1)return A.v(g,w)
for(;;)switch(x){case 0:t=$.cB()
s=t.a
if(s!=null)u=d!=null||e!=null
else u=!1
if(u){u=A.iQ(s,y.N,y.z)
if(d!=null)u.l(0,"skin",d)
if(e!=null)u.l(0,"trazki",A.lY(s,"trazki")+e)
t.su(u)}v.a.toString
x=2
return A.k(A.nd(),$async$yf)
case 2:return A.w(null,w)}})
return A.x($async$yf,w)},
xM(d){return this.aCQ(d)},
aCQ(d){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o
var $async$xM=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:p=s.c.aw(y.q).f
s.I(new D.bbs(s,d))
v=3
x=6
return A.k(s.Um("/api/shop/skin",A.ab(["skinId",d.h(0,"id")],y.N,y.z)),$async$xM)
case 6:x=7
return A.k(s.aPz(A.a9(d.h(0,"id"))),$async$xM)
case 7:x=8
return A.k(s.jU(),$async$xM)
case 8:p.ck(A.dA(null,null,null,null,null,B.x,null,A.F("Str\xf3j "+A.m(d.h(0,"name"))+" za\u0142o\u017cony.",null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
o=u.pop()
r=A.a1(o)
p.ck(A.dA(null,null,null,null,null,B.x,null,A.F(A.m(r),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.I(new D.bbt(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xM,w)},
yE(){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o,n,m,l,k
var $async$yE=A.z(function(d,e){if(d===1){u.push(e)
x=v}for(;;)switch(x){case 0:l=s.c.aw(y.q).f
s.I(new D.bbw(s))
v=3
x=6
return A.k(s.Um("/api/shop/ad",A.q(y.N,y.z)),$async$yE)
case 6:r=e
o=A.aT(J.r(r,"reward"))
n=o==null?null:B.d.a5(o)
q=n==null?5:n
x=7
return A.k(s.aPA(q),$async$yE)
case 7:x=8
return A.k(s.jU(),$async$yE)
case 8:l.ck(A.dA(null,null,null,null,null,B.x,null,A.F("Nagroda "+A.m(q)+" TRAZK\xd3W. Dzi\u015b "+A.m(J.r(r,"used"))+"/"+A.m(J.r(r,"limit"))+".",null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
k=u.pop()
p=A.a1(k)
l.ck(A.dA(null,null,null,null,null,B.x,null,A.F(A.m(p),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.I(new D.bbx(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$yE,w)},
xw(d){return this.ayz(d)},
ayz(d){var x=0,w=A.y(y.H),v=1,u=[],t=this,s,r,q,p
var $async$xw=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:q=t.c.aw(y.q).f
v=3
x=6
return A.k(t.Um("/api/shop/pack",A.q(y.N,y.z)),$async$xw)
case 6:x=7
return A.k(t.aPy(),$async$xw)
case 7:x=8
return A.k(t.jU(),$async$xw)
case 8:q.ck(B.NP)
v=1
x=5
break
case 3:v=2
p=u.pop()
s=A.a1(p)
q.ck(A.dA(null,null,null,null,null,B.x,null,A.F(A.m(s),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
x=5
break
case 2:x=1
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xw,w)},
aRc(){var x=$.ap.az$.x.h(0,this.y)
if(x==null)return
A.bo6(x,0.02,B.Mw,B.ea,B.r2)},
N(d){var x,w,v,u=this,t=null,s=$.cB().a,r=s==null,q=A.a9(r?t:s.h(0,"character")),p=J.d(r?t:s.h(0,"premium"),!0),o=J.d(r?t:s.h(0,"moderator"),!0),n=u.d
r=n==null?t:n.h(0,"ad")
y.h.a(r)
n=A.ku(C.aBv)
x=y.p
w=A.a([C.aB8,B.aN,new A.QO(u.gaRb(),t)],x)
if(o)B.c.K(w,A.a([B.ah,C.aAM],x))
w.push(B.d1)
w.push(new D.ae1(A.byX("Idle",1,!1,q,!1,t,new A.ck(q,y.b),!0,u.e,!1),t))
w.push(B.V)
w.push(C.azP)
w.push(B.d1)
if(u.f)w.push(B.Id)
else if(u.r||u.gVe().gt(0)===0)w.push(A.ax(A.a([C.aAm,B.V,A.f5(B.dE,new D.bbC(u),t)],x),B.n,t,B.h,B.i))
else{v=A.a([],x)
if(J.d(r==null?t:r.h(0,"enabled"),!0)){r.toString
B.c.K(v,A.a([new A.OK(r,u.x,u.gaVH(),t),B.d1],x))}v.push(A.bmx(B.NM,new D.bbD(u,q,p,o),J.bd(u.gVe().a),B.nF,!0))
v.push(B.aN)
v.push(B.ON)
v.push(B.NK)
r=u.d
r=r==null?t:r.h(0,"packs")
y.g.a(r)
if(r==null)r=[]
v.push(new A.QP(J.ed(r,y.P),p,o,u.gayx(),u.y))
B.c.K(w,v)}return A.hx(n,A.hp(w,B.zw,t,!1),t)}}
D.ae1.prototype={
N(d){var x=null,w=A.a2(24),v=y.p
return A.bM(x,x,x,new A.b0(x,372,A.u3(A.m3(A.a2(24),A.eE(B.bj,A.a([C.a1n,A.fW(14,new A.fS(!0,A.ax(A.a([A.am(x,x,B.k,x,x,new A.ae(x,x,A.bY(B.r,1.6),C.R0,C.adC,C.a2G,B.t),x,34,x,x,x,x,x,x),A.am(x,x,B.k,x,x,C.Rt,x,10,x,C.Yg,x,x,x,x)],v),B.n,C.aEO,B.h,B.i),x),x,x,34,34,x,x),this.c],v),B.x,B.vU,x)),new A.ae(x,x,x,w,x,B.M1,B.t),B.dt),C.aET),!1,x,x,x,!1,x,x,x,x,x,x,x,x,"Podium TRAZKA z zielon\u0105 po\u015bwiat\u0105",x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x)}}
var z=a.updateTypes(["as<~>()","as<~>(a5<p,@>)","~()"])
D.bbu.prototype={
$0(){var x,w=this.a
w.d=this.b
if(w.e==null){x=$.cB().a
w.e=A.a9(x==null?null:J.r(x,"skin"))}w.r=w.f=!1},
$S:0}
D.bbv.prototype={
$0(){var x=this.a
x.f=!1
x.r=!0},
$S:0}
D.bbs.prototype={
$0(){var x=this.a
x.w=!0
x.e=A.a9(this.b.h(0,"id"))},
$S:0}
D.bbt.prototype={
$0(){return this.a.w=!1},
$S:0}
D.bbw.prototype={
$0(){return this.a.x=!0},
$S:0}
D.bbx.prototype={
$0(){return this.a.x=!1},
$S:0}
D.bbC.prototype={
$0(){var x=this.a
x.I(new D.bbB(x))
x.jU()},
$S:0}
D.bbB.prototype={
$0(){return this.a.f=!0},
$S:0}
D.bbD.prototype={
$2(d,e){var x=this,w=x.a,v=w.gVe(),u=v.$ti.y[1].a(J.r(v.a,e))
v=J.d(u.h(0,"id"),w.e)
return A.byl(w.w,x.b,x.d,new D.bbz(w,u),new D.bbA(w,u),x.c,v,u)},
$S:346}
D.bbA.prototype={
$0(){var x=this.a
return x.I(new D.bby(x,this.b))},
$S:0}
D.bby.prototype={
$0(){return this.a.e=A.a9(this.b.h(0,"id"))},
$S:0}
D.bbz.prototype={
$0(){return this.a.xM(this.b)},
$S:0};(function installTearOffs(){var x=a._instance_0u,w=a._instance_1u
var v
x(v=D.W7.prototype,"gaVH","yE",0)
w(v,"gayx","xw",1)
x(v,"gaRb","aRc",2)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(D.R8,A.a8)
x(D.W7,A.aa)
w(A.JN,[D.bbu,D.bbv,D.bbs,D.bbt,D.bbw,D.bbx,D.bbC,D.bbB,D.bbA,D.bby,D.bbz])
x(D.bbD,A.JO)
x(D.ae1,A.ad)})()
A.bAv(b.typeUniverse,JSON.parse('{"R8":{"a8":[],"h":[]},"W7":{"aa":["R8"]},"ae1":{"ad":[],"h":[]}}'))
var y=(function rtii(){var x=A.W
return{O:x("n<E>"),p:x("n<h>"),A:x("c9<aa<a8>>"),P:x("a5<p,@>"),N:x("p"),W:x("ck<p>"),b:x("ck<p?>"),q:x("HP"),z:x("@"),g:x("G<@>?"),h:x("a5<p,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
C.nT=new A.aL(220,34)
C.R0=new A.cg(C.nT,C.nT,C.nT,C.nT)
C.M2=new A.aL(180,12)
C.QY=new A.cg(B.Y,B.Y,C.M2,C.M2)
C.U0=new A.E(1,0.10980392156862745,0.1803921568627451,0.054901960784313725,B.j)
C.UK=new A.E(1,0.047058823529411764,0.0784313725490196,0.023529411764705882,B.j)
C.a8w=x([C.U0,C.UK],y.O)
C.a2M=new A.eA(B.dp,B.bK,B.aF,C.a8w,null,null)
C.Rt=new A.ae(null,null,null,C.QY,null,C.a2M,B.t)
C.Yg=new A.a7(26,0,26,0)
C.PT=new A.fb(0,0.55)
C.UL=new A.E(0.25098039215686274,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.a8u=x([C.UL,B.qb],y.O)
C.afZ=x([0,0.75],A.W("n<B>"))
C.ams=new A.k_(C.PT,0.85,B.aF,null,0,C.a8u,C.afZ,null)
C.Rp=new A.ae(null,null,null,null,null,C.ams,B.t)
C.Wh=new A.xp(C.Rp,B.dt,null,null)
C.a1n=new A.fS(!0,C.Wh,null)
C.UU=new A.E(1,0.17254901960784313,0.25882352941176473,0.0784313725490196,B.j)
C.a3F=x([C.UU,B.y3],y.O)
C.a2G=new A.eA(B.dp,B.bK,B.aF,C.a3F,null,null)
C.UM=new A.E(0.3333333333333333,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.RA=new A.eG(2,B.db,C.UM,B.o,26)
C.adC=x([C.RA],A.W("n<eG>"))
C.azP=new A.a3("Przeci\u0105gnij palcem, \u017ceby zobaczy\u0107 str\xf3j z ka\u017cdej strony. Dotknij kart\u0119 stroju, \u017ceby go przymierzy\u0107.",null,B.oN,B.az,null,null,null,null,null)
C.aAm=new A.a3("Nie uda\u0142o si\u0119 pobra\u0107 stroj\xf3w. Sprawd\u017a po\u0142\u0105czenie.",null,B.a0,B.az,null,null,null,null,null)
C.aAM=new A.a3("Moderator: skiny za darmo \xb7 sklep TRAZK\xd3W widzisz i kupujesz tak jak wszyscy.",null,B.oN,null,null,null,null,null,null)
C.aB8=new A.a3("Skiny jako ca\u0142e stroje. Przymierz na podium, kupiony zak\u0142adasz od razu.",null,B.w8,null,null,null,null,null,null)
C.aBv=new A.a3("Ubierz TRAZKA",null,null,null,null,null,null,null,null)
C.aEO=new A.ck("trazen-podium-platform",y.W)
C.aET=new A.ck("trazen-podium",y.W)})()};
(a=>{a["4r61BCFH2li0yoQmJd22hEGD4BQ="]=a.current})($__dart_deferred_initializers__);
((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,D={
aRc(){return new D.R6(null)},
R6:function R6(d){this.a=d},
W6:function W6(d){var _=this
_.e=_.d=null
_.f=!0
_.x=_.w=_.r=!1
_.y=d
_.c=_.a=null},
bbm:function bbm(d,e){this.a=d
this.b=e},
bbn:function bbn(d){this.a=d},
bbk:function bbk(d,e){this.a=d
this.b=e},
bbl:function bbl(d){this.a=d},
bbo:function bbo(d){this.a=d},
bbp:function bbp(d){this.a=d},
bbu:function bbu(d){this.a=d},
bbt:function bbt(d){this.a=d},
bbv:function bbv(d,e,f,g){var _=this
_.a=d
_.b=e
_.c=f
_.d=g},
bbs:function bbs(d,e){this.a=d
this.b=e},
bbq:function bbq(d,e){this.a=d
this.b=e},
bbr:function bbr(d,e){this.a=d
this.b=e},
adJ:function adJ(d,e){this.c=d
this.a=e}},C
J=c[1]
A=c[0]
B=c[2]
D=a.updateHolder(c[3],D)
C=c[4]
D.R6.prototype={
ak(){return new D.W6(new A.ca(null,y.A))}}
D.W6.prototype={
gVc(){var x=this.d
x=x==null?null:x.h(0,"skins")
y.g.a(x)
if(x==null)x=[]
return J.ed(x,y.P)},
aB(){this.aQ()
this.jU()},
Uk(d,e){var x
this.a.toString
x=$.cv().hO("POST",d,e)
return x},
jU(){var x=0,w=A.y(y.H),v,u=2,t=[],s=this,r,q,p,o
var $async$jU=A.z(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:u=4
s.a.toString
q=$.cv().j0("GET","/api/shop")
x=7
return A.k(q,$async$jU)
case 7:r=e
if(s.c==null){x=1
break}s.I(new D.bbm(s,r))
u=2
x=6
break
case 4:u=3
o=t.pop()
if(s.c!=null)s.I(new D.bbn(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.w(v,w)
case 2:return A.v(t.at(-1),w)}})
return A.x($async$jU,w)},
yd(d,e){return this.aPs(d,e)},
aPo(){return this.yd(null,null)},
aPq(d){return this.yd(null,d)},
aPp(d){return this.yd(d,null)},
aPs(d,e){var x=0,w=A.y(y.H),v=this,u,t,s
var $async$yd=A.z(function(f,g){if(f===1)return A.v(g,w)
for(;;)switch(x){case 0:t=$.cC()
s=t.a
if(s!=null)u=d!=null||e!=null
else u=!1
if(u){u=A.iO(s,y.N,y.z)
if(d!=null)u.l(0,"skin",d)
if(e!=null)u.l(0,"trazki",A.lZ(s,"trazki")+e)
t.sv(u)}v.a.toString
x=2
return A.k(A.nf(),$async$yd)
case 2:return A.w(null,w)}})
return A.x($async$yd,w)},
xK(d){return this.aCG(d)},
aCG(d){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o
var $async$xK=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:p=s.c.aw(y.q).f
s.I(new D.bbk(s,d))
v=3
x=6
return A.k(s.Uk("/api/shop/skin",A.ac(["skinId",d.h(0,"id")],y.N,y.z)),$async$xK)
case 6:x=7
return A.k(s.aPp(A.a9(d.h(0,"id"))),$async$xK)
case 7:x=8
return A.k(s.jU(),$async$xK)
case 8:p.ci(A.dz(null,null,null,null,null,B.w,null,A.F("Str\xf3j "+A.l(d.h(0,"name"))+" za\u0142o\u017cony.",null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
o=u.pop()
r=A.a1(o)
p.ci(A.dz(null,null,null,null,null,B.w,null,A.F(A.l(r),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.I(new D.bbl(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xK,w)},
yB(){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o,n,m,l,k
var $async$yB=A.z(function(d,e){if(d===1){u.push(e)
x=v}for(;;)switch(x){case 0:l=s.c.aw(y.q).f
s.I(new D.bbo(s))
v=3
x=6
return A.k(s.Uk("/api/shop/ad",A.q(y.N,y.z)),$async$yB)
case 6:r=e
o=A.aZ(J.r(r,"reward"))
n=o==null?null:B.d.a7(o)
q=n==null?5:n
x=7
return A.k(s.aPq(q),$async$yB)
case 7:x=8
return A.k(s.jU(),$async$yB)
case 8:l.ci(A.dz(null,null,null,null,null,B.w,null,A.F("Nagroda "+A.l(q)+" TRAZK\xd3W. Dzi\u015b "+A.l(J.r(r,"used"))+"/"+A.l(J.r(r,"limit"))+".",null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
k=u.pop()
p=A.a1(k)
l.ci(A.dz(null,null,null,null,null,B.w,null,A.F(A.l(p),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.I(new D.bbp(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$yB,w)},
xu(d){return this.ayq(d)},
ayq(d){var x=0,w=A.y(y.H),v=1,u=[],t=this,s,r,q,p
var $async$xu=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:q=t.c.aw(y.q).f
v=3
x=6
return A.k(t.Uk("/api/shop/pack",A.q(y.N,y.z)),$async$xu)
case 6:x=7
return A.k(t.aPo(),$async$xu)
case 7:x=8
return A.k(t.jU(),$async$xu)
case 8:q.ci(B.NP)
v=1
x=5
break
case 3:v=2
p=u.pop()
s=A.a1(p)
q.ci(A.dz(null,null,null,null,null,B.w,null,A.F(A.l(s),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
x=5
break
case 2:x=1
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xu,w)},
aR2(){var x=$.ao.az$.x.h(0,this.y)
if(x==null)return
A.bnX(x,0.02,B.Mw,B.e8,B.qY)},
O(d){var x,w,v,u=this,t=null,s=$.cC().a,r=s==null,q=A.a9(r?t:s.h(0,"character")),p=J.d(r?t:s.h(0,"premium"),!0),o=J.d(r?t:s.h(0,"moderator"),!0),n=u.d
r=n==null?t:n.h(0,"ad")
y.h.a(r)
n=A.ks(C.aBr)
x=y.p
w=A.a([C.aB4,B.aL,new A.QM(u.gaR1(),t)],x)
if(o)B.c.K(w,A.a([B.aj,C.aAI],x))
w.push(B.d1)
w.push(new D.adJ(A.aQa("Idle",1,!1,q,!1,t,new A.ch(q,y.b),!0,t,u.e,!1),t))
w.push(B.W)
w.push(C.azL)
w.push(B.d1)
if(u.f)w.push(B.Id)
else if(u.r||u.gVc().gt(0)===0)w.push(A.az(A.a([C.aAi,B.W,A.f6(B.dC,new D.bbu(u),t)],x),B.n,t,B.h,B.i))
else{v=A.a([],x)
if(J.d(r==null?t:r.h(0,"enabled"),!0)){r.toString
B.c.K(v,A.a([new A.OI(r,u.x,u.gaVw(),t),B.d1],x))}v.push(A.bmn(B.NM,new D.bbv(u,q,p,o),J.b1(u.gVc().a),B.nC,!0))
v.push(B.aL)
v.push(B.ON)
v.push(B.NK)
r=u.d
r=r==null?t:r.h(0,"packs")
y.g.a(r)
if(r==null)r=[]
v.push(new A.QN(J.ed(r,y.P),p,o,u.gayo(),u.y))
B.c.K(w,v)}return A.hv(n,A.hn(w,B.zp,t,!1),t)}}
D.adJ.prototype={
O(d){var x=null,w=A.a2(24),v=y.p
return A.bM(x,x,x,new A.aM(x,372,A.u2(A.m4(A.a2(24),A.eD(B.bj,A.a([C.a1I,A.fV(14,new A.fR(!0,A.az(A.a([A.am(x,x,B.k,x,x,new A.ad(x,x,A.bY(B.r,1.6),C.R2,C.adS,C.a2Z,B.t),x,34,x,x,x,x,x,x),A.am(x,x,B.k,x,x,C.Rv,x,10,x,C.Yh,x,x,x,x)],v),B.n,C.aEK,B.h,B.i),x),x,x,34,34,x,x),this.c],v),B.w,B.vM,x)),new A.ad(x,x,x,w,x,B.M1,B.t),B.dr),C.aEO),!1,x,x,x,!1,x,x,x,x,x,x,x,x,"Podium TRAZKA z zielon\u0105 po\u015bwiat\u0105",x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x)}}
var z=a.updateTypes(["ar<~>()","ar<~>(a5<p,@>)","~()"])
D.bbm.prototype={
$0(){var x,w=this.a
w.d=this.b
if(w.e==null){x=$.cC().a
w.e=A.a9(x==null?null:J.r(x,"skin"))}w.r=w.f=!1},
$S:0}
D.bbn.prototype={
$0(){var x=this.a
x.f=!1
x.r=!0},
$S:0}
D.bbk.prototype={
$0(){var x=this.a
x.w=!0
x.e=A.a9(this.b.h(0,"id"))},
$S:0}
D.bbl.prototype={
$0(){return this.a.w=!1},
$S:0}
D.bbo.prototype={
$0(){return this.a.x=!0},
$S:0}
D.bbp.prototype={
$0(){return this.a.x=!1},
$S:0}
D.bbu.prototype={
$0(){var x=this.a
x.I(new D.bbt(x))
x.jU()},
$S:0}
D.bbt.prototype={
$0(){return this.a.f=!0},
$S:0}
D.bbv.prototype={
$2(d,e){var x=this,w=x.a,v=w.gVc(),u=v.$ti.y[1].a(J.r(v.a,e))
v=J.d(u.h(0,"id"),w.e)
return A.byb(w.w,x.b,x.d,new D.bbr(w,u),new D.bbs(w,u),x.c,v,u)},
$S:346}
D.bbs.prototype={
$0(){var x=this.a
return x.I(new D.bbq(x,this.b))},
$S:0}
D.bbq.prototype={
$0(){return this.a.e=A.a9(this.b.h(0,"id"))},
$S:0}
D.bbr.prototype={
$0(){return this.a.xK(this.b)},
$S:0};(function installTearOffs(){var x=a._instance_0u,w=a._instance_1u
var v
x(v=D.W6.prototype,"gaVw","yB",0)
w(v,"gayo","xu",1)
x(v,"gaR1","aR2",2)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(D.R6,A.a8)
x(D.W6,A.aa)
w(A.JN,[D.bbm,D.bbn,D.bbk,D.bbl,D.bbo,D.bbp,D.bbu,D.bbt,D.bbs,D.bbq,D.bbr])
x(D.bbv,A.JO)
x(D.adJ,A.ai)})()
A.bAk(b.typeUniverse,JSON.parse('{"R6":{"a8":[],"h":[]},"W6":{"aa":["R6"]},"adJ":{"ai":[],"h":[]}}'))
var y=(function rtii(){var x=A.W
return{O:x("m<E>"),p:x("m<h>"),A:x("ca<aa<a8>>"),P:x("a5<p,@>"),N:x("p"),W:x("ch<p>"),b:x("ch<p?>"),q:x("HQ"),z:x("@"),g:x("G<@>?"),h:x("a5<p,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
C.nQ=new A.aT(220,34)
C.R2=new A.ci(C.nQ,C.nQ,C.nQ,C.nQ)
C.M2=new A.aT(180,12)
C.R_=new A.ci(B.Z,B.Z,C.M2,C.M2)
C.U2=new A.E(1,0.10980392156862745,0.1803921568627451,0.054901960784313725,B.j)
C.UN=new A.E(1,0.047058823529411764,0.0784313725490196,0.023529411764705882,B.j)
C.a8Q=x([C.U2,C.UN],y.O)
C.a34=new A.ez(B.dm,B.bT,B.aE,C.a8Q,null,null)
C.Rv=new A.ad(null,null,null,C.R_,null,C.a34,B.t)
C.Yh=new A.a7(26,0,26,0)
C.PV=new A.fc(0,0.55)
C.UO=new A.E(0.25098039215686274,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.a8O=x([C.UO,B.q6],y.O)
C.age=x([0,0.75],A.W("m<B>"))
C.amB=new A.jZ(C.PV,0.85,B.aE,null,0,C.a8O,C.age,null)
C.Rr=new A.ad(null,null,null,null,null,C.amB,B.t)
C.Wj=new A.xp(C.Rr,B.dr,null,null)
C.a1I=new A.fR(!0,C.Wj,null)
C.UX=new A.E(1,0.17254901960784313,0.25882352941176473,0.0784313725490196,B.j)
C.a3Y=x([C.UX,B.xX],y.O)
C.a2Z=new A.ez(B.dm,B.bT,B.aE,C.a3Y,null,null)
C.UP=new A.E(0.3333333333333333,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.RC=new A.eF(2,B.da,C.UP,B.p,26)
C.adS=x([C.RC],A.W("m<eF>"))
C.azL=new A.a3("Przeci\u0105gnij palcem, \u017ceby zobaczy\u0107 str\xf3j z ka\u017cdej strony. Dotknij kart\u0119 stroju, \u017ceby go przymierzy\u0107.",null,B.oK,B.ay,null,null,null,null,null)
C.aAi=new A.a3("Nie uda\u0142o si\u0119 pobra\u0107 stroj\xf3w. Sprawd\u017a po\u0142\u0105czenie.",null,B.a0,B.ay,null,null,null,null,null)
C.aAI=new A.a3("Moderator: skiny za darmo \xb7 sklep TRAZK\xd3W widzisz i kupujesz tak jak wszyscy.",null,B.oK,null,null,null,null,null,null)
C.aB4=new A.a3("Skiny jako ca\u0142e stroje. Przymierz na podium, kupiony zak\u0142adasz od razu.",null,B.w2,null,null,null,null,null,null)
C.aBr=new A.a3("Ubierz TRAZKA",null,null,null,null,null,null,null,null)
C.aEK=new A.ch("trazen-podium-platform",y.W)
C.aEO=new A.ch("trazen-podium",y.W)})()};
(a=>{a["tzm+mZgdC33um8GBKTa2ndCqTfY="]=a.current})($__dart_deferred_initializers__);
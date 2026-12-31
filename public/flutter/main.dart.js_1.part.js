((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,D={
aRk(){return new D.Ra(null)},
Ra:function Ra(d){this.a=d},
Wa:function Wa(d){var _=this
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
adP:function adP(d,e){this.c=d
this.a=e}},C
J=c[1]
A=c[0]
B=c[2]
D=a.updateHolder(c[3],D)
C=c[4]
D.Ra.prototype={
ak(){return new D.Wa(new A.c9(null,y.A))}}
D.Wa.prototype={
gVe(){var x=this.d
x=x==null?null:x.h(0,"skins")
y.g.a(x)
if(x==null)x=[]
return J.ee(x,y.P)},
aB(){this.aQ()
this.jU()},
Um(d,e){var x
this.a.toString
x=$.cv().hP("POST",d,e)
return x},
jU(){var x=0,w=A.y(y.H),v,u=2,t=[],s=this,r,q,p,o
var $async$jU=A.z(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:u=4
s.a.toString
q=$.cv().j1("GET","/api/shop")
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
ye(d,e){return this.aPx(d,e)},
aPt(){return this.ye(null,null)},
aPv(d){return this.ye(null,d)},
aPu(d){return this.ye(d,null)},
aPx(d,e){var x=0,w=A.y(y.H),v=this,u,t,s
var $async$ye=A.z(function(f,g){if(f===1)return A.v(g,w)
for(;;)switch(x){case 0:t=$.cC()
s=t.a
if(s!=null)u=d!=null||e!=null
else u=!1
if(u){u=A.iO(s,y.N,y.z)
if(d!=null)u.l(0,"skin",d)
if(e!=null)u.l(0,"trazki",A.m_(s,"trazki")+e)
t.sv(u)}v.a.toString
x=2
return A.k(A.ng(),$async$ye)
case 2:return A.w(null,w)}})
return A.x($async$ye,w)},
xL(d){return this.aCL(d)},
aCL(d){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o
var $async$xL=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:p=s.c.aw(y.q).f
s.I(new D.bbs(s,d))
v=3
x=6
return A.k(s.Um("/api/shop/skin",A.ac(["skinId",d.h(0,"id")],y.N,y.z)),$async$xL)
case 6:x=7
return A.k(s.aPu(A.a9(d.h(0,"id"))),$async$xL)
case 7:x=8
return A.k(s.jU(),$async$xL)
case 8:p.ci(A.dA(null,null,null,null,null,B.x,null,A.F("Str\xf3j "+A.m(d.h(0,"name"))+" za\u0142o\u017cony.",null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
o=u.pop()
r=A.a1(o)
p.ci(A.dA(null,null,null,null,null,B.x,null,A.F(A.m(r),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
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
return A.x($async$xL,w)},
yD(){var x=0,w=A.y(y.H),v=1,u=[],t=[],s=this,r,q,p,o,n,m,l,k
var $async$yD=A.z(function(d,e){if(d===1){u.push(e)
x=v}for(;;)switch(x){case 0:l=s.c.aw(y.q).f
s.I(new D.bbw(s))
v=3
x=6
return A.k(s.Um("/api/shop/ad",A.q(y.N,y.z)),$async$yD)
case 6:r=e
o=A.aU(J.r(r,"reward"))
n=o==null?null:B.d.a5(o)
q=n==null?5:n
x=7
return A.k(s.aPv(q),$async$yD)
case 7:x=8
return A.k(s.jU(),$async$yD)
case 8:l.ci(A.dA(null,null,null,null,null,B.x,null,A.F("Nagroda "+A.m(q)+" TRAZK\xd3W. Dzi\u015b "+A.m(J.r(r,"used"))+"/"+A.m(J.r(r,"limit"))+".",null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
k=u.pop()
p=A.a1(k)
l.ci(A.dA(null,null,null,null,null,B.x,null,A.F(A.m(p),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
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
return A.x($async$yD,w)},
xv(d){return this.ayw(d)},
ayw(d){var x=0,w=A.y(y.H),v=1,u=[],t=this,s,r,q,p
var $async$xv=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:q=t.c.aw(y.q).f
v=3
x=6
return A.k(t.Um("/api/shop/pack",A.q(y.N,y.z)),$async$xv)
case 6:x=7
return A.k(t.aPt(),$async$xv)
case 7:x=8
return A.k(t.jU(),$async$xv)
case 8:q.ci(B.NK)
v=1
x=5
break
case 3:v=2
p=u.pop()
s=A.a1(p)
q.ci(A.dA(null,null,null,null,null,B.x,null,A.F(A.m(s),null,null,null,null,null,null,null),null,B.a1,null,null,null,null,null,null,null,null,null,null))
x=5
break
case 2:x=1
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$xv,w)},
aR7(){var x=$.ao.az$.x.h(0,this.y)
if(x==null)return
A.bo4(x,0.02,B.Mr,B.e9,B.r3)},
N(d){var x,w,v,u=this,t=null,s=$.cC().a,r=s==null,q=A.a9(r?t:s.h(0,"character")),p=J.d(r?t:s.h(0,"premium"),!0),o=J.d(r?t:s.h(0,"moderator"),!0),n=u.d
r=n==null?t:n.h(0,"ad")
y.h.a(r)
n=A.ks(C.aBf)
x=y.p
w=A.a([C.aAT,B.aN,new A.QQ(u.gaR6(),t)],x)
if(o)B.c.K(w,A.a([B.ah,C.aAw],x))
w.push(B.d1)
w.push(new D.adP(A.aQi("Idle",1,!1,q,!1,t,new A.cf(q,y.b),!0,t,u.e,!1),t))
w.push(B.W)
w.push(C.azz)
w.push(B.d1)
if(u.f)w.push(B.I8)
else if(u.r||u.gVe().gt(0)===0)w.push(A.az(A.a([C.aA6,B.W,A.f6(B.dE,new D.bbC(u),t)],x),B.n,t,B.h,B.i))
else{v=A.a([],x)
if(J.d(r==null?t:r.h(0,"enabled"),!0)){r.toString
B.c.K(v,A.a([new A.OM(r,u.x,u.gaVC(),t),B.d1],x))}v.push(A.bmv(B.NH,new D.bbD(u,q,p,o),J.b2(u.gVe().a),B.nI,!0))
v.push(B.aN)
v.push(B.OI)
v.push(B.NF)
r=u.d
r=r==null?t:r.h(0,"packs")
y.g.a(r)
if(r==null)r=[]
v.push(new A.QR(J.ee(r,y.P),p,o,u.gayu(),u.y))
B.c.K(w,v)}return A.hw(n,A.ho(w,B.zt,t,!1),t)}}
D.adP.prototype={
N(d){var x=null,w=A.a2(24),v=y.p
return A.bM(x,x,x,new A.aL(x,372,A.u4(A.m5(A.a2(24),A.eE(B.bj,A.a([C.a1o,A.fV(14,new A.fR(!0,A.az(A.a([A.am(x,x,B.k,x,x,new A.ad(x,x,A.bY(B.r,1.6),C.QY,C.adx,C.a2F,B.t),x,34,x,x,x,x,x,x),A.am(x,x,B.k,x,x,C.Rq,x,10,x,C.Ye,x,x,x,x)],v),B.n,C.aEy,B.h,B.i),x),x,x,34,34,x,x),this.c],v),B.x,B.vR,x)),new A.ad(x,x,x,w,x,B.LX,B.t),B.ds),C.aED),!1,x,x,x,!1,x,x,x,x,x,x,x,x,"Podium TRAZKA z zielon\u0105 po\u015bwiat\u0105",x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x)}}
var z=a.updateTypes(["ar<~>()","ar<~>(a5<p,@>)","~()"])
D.bbu.prototype={
$0(){var x,w=this.a
w.d=this.b
if(w.e==null){x=$.cC().a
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
return A.byj(w.w,x.b,x.d,new D.bbz(w,u),new D.bbA(w,u),x.c,v,u)},
$S:346}
D.bbA.prototype={
$0(){var x=this.a
return x.I(new D.bby(x,this.b))},
$S:0}
D.bby.prototype={
$0(){return this.a.e=A.a9(this.b.h(0,"id"))},
$S:0}
D.bbz.prototype={
$0(){return this.a.xL(this.b)},
$S:0};(function installTearOffs(){var x=a._instance_0u,w=a._instance_1u
var v
x(v=D.Wa.prototype,"gaVC","yD",0)
w(v,"gayu","xv",1)
x(v,"gaR6","aR7",2)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(D.Ra,A.a8)
x(D.Wa,A.aa)
w(A.JQ,[D.bbu,D.bbv,D.bbs,D.bbt,D.bbw,D.bbx,D.bbC,D.bbB,D.bbA,D.bby,D.bbz])
x(D.bbD,A.JR)
x(D.adP,A.ae)})()
A.bAs(b.typeUniverse,JSON.parse('{"Ra":{"a8":[],"h":[]},"Wa":{"aa":["Ra"]},"adP":{"ae":[],"h":[]}}'))
var y=(function rtii(){var x=A.W
return{O:x("l<E>"),p:x("l<h>"),A:x("c9<aa<a8>>"),P:x("a5<p,@>"),N:x("p"),W:x("cf<p>"),b:x("cf<p?>"),q:x("HT"),z:x("@"),g:x("G<@>?"),h:x("a5<p,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
C.nW=new A.aN(220,34)
C.QY=new A.ch(C.nW,C.nW,C.nW,C.nW)
C.LY=new A.aN(180,12)
C.QV=new A.ch(B.Z,B.Z,C.LY,C.LY)
C.TZ=new A.E(1,0.10980392156862745,0.1803921568627451,0.054901960784313725,B.j)
C.UI=new A.E(1,0.047058823529411764,0.0784313725490196,0.023529411764705882,B.j)
C.a8w=x([C.TZ,C.UI],y.O)
C.a2L=new A.eA(B.dn,B.bT,B.aF,C.a8w,null,null)
C.Rq=new A.ad(null,null,null,C.QV,null,C.a2L,B.t)
C.Ye=new A.a7(26,0,26,0)
C.PQ=new A.fc(0,0.55)
C.UJ=new A.E(0.25098039215686274,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.a8u=x([C.UJ,B.qc],y.O)
C.afV=x([0,0.75],A.W("l<B>"))
C.amj=new A.jY(C.PQ,0.85,B.aF,null,0,C.a8u,C.afV,null)
C.Rm=new A.ad(null,null,null,null,null,C.amj,B.t)
C.Wf=new A.xp(C.Rm,B.ds,null,null)
C.a1o=new A.fR(!0,C.Wf,null)
C.US=new A.E(1,0.17254901960784313,0.25882352941176473,0.0784313725490196,B.j)
C.a3E=x([C.US,B.y0],y.O)
C.a2F=new A.eA(B.dn,B.bT,B.aF,C.a3E,null,null)
C.UK=new A.E(0.3333333333333333,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.Rx=new A.eG(2,B.db,C.UK,B.o,26)
C.adx=x([C.Rx],A.W("l<eG>"))
C.azz=new A.a3("Przeci\u0105gnij palcem, \u017ceby zobaczy\u0107 str\xf3j z ka\u017cdej strony. Dotknij kart\u0119 stroju, \u017ceby go przymierzy\u0107.",null,B.oQ,B.ay,null,null,null,null,null)
C.aA6=new A.a3("Nie uda\u0142o si\u0119 pobra\u0107 stroj\xf3w. Sprawd\u017a po\u0142\u0105czenie.",null,B.a0,B.ay,null,null,null,null,null)
C.aAw=new A.a3("Moderator: skiny za darmo \xb7 sklep TRAZK\xd3W widzisz i kupujesz tak jak wszyscy.",null,B.oQ,null,null,null,null,null,null)
C.aAT=new A.a3("Skiny jako ca\u0142e stroje. Przymierz na podium, kupiony zak\u0142adasz od razu.",null,B.w5,null,null,null,null,null,null)
C.aBf=new A.a3("Ubierz TRAZKA",null,null,null,null,null,null,null,null)
C.aEy=new A.cf("trazen-podium-platform",y.W)
C.aED=new A.cf("trazen-podium",y.W)})()};
(a=>{a["0OimFDbZ71TqfizDyzm89xtpC+g="]=a.current})($__dart_deferred_initializers__);
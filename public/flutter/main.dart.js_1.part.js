((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,D={
aPr(){return new D.Qp(null)},
Qp:function Qp(d){this.a=d},
Vk:function Vk(d){var _=this
_.e=_.d=null
_.f=!0
_.x=_.w=_.r=!1
_.y=d
_.c=_.a=null},
b8W:function b8W(d,e){this.a=d
this.b=e},
b8X:function b8X(d){this.a=d},
b8U:function b8U(d,e){this.a=d
this.b=e},
b8V:function b8V(d){this.a=d},
b8Y:function b8Y(d){this.a=d},
b8Z:function b8Z(d){this.a=d},
b93:function b93(d){this.a=d},
b92:function b92(d){this.a=d},
b94:function b94(d,e,f){this.a=d
this.b=e
this.c=f},
b91:function b91(d,e){this.a=d
this.b=e},
b9_:function b9_(d,e){this.a=d
this.b=e},
b90:function b90(d,e){this.a=d
this.b=e},
acx:function acx(d,e){this.c=d
this.a=e}},C
J=c[1]
A=c[0]
B=c[2]
D=a.updateHolder(c[3],D)
C=c[4]
D.Qp.prototype={
al(){return new D.Vk(new A.c6(null,y.A))}}
D.Vk.prototype={
gUF(){var x=this.d
x=x==null?null:x.h(0,"skins")
y.g.a(x)
if(x==null)x=[]
return J.ea(x,y.P)},
aA(){this.aN()
this.jO()},
TN(d,e){var x
this.a.toString
x=$.cx().hH("POST",d,e)
return x},
jO(){var x=0,w=A.z(y.H),v,u=2,t=[],s=this,r,q,p,o
var $async$jO=A.A(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:u=4
s.a.toString
q=$.cx().jn("GET","/api/shop")
x=7
return A.m(q,$async$jO)
case 7:r=e
if(s.c==null){x=1
break}s.H(new D.b8W(s,r))
u=2
x=6
break
case 4:u=3
o=t.pop()
if(s.c!=null)s.H(new D.b8X(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.x(v,w)
case 2:return A.w(t.at(-1),w)}})
return A.y($async$jO,w)},
xY(d,e){return this.aOd(d,e)},
aO9(){return this.xY(null,null)},
aOb(d){return this.xY(null,d)},
aOa(d){return this.xY(d,null)},
aOd(d,e){var x=0,w=A.z(y.H),v=this,u,t,s
var $async$xY=A.A(function(f,g){if(f===1)return A.w(g,w)
for(;;)switch(x){case 0:t=$.de()
s=t.a
if(s!=null)u=d!=null||e!=null
else u=!1
if(u){u=A.iF(s,y.N,y.z)
if(d!=null)u.l(0,"skin",d)
if(e!=null)u.l(0,"trazki",A.mY(s,"trazki")+e)
t.sv(u)}v.a.toString
x=2
return A.m(A.mX(),$async$xY)
case 2:return A.x(null,w)}})
return A.y($async$xY,w)},
xu(d){return this.aBE(d)},
aBE(d){var x=0,w=A.z(y.H),v=1,u=[],t=[],s=this,r,q,p,o
var $async$xu=A.A(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:p=s.c.au(y.q).f
s.H(new D.b8U(s,d))
v=3
x=6
return A.m(s.TN("/api/shop/skin",A.ad(["skinId",d.h(0,"id")],y.N,y.z)),$async$xu)
case 6:x=7
return A.m(s.aOa(A.ab(d.h(0,"id"))),$async$xu)
case 7:x=8
return A.m(s.jO(),$async$xu)
case 8:p.cC(A.dB(null,null,null,null,null,B.y,null,A.G("Str\xf3j "+A.k(d.h(0,"name"))+" za\u0142o\u017cony.",null,null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
o=u.pop()
r=A.a1(o)
p.cC(A.dB(null,null,null,null,null,B.y,null,A.G(A.k(r),null,null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.H(new D.b8V(s))
x=t.pop()
break
case 5:return A.x(null,w)
case 1:return A.w(u.at(-1),w)}})
return A.y($async$xu,w)},
ym(){var x=0,w=A.z(y.H),v=1,u=[],t=[],s=this,r,q,p,o,n,m,l,k
var $async$ym=A.A(function(d,e){if(d===1){u.push(e)
x=v}for(;;)switch(x){case 0:l=s.c.au(y.q).f
s.H(new D.b8Y(s))
v=3
x=6
return A.m(s.TN("/api/shop/ad",A.q(y.N,y.z)),$async$ym)
case 6:r=e
o=A.b1(J.r(r,"reward"))
n=o==null?null:B.d.a7(o)
q=n==null?5:n
x=7
return A.m(s.aOb(q),$async$ym)
case 7:x=8
return A.m(s.jO(),$async$ym)
case 8:l.cC(A.dB(null,null,null,null,null,B.y,null,A.G("Nagroda "+A.k(q)+" TRAZK\xd3W. Dzi\u015b "+A.k(J.r(r,"used"))+"/"+A.k(J.r(r,"limit"))+".",null,null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
k=u.pop()
p=A.a1(k)
l.cC(A.dB(null,null,null,null,null,B.y,null,A.G(A.k(p),null,null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.H(new D.b8Z(s))
x=t.pop()
break
case 5:return A.x(null,w)
case 1:return A.w(u.at(-1),w)}})
return A.y($async$ym,w)},
xc(d){return this.axo(d)},
axo(d){var x=0,w=A.z(y.H),v=1,u=[],t=this,s,r,q,p
var $async$xc=A.A(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:q=t.c.au(y.q).f
v=3
x=6
return A.m(t.TN("/api/shop/pack",A.q(y.N,y.z)),$async$xc)
case 6:x=7
return A.m(t.aO9(),$async$xc)
case 7:x=8
return A.m(t.jO(),$async$xc)
case 8:q.cC(B.ND)
v=1
x=5
break
case 3:v=2
p=u.pop()
s=A.a1(p)
q.cC(A.dB(null,null,null,null,null,B.y,null,A.G(A.k(s),null,null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
x=5
break
case 2:x=1
break
case 5:return A.x(null,w)
case 1:return A.w(u.at(-1),w)}})
return A.y($async$xc,w)},
aPP(){var x=$.al.aw$.x.h(0,this.y)
if(x==null)return
A.blp(x,0.02,B.Mk,B.e8,B.qV)},
O(d){var x,w,v,u=this,t=null,s=$.de().a,r=s==null,q=A.ab(r?t:s.h(0,"character")),p=J.e(r?t:s.h(0,"premium"),!0),o=J.e(r?t:s.h(0,"moderator"),!0),n=u.d
r=n==null?t:n.h(0,"ad")
y.h.a(r)
n=A.kg(C.aAb)
x=y.p
w=A.a([C.azP,B.aI,new A.Q4(u.gaPO(),t)],x)
if(o)B.c.K(w,A.a([B.as,C.azs],x))
w.push(B.cV)
w.push(new D.acx(new A.vk(q,u.e,!1,t,"Idle",1,new A.d2(q,y.b)),t))
w.push(B.X)
w.push(C.ayC)
w.push(B.cV)
if(u.f)w.push(B.I7)
else if(u.r||u.gUF().gt(0)===0)w.push(A.aE(A.a([C.az5,B.X,A.eN(B.dA,new D.b93(u),t)],x),B.n,B.h,B.i))
else{v=A.a([],x)
if(J.e(r==null?t:r.h(0,"enabled"),!0)){r.toString
B.c.K(v,A.a([new A.O_(r,u.x,u.gaUa(),t),B.cV],x))}v.push(A.bjN(B.NA,new D.b94(u,p,o),J.bo(u.gUF().a),B.nC,!0))
v.push(B.aI)
v.push(B.OD)
v.push(B.Ny)
r=u.d
r=r==null?t:r.h(0,"packs")
y.g.a(r)
if(r==null)r=[]
v.push(new A.Q5(J.ea(r,y.P),p,o,u.gaxm(),u.y))
B.c.K(w,v)}return A.hn(n,A.hf(w,B.zj,t,!1),t)}}
D.acx.prototype={
O(d){var x=null,w=y.p
return A.bT(x,x,x,new A.b0(x,372,A.fp(B.bJ,A.a([C.a15,new A.b_(C.WQ,this.c,x),A.kC(12,new A.fH(!0,A.aE(A.a([A.ao(x,x,B.k,x,x,new A.ai(x,x,A.c2(B.t,1.6),C.QK,C.ada,C.a2l,B.u),x,30,x,x,x,x,x,x),A.ao(x,x,B.k,x,x,C.Rd,x,12,x,C.XI,x,x,x,x)],w),B.n,B.h,B.i),x),x,x,34,34,x,x)],w),B.y,B.NF,x),C.aDx),!1,x,x,x,!1,x,x,x,x,x,x,x,x,"Podium TRAZKA z zielon\u0105 po\u015bwiat\u0105",x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x)}}
var z=a.updateTypes(["as<~>()","as<~>(a5<p,@>)","~()"])
D.b8W.prototype={
$0(){var x,w=this.a
w.d=this.b
if(w.e==null){x=$.de().a
w.e=A.ab(x==null?null:J.r(x,"skin"))}w.r=w.f=!1},
$S:0}
D.b8X.prototype={
$0(){var x=this.a
x.f=!1
x.r=!0},
$S:0}
D.b8U.prototype={
$0(){var x=this.a
x.w=!0
x.e=A.ab(this.b.h(0,"id"))},
$S:0}
D.b8V.prototype={
$0(){return this.a.w=!1},
$S:0}
D.b8Y.prototype={
$0(){return this.a.x=!0},
$S:0}
D.b8Z.prototype={
$0(){return this.a.x=!1},
$S:0}
D.b93.prototype={
$0(){var x=this.a
x.H(new D.b92(x))
x.jO()},
$S:0}
D.b92.prototype={
$0(){return this.a.f=!0},
$S:0}
D.b94.prototype={
$2(d,e){var x=this.a,w=x.gUF(),v=w.$ti.y[1].a(J.r(w.a,e))
w=J.e(v.h(0,"id"),x.e)
return A.bvr(x.w,this.c,new D.b90(x,v),new D.b91(x,v),this.b,w,v)},
$S:339}
D.b91.prototype={
$0(){var x=this.a
return x.H(new D.b9_(x,this.b))},
$S:0}
D.b9_.prototype={
$0(){return this.a.e=A.ab(this.b.h(0,"id"))},
$S:0}
D.b90.prototype={
$0(){return this.a.xu(this.b)},
$S:0};(function installTearOffs(){var x=a._instance_0u,w=a._instance_1u
var v
x(v=D.Vk.prototype,"gaUa","ym",0)
w(v,"gaxm","xc",1)
x(v,"gaPO","aPP",2)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(D.Qp,A.a6)
x(D.Vk,A.a8)
w(A.Jd,[D.b8W,D.b8X,D.b8U,D.b8V,D.b8Y,D.b8Z,D.b93,D.b92,D.b91,D.b9_,D.b90])
x(D.b94,A.Je)
x(D.acx,A.au)})()
A.bxy(b.typeUniverse,JSON.parse('{"Qp":{"a6":[],"h":[]},"Vk":{"a8":["Qp"]},"acx":{"au":[],"h":[]}}'))
var y=(function rtii(){var x=A.W
return{O:x("l<E>"),p:x("l<h>"),A:x("c6<a8<a6>>"),P:x("a5<p,@>"),N:x("p"),b:x("d2<p?>"),q:x("He"),z:x("@"),g:x("F<@>?"),h:x("a5<p,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
C.nQ=new A.aT(220,30)
C.QK=new A.cj(C.nQ,C.nQ,C.nQ,C.nQ)
C.LW=new A.aT(180,14)
C.QR=new A.cj(B.W,B.W,C.LW,C.LW)
C.TE=new A.E(1,0.10980392156862745,0.1803921568627451,0.054901960784313725,B.j)
C.Up=new A.E(1,0.047058823529411764,0.0784313725490196,0.023529411764705882,B.j)
C.a88=x([C.TE,C.Up],y.O)
C.a2r=new A.eP(B.e0,B.ci,B.aV,C.a88,null,null)
C.Rd=new A.ai(null,null,null,C.QR,null,C.a2r,B.u)
C.WQ=new A.a7(0,0,0,26)
C.XI=new A.a7(26,0,26,0)
C.PJ=new A.f4(0,0.55)
C.Ur=new A.E(0.25098039215686274,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.a86=x([C.Ur,B.q5],y.O)
C.alF=new A.lq(C.PJ,0.85,B.aV,null,0,C.a86,B.Cn,null)
C.Rf=new A.ai(null,null,null,null,null,C.alF,B.u)
C.VQ=new A.wT(C.Rf,B.dJ,null,null)
C.a15=new A.fH(!0,C.VQ,null)
C.Uz=new A.E(1,0.17254901960784313,0.25882352941176473,0.0784313725490196,B.j)
C.a3l=x([C.Uz,B.xW],y.O)
C.a2l=new A.eP(B.e0,B.ci,B.aV,C.a3l,null,null)
C.Us=new A.E(0.3333333333333333,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.Rp=new A.ew(2,B.di,C.Us,B.p,26)
C.ada=x([C.Rp],A.W("l<ew>"))
C.ayC=new A.a3("Przeci\u0105gnij palcem, \u017ceby zobaczy\u0107 str\xf3j z ka\u017cdej strony. Dotknij kart\u0119 stroju, \u017ceby go przymierzy\u0107.",null,B.vY,B.aE,null,null,null,null,null)
C.az5=new A.a3("Nie uda\u0142o si\u0119 pobra\u0107 stroj\xf3w. Sprawd\u017a po\u0142\u0105czenie.",null,B.V,B.aE,null,null,null,null,null)
C.azs=new A.a3("Moderator: skiny za darmo \xb7 sklep TRAZK\xd3W widzisz i kupujesz tak jak wszyscy.",null,B.vY,null,null,null,null,null,null)
C.azP=new A.a3("Skiny jako ca\u0142e stroje. Przymierz na podium, kupiony zak\u0142adasz od razu.",null,B.w_,null,null,null,null,null,null)
C.aAb=new A.a3("Ubierz TRAZKA",null,null,null,null,null,null,null,null)
C.aDx=new A.d2("trazen-podium",A.W("d2<p>"))})()};
(a=>{a["QKd5jnwr9qbwJbOwqofFVVoFRoU="]=a.current})($__dart_deferred_initializers__);
((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,B,D={
aPg(){return new D.Qk(null)},
Qk:function Qk(d){this.a=d},
Ve:function Ve(d){var _=this
_.e=_.d=null
_.f=!0
_.x=_.w=_.r=!1
_.y=d
_.c=_.a=null},
b8J:function b8J(d,e){this.a=d
this.b=e},
b8K:function b8K(d){this.a=d},
b8H:function b8H(d,e){this.a=d
this.b=e},
b8I:function b8I(d){this.a=d},
b8L:function b8L(d){this.a=d},
b8M:function b8M(d){this.a=d},
b8R:function b8R(d){this.a=d},
b8Q:function b8Q(d){this.a=d},
b8S:function b8S(d,e,f){this.a=d
this.b=e
this.c=f},
b8P:function b8P(d,e){this.a=d
this.b=e},
b8N:function b8N(d,e){this.a=d
this.b=e},
b8O:function b8O(d,e){this.a=d
this.b=e},
acr:function acr(d,e){this.c=d
this.a=e}},C
J=c[1]
A=c[0]
B=c[2]
D=a.updateHolder(c[3],D)
C=c[4]
D.Qk.prototype={
al(){return new D.Ve(new A.c6(null,y.A))}}
D.Ve.prototype={
gUD(){var x=this.d
x=x==null?null:x.h(0,"skins")
y.g.a(x)
if(x==null)x=[]
return J.e8(x,y.P)},
aB(){this.aQ()
this.jM()},
TL(d,e){var x
this.a.toString
x=$.cC().hH("POST",d,e)
return x},
jM(){var x=0,w=A.z(y.H),v,u=2,t=[],s=this,r,q,p,o
var $async$jM=A.A(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:u=4
s.a.toString
q=$.cC().jm("GET","/api/shop")
x=7
return A.m(q,$async$jM)
case 7:r=e
if(s.c==null){x=1
break}s.H(new D.b8J(s,r))
u=2
x=6
break
case 4:u=3
o=t.pop()
if(s.c!=null)s.H(new D.b8K(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.x(v,w)
case 2:return A.w(t.at(-1),w)}})
return A.y($async$jM,w)},
xY(d,e){return this.aOa(d,e)},
aO6(){return this.xY(null,null)},
aO8(d){return this.xY(null,d)},
aO7(d){return this.xY(d,null)},
aOa(d,e){var x=0,w=A.z(y.H),v=this,u,t,s
var $async$xY=A.A(function(f,g){if(f===1)return A.w(g,w)
for(;;)switch(x){case 0:t=$.di()
s=t.a
if(s!=null)u=d!=null||e!=null
else u=!1
if(u){u=A.iD(s,y.N,y.z)
if(d!=null)u.l(0,"skin",d)
if(e!=null)u.l(0,"trazki",A.ka(s,"trazki")+e)
t.sv(u)}v.a.toString
x=2
return A.m(A.mV(),$async$xY)
case 2:return A.x(null,w)}})
return A.y($async$xY,w)},
xu(d){return this.aBD(d)},
aBD(d){var x=0,w=A.z(y.H),v=1,u=[],t=[],s=this,r,q,p,o
var $async$xu=A.A(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:p=s.c.au(y.q).f
s.H(new D.b8H(s,d))
v=3
x=6
return A.m(s.TL("/api/shop/skin",A.ac(["skinId",d.h(0,"id")],y.N,y.z)),$async$xu)
case 6:x=7
return A.m(s.aO7(A.ah(d.h(0,"id"))),$async$xu)
case 7:x=8
return A.m(s.jM(),$async$xu)
case 8:p.cD(A.dA(null,null,null,null,null,B.y,null,A.F("Str\xf3j "+A.k(d.h(0,"name"))+" za\u0142o\u017cony.",null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
o=u.pop()
r=A.a1(o)
p.cD(A.dA(null,null,null,null,null,B.y,null,A.F(A.k(r),null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.H(new D.b8I(s))
x=t.pop()
break
case 5:return A.x(null,w)
case 1:return A.w(u.at(-1),w)}})
return A.y($async$xu,w)},
ym(){var x=0,w=A.z(y.H),v=1,u=[],t=[],s=this,r,q,p,o,n,m,l,k
var $async$ym=A.A(function(d,e){if(d===1){u.push(e)
x=v}for(;;)switch(x){case 0:l=s.c.au(y.q).f
s.H(new D.b8L(s))
v=3
x=6
return A.m(s.TL("/api/shop/ad",A.p(y.N,y.z)),$async$ym)
case 6:r=e
o=A.b5(J.t(r,"reward"))
n=o==null?null:B.d.a9(o)
q=n==null?5:n
x=7
return A.m(s.aO8(q),$async$ym)
case 7:x=8
return A.m(s.jM(),$async$ym)
case 8:l.cD(A.dA(null,null,null,null,null,B.y,null,A.F("Nagroda "+A.k(q)+" TRAZK\xd3W. Dzi\u015b "+A.k(J.t(r,"used"))+"/"+A.k(J.t(r,"limit"))+".",null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
k=u.pop()
p=A.a1(k)
l.cD(A.dA(null,null,null,null,null,B.y,null,A.F(A.k(p),null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.H(new D.b8M(s))
x=t.pop()
break
case 5:return A.x(null,w)
case 1:return A.w(u.at(-1),w)}})
return A.y($async$ym,w)},
xc(d){return this.axn(d)},
axn(d){var x=0,w=A.z(y.H),v=1,u=[],t=this,s,r,q,p
var $async$xc=A.A(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:q=t.c.au(y.q).f
v=3
x=6
return A.m(t.TL("/api/shop/pack",A.p(y.N,y.z)),$async$xc)
case 6:x=7
return A.m(t.aO6(),$async$xc)
case 7:x=8
return A.m(t.jM(),$async$xc)
case 8:q.cD(B.Nx)
v=1
x=5
break
case 3:v=2
p=u.pop()
s=A.a1(p)
q.cD(A.dA(null,null,null,null,null,B.y,null,A.F(A.k(s),null,null,null,null,null,null),null,B.a7,null,null,null,null,null,null,null,null,null,null))
x=5
break
case 2:x=1
break
case 5:return A.x(null,w)
case 1:return A.w(u.at(-1),w)}})
return A.y($async$xc,w)},
aPM(){var x=$.al.aw$.x.h(0,this.y)
if(x==null)return
A.bl7(x,0.02,B.Md,B.e8,B.qO)},
O(d){var x,w,v,u=this,t=null,s=$.di().a,r=s==null,q=A.ah(r?t:s.h(0,"character")),p=J.e(r?t:s.h(0,"premium"),!0),o=J.e(r?t:s.h(0,"moderator"),!0),n=u.d
r=n==null?t:n.h(0,"ad")
y.h.a(r)
n=A.jw(t,C.azG)
x=y.p
w=A.a([C.azj,B.aH,new A.Q_(u.gaPL(),t)],x)
if(o)B.c.M(w,A.a([B.ar,C.ayW],x))
w.push(B.da)
w.push(new D.acr(new A.vh(q,u.e,!1,t,"Idle",1,new A.dU(q,y.b)),t))
w.push(B.W)
w.push(C.ay6)
w.push(B.da)
if(u.f)w.push(B.I0)
else if(u.r||u.gUD().gt(0)===0)w.push(A.aG(A.a([C.ayA,B.W,A.eN(B.dv,new D.b8R(u),t)],x),B.n,B.h,B.i))
else{v=A.a([],x)
if(J.e(r==null?t:r.h(0,"enabled"),!0)){r.toString
B.c.M(v,A.a([new A.NV(r,u.x,u.gaU7(),t),B.da],x))}v.push(A.bjv(B.Nt,new D.b8S(u,p,o),J.bn(u.gUD().a),B.nx,!0))
v.push(B.aH)
v.push(B.Ov)
v.push(B.Nr)
r=u.d
r=r==null?t:r.h(0,"packs")
y.g.a(r)
if(r==null)r=[]
v.push(new A.Q0(J.e8(r,y.P),p,o,u.gaxl(),u.y))
B.c.M(w,v)}return A.h6(n,A.hg(w,B.zc,t),t)}}
D.acr.prototype={
O(d){var x=null,w=y.p
return A.c1(x,x,x,new A.b0(x,372,A.fv(B.bO,A.a([C.a0O,new A.b_(C.WE,this.c,x),A.mi(12,new A.fH(!0,A.aG(A.a([A.ao(x,x,B.k,x,x,new A.ak(x,x,A.c5(B.t,1.6),C.QC,C.acQ,C.a23,B.u),x,30,x,x,x,x,x,x),A.ao(x,x,B.k,x,x,C.R3,x,12,x,C.Xs,x,x,x,x)],w),B.n,B.h,B.i),x),x,x,34,34,x,x)],w),B.y,B.Nz,x),C.aD_),!1,x,x,x,!1,x,x,x,x,x,x,x,x,"Podium TRAZKA z zielon\u0105 po\u015bwiat\u0105",x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x,x)}}
var z=a.updateTypes(["aq<~>()","aq<~>(a5<q,@>)","~()"])
D.b8J.prototype={
$0(){var x,w=this.a
w.d=this.b
if(w.e==null){x=$.di().a
w.e=A.ah(x==null?null:J.t(x,"skin"))}w.r=w.f=!1},
$S:0}
D.b8K.prototype={
$0(){var x=this.a
x.f=!1
x.r=!0},
$S:0}
D.b8H.prototype={
$0(){var x=this.a
x.w=!0
x.e=A.ah(this.b.h(0,"id"))},
$S:0}
D.b8I.prototype={
$0(){return this.a.w=!1},
$S:0}
D.b8L.prototype={
$0(){return this.a.x=!0},
$S:0}
D.b8M.prototype={
$0(){return this.a.x=!1},
$S:0}
D.b8R.prototype={
$0(){var x=this.a
x.H(new D.b8Q(x))
x.jM()},
$S:0}
D.b8Q.prototype={
$0(){return this.a.f=!0},
$S:0}
D.b8S.prototype={
$2(d,e){var x=this.a,w=x.gUD(),v=w.$ti.y[1].a(J.t(w.a,e))
w=J.e(v.h(0,"id"),x.e)
return A.bv7(x.w,this.c,new D.b8O(x,v),new D.b8P(x,v),this.b,w,v)},
$S:338}
D.b8P.prototype={
$0(){var x=this.a
return x.H(new D.b8N(x,this.b))},
$S:0}
D.b8N.prototype={
$0(){return this.a.e=A.ah(this.b.h(0,"id"))},
$S:0}
D.b8O.prototype={
$0(){return this.a.xu(this.b)},
$S:0};(function installTearOffs(){var x=a._instance_0u,w=a._instance_1u
var v
x(v=D.Ve.prototype,"gaU7","ym",0)
w(v,"gaxl","xc",1)
x(v,"gaPL","aPM",2)})();(function inheritance(){var x=a.inherit,w=a.inheritMany
x(D.Qk,A.a6)
x(D.Ve,A.a7)
w(A.J9,[D.b8J,D.b8K,D.b8H,D.b8I,D.b8L,D.b8M,D.b8R,D.b8Q,D.b8P,D.b8N,D.b8O])
x(D.b8S,A.Ja)
x(D.acr,A.au)})()
A.bxe(b.typeUniverse,JSON.parse('{"Qk":{"a6":[],"h":[]},"Ve":{"a7":["Qk"]},"acr":{"au":[],"h":[]}}'))
var y=(function rtii(){var x=A.W
return{O:x("l<E>"),p:x("l<h>"),A:x("c6<a7<a6>>"),P:x("a5<q,@>"),N:x("q"),b:x("dU<q?>"),q:x("Hb"),z:x("@"),g:x("G<@>?"),h:x("a5<q,@>?"),H:x("~")}})();(function constants(){var x=a.makeConstList
C.nL=new A.aT(220,30)
C.QC=new A.ci(C.nL,C.nL,C.nL,C.nL)
C.LP=new A.aT(180,14)
C.QK=new A.ci(B.V,B.V,C.LP,C.LP)
C.Tv=new A.E(1,0.10980392156862745,0.1803921568627451,0.054901960784313725,B.j)
C.Ue=new A.E(1,0.047058823529411764,0.0784313725490196,0.023529411764705882,B.j)
C.a7P=x([C.Tv,C.Ue],y.O)
C.a29=new A.eZ(B.e0,B.dC,B.aW,C.a7P,null,null)
C.R3=new A.ak(null,null,null,C.QK,null,C.a29,B.u)
C.WE=new A.a8(0,0,0,26)
C.Xs=new A.a8(26,0,26,0)
C.PB=new A.f3(0,0.55)
C.Ug=new A.E(0.25098039215686274,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.a7N=x([C.Ug,B.pY],y.O)
C.alk=new A.lo(C.PB,0.85,B.aW,null,0,C.a7N,B.Cg,null)
C.R5=new A.ak(null,null,null,null,null,C.alk,B.u)
C.VE=new A.wP(C.R5,B.dH,null,null)
C.a0O=new A.fH(!0,C.VE,null)
C.Uo=new A.E(1,0.17254901960784313,0.25882352941176473,0.0784313725490196,B.j)
C.a33=x([C.Uo,B.xQ],y.O)
C.a23=new A.eZ(B.e0,B.dC,B.aW,C.a33,null,null)
C.Uh=new A.E(0.3333333333333333,0.5686274509803921,0.9568627450980393,0.13725490196078433,B.j)
C.Rg=new A.eK(2,B.dD,C.Uh,B.p,26)
C.acQ=x([C.Rg],A.W("l<eK>"))
C.ay6=new A.a3("Przeci\u0105gnij palcem, \u017ceby zobaczy\u0107 str\xf3j z ka\u017cdej strony. Dotknij kart\u0119 stroju, \u017ceby go przymierzy\u0107.",null,B.vT,B.az,null,null,null,null,null)
C.ayA=new A.a3("Nie uda\u0142o si\u0119 pobra\u0107 stroj\xf3w. Sprawd\u017a po\u0142\u0105czenie.",null,B.U,B.az,null,null,null,null,null)
C.ayW=new A.a3("Moderator: skiny za darmo \xb7 sklep TRAZK\xd3W widzisz i kupujesz tak jak wszyscy.",null,B.vT,null,null,null,null,null,null)
C.azj=new A.a3("Skiny jako ca\u0142e stroje. Przymierz na podium, kupiony zak\u0142adasz od razu.",null,B.vV,null,null,null,null,null,null)
C.azG=new A.a3("Ubierz TRAZKA",null,null,null,null,null,null,null,null)
C.aD_=new A.dU("trazen-podium",A.W("dU<q>"))})()};
(a=>{a["BRD4QtdPuAFOFFVUd0CApGmsO/8="]=a.current})($__dart_deferred_initializers__);
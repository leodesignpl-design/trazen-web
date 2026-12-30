((a,b)=>{a[b]=a[b]||{}})(self,"$__dart_deferred_initializers__")
$__dart_deferred_initializers__.current=function(a,b,c,$){var J,A,C,B={
bGP(d,e,f,g,h){var x=null,w=Math.max(0,e*2-1),v=g===C.bp
v=v?C.ok:x
return new A.tO(new A.a4b(new B.auU(d,h),w,!0,!0,!0,new B.auV(),x),f,g,!1,x,x,v,!1,x,x,e,C.aE,x,x,C.K,C.br,x)},
auU:function auU(d,e){this.a=d
this.b=e},
auV:function auV(){},
bMg(){return new B.Pt(null)},
Pt:function Pt(d){this.a=d},
afN:function afN(d){var _=this
_.d=d
_.e=null
_.f=!0
_.w=_.r=!1
_.c=_.a=null},
b4i:function b4i(d,e){this.a=d
this.b=e},
b4j:function b4j(d){this.a=d},
b4g:function b4g(d){this.a=d},
b4h:function b4h(d){this.a=d},
b4n:function b4n(d){this.a=d},
b4m:function b4m(d){this.a=d},
b4p:function b4p(){},
b4o:function b4o(d,e,f){this.a=d
this.b=e
this.c=f},
b4l:function b4l(d,e){this.a=d
this.b=e},
b4k:function b4k(d,e){this.a=d
this.b=e},
b4q:function b4q(d,e){this.a=d
this.b=e},
Qa:function Qa(d,e){this.c=d
this.a=e}},D
J=c[1]
A=c[0]
C=c[2]
B=a.updateHolder(c[3],B)
D=c[4]
B.Pt.prototype={
aq(){return new B.afN(D.a7j)}}
B.afN.prototype={
aH(){this.aW()
this.kR()},
kR(){var x=0,w=A.y(y.v),v,u=2,t=[],s=this,r,q,p
var $async$kR=A.z(function(d,e){if(d===1){t.push(e)
x=u}for(;;)switch(x){case 0:u=4
x=7
return A.o($.d5().hC("GET","/api/shop"),$async$kR)
case 7:r=e
if(s.c==null){x=1
break}s.N(new B.b4i(s,r))
u=2
x=6
break
case 4:u=3
p=t.pop()
if(s.c!=null)s.N(new B.b4j(s))
x=6
break
case 3:x=2
break
case 6:case 1:return A.w(v,w)
case 2:return A.v(t.at(-1),w)}})
return A.x($async$kR,w)},
gaMZ(){var x,w
for(x=J.am(this.d);x.p();){w=x.gJ()
if(J.e(w.h(0,"id"),this.e))return w}return A.xs(this.d)},
x4(d){return this.azi(d)},
azi(d){var x=0,w=A.y(y.v),v=1,u=[],t=[],s=this,r,q,p,o
var $async$x4=A.z(function(e,f){if(e===1){u.push(f)
x=v}for(;;)switch(x){case 0:p=s.c.az(y.q).f
s.N(new B.b4g(s))
v=3
x=6
return A.o($.d5().fS("POST","/api/shop/skin",A.ae(["skinId",d.h(0,"id")],y.w,y.b)),$async$x4)
case 6:x=7
return A.o(A.nG(),$async$x4)
case 7:x=8
return A.o(s.kR(),$async$x4)
case 8:p.fl(A.fQ(null,null,null,null,null,C.K,null,A.a0("Str\xf3j "+A.l(d.h(0,"name"))+" za\u0142o\u017cony.",null,null,null,null,null,null),null,C.aX,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 3:v=2
o=u.pop()
r=A.a1(o)
p.fl(A.fQ(null,null,null,null,null,C.K,null,A.a0(A.l(r),null,null,null,null,null,null),null,C.aX,null,null,null,null,null,null,null,null,null,null))
t.push(5)
x=4
break
case 2:t=[1]
case 4:v=1
if(s.c!=null)s.N(new B.b4h(s))
x=t.pop()
break
case 5:return A.w(null,w)
case 1:return A.v(u.at(-1),w)}})
return A.x($async$x4,w)},
SC(d,e){var x,w=A.bD(d.h(0,"price")),v=w==null?null:C.d.ai(w)
if(v==null)v=0
if(v===0)return"Za darmo"
if(e){w=A.bD(d.h(0,"pricePremium"))
w=w==null?null:C.d.ai(w)
x=w==null?v:w}else x=v
return""+x+" TRAZK\xd3W"},
P(d){var x,w,v,u,t,s,r,q,p,o,n=this,m=null,l=$.f6(),k=l.a,j=A.aF(k==null?m:J.r(k,"character"))
l=l.a
x=J.e(l==null?m:J.r(l,"premium"),!0)
w=n.gaMZ()
l=w==null
v=J.e(l?m:w.h(0,"equipped"),!0)
u=J.e(l?m:w.h(0,"owned"),!0)
k=A.lj(D.at2)
t=y.u
s=A.b([A.cy(new A.be(D.U1,new A.zF(j,n.e,!1,m,new A.eK(j,y.l)),m),1),D.afw],t)
if(n.f)s.push(D.afv)
else if(n.r||J.hj(n.d))s.push(new A.be(D.U5,A.bE(A.b([D.asl,C.ab,A.h0(C.eW,new B.b4n(n),m)],t),C.t,C.n,C.o),m))
else{r=A.eg(B.bGP(new B.b4o(n,w,x),J.bh(n.d),C.ho,C.aU,new B.b4p()),118,m)
q=A.fn(C.u,C.ac,C.au,C.i,m,C.ls,new A.cl(A.b5(16),C.r),m)
p=l||v||n.w?m:new B.b4q(n,w)
if(v)l="Ten str\xf3j jest za\u0142o\u017cony"
else if(u){o="Za\u0142\xf3\u017c str\xf3j "+A.l(l?m:w.h(0,"name"))
l=o}else{w.toString
l="Kup i za\u0142\xf3\u017c za "+n.SC(w,x)}C.c.M(s,A.b([r,new A.be(C.xl,A.eg(A.h0(A.a0(l,m,m,m,C.eV,m,m),p,q),m,1/0),m)],t))}return A.hR(k,A.bE(s,C.t,C.n,C.o),m)}}
B.Qa.prototype={
P(d){var x=null
return A.bG(x,x,C.q,x,x,new A.bi(A.bT(this.c),x,A.fi(D.RN,1),x,x,x,C.bO),x,22,x,x,x,x,22)}}
var z=a.updateTypes([])
B.auU.prototype={
$2(d,e){var x=C.b.a_(e,2)
if((e&1)===0)return this.a.$2(d,x)
return this.b.$2(d,x)},
$S:877}
B.auV.prototype={
$2(d,e){return(e&1)===0?C.b.a_(e,2):null},
$S:878}
B.b4i.prototype={
$0(){var x=this.a,w=y.d.a(this.b.h(0,"skins"))
if(w==null)w=[]
x.d=J.dJ(w,y.y)
if(x.e==null){w=$.f6().a
x.e=A.aF(w==null?null:J.r(w,"skin"))}x.r=x.f=!1},
$S:0}
B.b4j.prototype={
$0(){var x=this.a
x.f=!1
x.r=!0},
$S:0}
B.b4g.prototype={
$0(){return this.a.w=!0},
$S:0}
B.b4h.prototype={
$0(){return this.a.w=!1},
$S:0}
B.b4n.prototype={
$0(){var x=this.a
x.N(new B.b4m(x))
x.kR()},
$S:0}
B.b4m.prototype={
$0(){return this.a.f=!0},
$S:0}
B.b4p.prototype={
$2(d,e){return C.be},
$S:879}
B.b4o.prototype={
$2(d,e){var x,w,v,u,t,s,r,q=null,p="equipped",o=this.a,n=J.r(o.d,e),m=A.buY(n.h(0,"id")),l=n.h(0,"id"),k=this.b,j=J.e(l,k==null?q:k.h(0,"id"))
l=A.l(n.h(0,"name"))
k=this.c
x=o.SC(n,k)
w=A.b5(18)
v=A.b5(18)
u=A.fi(j?C.u:C.C,2)
t=y.u
s=A.b([new B.Qa(m.b,q),C.fS,new B.Qa(m.c,q)],t)
if(m.e)C.c.M(s,A.b([C.fS,D.XZ],t))
s=A.by(s,C.t,C.n,C.o,0,q)
r=A.aF(n.h(0,"name"))
r=A.a0(r==null?"Str\xf3j":r,2,C.aN,q,C.bu,q,q)
if(J.e(n.h(0,p),!0))k="Za\u0142o\u017cony"
else k=J.e(n.h(0,"owned"),!0)?"Masz ten str\xf3j":o.SC(n,k)
return A.c2(q,!0,q,A.ho(!1,w,!0,A.bG(q,A.bE(A.b([s,C.aR,r,C.ib,A.a0(k,q,q,q,A.e9(q,q,J.e(n.h(0,p),!0)?C.u:C.aj,q,q,q,q,q,q,q,q,12,q,q,C.aL,q,q,!0,q,q,q,q,q,q,q,q),q,q)],t),C.W,C.n,C.o),C.q,q,q,new A.bi(C.ac,q,u,v,q,q,C.O),q,q,q,C.xi,q,q,118),q,!0,q,q,q,q,q,q,q,q,new B.b4l(o,n),q,q,q,q,q,q,q),!1,q,q,q,!1,q,q,q,q,q,q,q,q,"Przymierz str\xf3j "+l+", "+x,q,q,q,q,q,q,q,q,q,q,q,q,q,q,q,q,q,q,j,q,q,q,q,q,q,q)},
$S:880}
B.b4l.prototype={
$0(){var x=this.a
return x.N(new B.b4k(x,this.b))},
$S:0}
B.b4k.prototype={
$0(){return this.a.e=A.aF(this.b.h(0,"id"))},
$S:0}
B.b4q.prototype={
$0(){return this.a.x4(this.b)},
$S:0};(function inheritance(){var x=a.inheritMany,w=a.inherit
x(A.Ip,[B.auU,B.auV,B.b4p,B.b4o])
w(B.Pt,A.a3)
w(B.afN,A.af)
x(A.Io,[B.b4i,B.b4j,B.b4g,B.b4h,B.b4n,B.b4m,B.b4l,B.b4k,B.b4q])
w(B.Qa,A.aC)})()
A.bpV(b.typeUniverse,JSON.parse('{"Pt":{"a3":[],"i":[]},"afN":{"af":["Pt"]},"Qa":{"aC":[],"i":[]}}'))
var y={u:A.U("k<i>"),y:A.U("a6<t,@>"),w:A.U("t"),l:A.U("eK<t?>"),q:A.U("Gm"),b:A.U("@"),d:A.U("D<@>?"),v:A.U("~")};(function constants(){var x=a.makeConstList
D.RN=new A.L(0.23921568627450981,1,1,1,C.h)
D.U1=new A.ai(16,8,16,12)
D.U5=new A.ai(20,0,20,24)
D.XZ=new A.cv(C.hB,18,C.aj,null,null,null)
D.a7j=x([],A.U("k<a6<t,@>>"))
D.Uf=new A.ai(24,24,24,24)
D.afv=new A.be(D.Uf,C.w3,null)
D.at9=new A.az("Przeci\u0105gnij palcem, \u017ceby obr\xf3ci\u0107 TRAZKA. Dotknij str\xf3j, \u017ceby go przymierzy\u0107.",null,C.Q,C.aS,null,null,null,null,null)
D.afw=new A.be(C.xk,D.at9,null)
D.asl=new A.az("Nie uda\u0142o si\u0119 pobra\u0107 stroj\xf3w. Sprawd\u017a po\u0142\u0105czenie.",null,C.Q,C.aS,null,null,null,null,null)
D.at2=new A.az("Ubierz TRAZKA",null,null,null,null,null,null,null,null)})()};
(a=>{a["4Jmb3HCWwxXe1fxt3zg6yYdVCF0="]=a.current})($__dart_deferred_initializers__);
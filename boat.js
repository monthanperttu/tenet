/* Tenet, JPK 10.30. Units are metres.
   s = distance aft of the bow, y = height above the waterline, z = starboard.
   World x points forward: x = 5.2 - s. */
{
const T=THREE,$=i=>document.getElementById(i),X=s=>5.2-s,V=(s,y,z)=>new T.Vector3(X(s),y,z),rad=d=>d*Math.PI/180;
// ---------- smooth interpolation through measured points (monotone cubic) ----------
function curve(p){const n=p.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]);
 m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,a=t*t,b=a*t;
 return(2*b-3*a+1)*p[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*p[i+1][1]+(b-a)*h*m[i+1]}}
// ---------- hull lines: deck plan and profile traced from the JPK drawings ----------
const LOA=10.313;
const beam=curve([[0,.012],[.01,.038],[.03,.066],[.06,.096],[.1,.127],[.2,.191],[.39,.297],[.6,.404],[.79,.492],[1.18,.658],[1.58,.811],[1.97,.942],[2.36,1.056],[2.76,1.153],[3.15,1.232],[3.55,1.3],[3.94,1.36],[4.34,1.41],[4.73,1.455],[5.12,1.495],[5.52,1.528],[5.91,1.562],[6.31,1.586],[6.7,1.603],[7.1,1.612],[7.49,1.616],[7.88,1.614],[8.28,1.607],[8.67,1.59],[9.07,1.569],[9.46,1.547],[9.86,1.513],[10.313,1.487]]); // forward of 3.2 m fitted to the owner's two photos from under the bow, 1 January 2027
const sheer=curve([[0,1.204],[1.5,1.197],[3.3,1.17],[4.6,1.157],[5.3,1.143],[6.1,1.114],[7,1.086],[7.8,1.057],[8.5,1.03],[9.1,1],[9.7,.97],[10.313,.95]]);
const chineY=curve([[0,.41],[2.4,.386],[4.6,.386],[5.5,.4],[7.1,.414],[8.4,.457],[9.1,.486],[9.7,.51],[10.313,.53]]);
const chineK=curve([[0,.72],[.3,.76],[.6,.8],[1.2,.87],[2,.93],[3,.975],[5,.985],[10.313,.985]]);
const keelY=curve([[0,.95],[.02,.72],[.06,.5],[.11,.35],[.17,.25],[.265,.17],[.45,.078],[.8,-.035],[1.2,-.13],[2.5,-.265],[4.2,-.365],[5.2,-.38],[6.4,-.368],[7.6,-.29],[8.6,-.155],[9.42,0],[10.313,.14]]);
const fat=curve([[0,1.45],[.4,1.34],[.7,1.26],[1.1,1.24],[1.5,1.25],[1.9,1.3],[2.3,1.36],[2.7,1.46],[3.1,1.6],[3.8,1.85],[5,2.06],[7.5,2.18],[8.8,2],[10.313,1.65]]);
const foot=curve([[0,2],[.3,1.73],[.36,1.355],[.45,1],[.6,.89],[.8,.87],[1.04,.84],[1.43,1.02],[1.83,1.7],[2.4,3],[10.313,3]]); // how round the keel line is forward, from the same photos
const rake=(s,y)=>s-Math.max(0,(s-8.8)/1.513)*.075*(y-.14)/.81; // transom leans forward at the top
const NT=7,NB=18,range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
function section(s){const b=beam(s),ys=sheer(s),k=keelY(s),yc=Math.max(chineY(s),k+.3*(ys-k)),bc=b*chineK(s),n=fat(s),e=foot(s),w0=Math.min(1,Math.max(0,(s-1.6)/1.4)),w=w0*w0*(3-2*w0),o=[];
 for(let i=0;i<=NT;i++){const t=i/NT;o.push([b+(bc-b)*t+.022*Math.min(1,s/2.5)*Math.sin(Math.PI*t),ys+(yc-ys)*t])}
 for(let i=1;i<=NB;i++){const a=i/NB*Math.PI/2;const u=Math.cos(a)**2,zh=Math.sqrt(((u+e)**2-e*e)/((1+e)**2-e*e)),zs=Math.pow(Math.cos(a),2/n),ys2=1-Math.pow(Math.sin(a),2/n);o.push([bc*(zh+(zs-zh)*w),k+(yc-k)*(u+(ys2-u)*w)])}
 o[o.length-1][0]=0;return o}
const hullY=(s,z)=>{const q=section(s);for(let i=q.length-1;i>0;i--)if(z>=q[i][0]&&z<=q[i-1][0])return q[i][1]+(q[i-1][1]-q[i][1])*(z-q[i][0])/Math.max(1e-6,q[i-1][0]-q[i][0]);return q[NT][1]};
// tank lying against the hull; its top is raised until it holds the stated litres
function tank(sa,sb,za,zb,litres,sd){const ss=range(sa,sb,8),zs=range(0,1,10),zo=s=>Math.min(zb,beam(s)*.955),bot=(s,z)=>hullY(s,z)+.035,vol=y=>{let v=0;for(const s of range(sa,sb,16).slice(1)){const w=(zo(s)-za)/20;for(let i=0;i<20;i++)v+=Math.max(0,y-bot(s,za+w*(i+.5)))*w*(sb-sa)/16}return v*1000};
 let lo=-.4,hi=1.2;for(let i=0;i<40;i++){const m=(lo+hi)/2;vol(m)<litres?lo=m:hi=m}const y=hi,rows=ss.map(s=>{const a=zs.map(k=>{const z=za+(zo(s)-za)*k;return V(s,Math.min(y,bot(s,z)),z*sd)});return[...a,...zs.slice().reverse().map(k=>V(s,y,(za+(zo(s)-za)*k)*sd)),a[0].clone()]}),g=grid(rows),n=rows[0].length,ix=[...g.index.array];
 for(const[b,f]of[[0,0],[8*n,1]])for(let i=0;i<10;i++){const A=b+i,B=b+i+1,C=b+20-i,D=b+21-i;f?ix.push(A,B,D,B,C,D):ix.push(A,D,B,B,D,C)}g.setIndex(ix);const h=g.toNonIndexed();h.computeVertexNormals();return{g:h,y}}
function grid(rows,uv,flip){const nr=rows.length,nc=rows[0].length,p=[],u=[],ix=[];rows.forEach((r,i)=>r.forEach((v,j)=>{p.push(v.x,v.y,v.z);const q=uv?uv(v,i/(nr-1),j/(nc-1)):[j/(nc-1),i/(nr-1)];u.push(q[0],q[1])}));
 for(let i=0;i<nr-1;i++)for(let j=0;j<nc-1;j++){const a=i*nc+j,b=a+1,c=a+nc,d=c+1;flip?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
// ---------- scene ----------
const stage=$('stage'),scene=new T.Scene(),ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));stage.prepend(ren.domElement);ren.domElement.setAttribute('aria-label','3D model of Tenet. Drag to rotate, scroll or pinch to zoom.');
const cam=new T.PerspectiveCamera(32,1,.1,400),ctl=new T.OrbitControls(cam,ren.domElement);ctl.enableDamping=true;ctl.minDistance=1.5;ctl.maxDistance=70;
const hemi=new T.HemisphereLight(0xffffff,0x8a8a9a,.72),sun=new T.DirectionalLight(0xfff4e8,.95),fill=new T.DirectionalLight(0xdfe4ff,.28);sun.position.set(9,19,-15);fill.position.set(-10,4,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0015;sun.shadow.normalBias=.06;Object.assign(sun.shadow.camera,{left:-11,right:11,top:13,bottom:-9,near:1,far:50});scene.add(hemi,sun,fill);
const boat=new T.Group();scene.add(boat);
const G={};for(const k of['hull','deck','rig','sails','gear','under','inside','dims','crew','wire','safe','plumb'])boat.add(G[k]=Object.assign(new T.Group(),{name:k}));
const M=(c,r=.5,m=0,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const mWhite=M('#f3f3f4',.45,0,{side:T.DoubleSide}),mDeck=M('#ececed',.8,0,{side:T.DoubleSide}),mBlack=M('#17181b',.4),mSteel=M('#c4c8ce',.28,.7),mGlass=M('#1b1d24',.12,.2),mGrey=M('#9a9ca6',.7),mFoil=M('#e2f500',.5,0,{side:T.DoubleSide,emissive:'#8fae00',emissiveIntensity:.45}),mRope=M('#b3475a',.8);
function add(g,geo,mat,name,sh=1){const m=new T.Mesh(geo,mat);m.name=name||'';m.castShadow=!!sh&&mat!==mDeck;m.receiveShadow=true;g.add(m);return m}
function tube(g,pts,r,mat,name,closed,ten=.15){const c=pts.length>2?new T.CatmullRomCurve3(pts,!!closed,'catmullrom',ten):new T.LineCurve3(pts[0],pts[1]);return add(g,new T.TubeGeometry(c,pts.length>2?pts.length*7:1,r,8,!!closed),mat,name)}
function box(g,s,y,z,l,h,w,mat,name){const m=add(g,new T.BoxGeometry(l,h,w),mat,name);m.position.copy(V(s,y,z));return m}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
// lettering on the boat as outlines, 1000 units to a capital's height: [width, path]. The DK& mark is traced from the owner's photo
const LET={"DK&":[957,"M32 1000C9 1000 7 999 2 994C-4 986 1 979 27 957C43 944 46 935 47 901C47 891 48 879 48 876C50 843 53 604 51 596C49 589 44 582 28 566C7 546 4 542 6 536C8 528 14 526 43 527C69 528 78 528 126 527C223 526 228 526 232 533C237 540 234 547 223 557C187 587 188 586 188 642C188 661 187 678 187 681C184 696 185 730 188 733C198 741 206 735 233 701C241 692 242 691 261 671C268 663 277 654 280 650C283 646 289 638 294 634C317 612 318 604 302 577C298 570 294 564 294 564C294 563 291 559 288 555C279 542 278 536 285 530C291 525 293 525 325 525C341 525 357 524 361 524C364 524 373 524 381 525C389 525 401 525 408 524C421 523 428 523 447 524C480 526 482 539 452 556C449 559 439 565 432 571C424 577 413 585 407 589C366 615 354 626 334 650C328 657 320 667 315 671C296 691 296 700 315 728C317 733 322 740 324 745C330 756 339 772 349 788C357 799 369 821 373 829C374 831 377 836 380 840C382 845 386 852 389 856C391 860 395 866 397 870C399 874 403 880 405 883C425 920 439 939 457 955C475 970 480 979 471 986C467 989 464 990 420 990C396 990 373 991 364 992C328 995 317 989 301 959C300 956 296 949 293 944C290 939 285 931 283 926C280 922 275 914 271 908C264 898 262 894 254 879C251 874 246 865 243 860C239 855 235 849 233 845C231 842 228 837 226 833C224 830 220 823 217 818C200 786 184 779 185 805C185 811 185 828 184 843C179 935 179 935 209 963C229 980 231 989 218 993C212 995 138 998 103 998C94 998 83 998 75 999C57 1000 56 1001 32 1000ZM589 988C551 982 506 953 496 927C488 904 491 848 501 832C516 808 535 792 564 777C586 765 588 760 578 745C551 708 543 688 543 653C543 617 548 598 564 580C566 577 571 572 574 568C596 537 632 518 671 516C722 514 747 520 774 542C804 567 811 584 808 622C807 643 805 649 792 663C788 667 784 672 782 674C772 686 756 700 741 709C715 724 714 728 731 748C742 761 754 773 766 785C772 790 780 798 784 803C809 831 825 829 836 796C843 775 837 762 808 729C787 705 793 695 826 699C843 701 849 701 860 699C865 698 874 698 886 698C897 698 909 697 915 696C930 694 939 696 945 701C956 710 951 717 921 745C916 749 911 755 908 759C905 763 900 770 897 774C887 785 885 788 871 812C863 824 855 836 853 838C839 854 841 862 859 877C871 886 879 889 891 890C911 891 920 885 933 861C939 851 953 852 957 864C960 872 957 899 952 911C950 915 947 922 945 928C934 957 912 974 877 982C844 988 815 982 786 961C759 941 751 940 730 956C692 984 678 988 627 989C604 989 594 989 589 988ZM676 936C693 933 717 919 719 911C720 904 708 887 690 868C685 863 678 856 675 852C671 849 662 839 655 830C637 810 631 804 625 800C600 782 577 826 585 879C591 916 633 942 676 936ZM696 695C710 690 729 656 732 630C740 569 704 533 661 559C640 571 636 600 648 646C651 658 653 662 668 679C682 695 687 698 696 695ZM487 588C475 583 477 576 495 562C509 550 516 543 526 526C545 494 543 481 518 467C485 448 475 425 486 390C496 358 535 346 575 362C610 377 623 433 603 484C599 492 595 502 594 506C591 513 585 521 576 530C573 533 568 538 564 542C550 560 539 569 518 581C502 589 494 591 487 588ZM28 479C4 476 -1 465 16 450C27 439 46 419 48 415C51 411 52 380 51 360C51 354 51 304 51 249C52 44 55 65 21 34C-6 9 -4 -1 30 1C38 2 47 2 57 1C67 1 75 0 83 1C89 1 99 2 105 2C112 2 126 2 137 2C149 2 171 2 187 2C214 1 220 2 240 4C301 9 314 11 346 23C391 38 424 65 448 107C458 122 458 123 467 155C478 194 479 202 477 246C476 279 467 321 457 340C455 344 451 350 449 355C429 393 400 423 365 441C361 443 353 447 346 451C328 460 313 465 298 467C294 468 285 470 276 471C250 476 239 477 219 476C206 475 200 475 193 476C187 477 159 477 127 477C96 478 66 478 61 479C51 480 36 479 28 479ZM222 439C261 433 281 419 301 383C322 345 327 306 326 216C324 155 321 132 314 115C311 110 308 102 306 98C294 69 267 47 235 41C211 36 196 38 190 48C187 53 186 113 189 302C190 374 190 396 189 408C187 421 188 423 189 427C193 438 204 442 222 439Z"],
"Member of":[6338,"M87 0H226V-545C226 -613 224 -708 222 -799C256 -695 288 -600 308 -545L510 0H626L826 -545C847 -602 879 -704 914 -813C912 -718 910 -616 910 -545V0H1049V-1000H849L639 -414C622 -363 591 -268 569 -199C548 -268 516 -363 499 -414L286 -1000H87ZM1499 16C1651 16 1771 -79 1796 -215H1667C1648 -148 1589 -102 1501 -102C1383 -102 1315 -189 1311 -316H1806V-354C1806 -573 1683 -725 1492 -725C1308 -725 1178 -569 1178 -353C1178 -139 1299 16 1499 16ZM1312 -423C1324 -536 1392 -607 1493 -607C1595 -607 1664 -536 1675 -423ZM1922 0H2057V-428C2057 -540 2127 -599 2205 -599C2282 -599 2337 -545 2337 -464V0H2470V-443C2470 -534 2525 -599 2615 -599C2688 -599 2751 -556 2751 -454V0H2886V-466C2886 -637 2786 -723 2661 -723C2562 -723 2484 -668 2448 -592C2420 -668 2346 -723 2254 -723C2170 -723 2094 -677 2053 -590V-709H1922ZM3379 14C3555 14 3671 -135 3671 -354C3671 -573 3554 -723 3380 -723C3292 -723 3217 -685 3173 -606H3172V-1000H3037V0H3169V-108H3171C3216 -26 3291 14 3379 14ZM3352 -108C3237 -108 3163 -205 3163 -354C3163 -503 3237 -601 3352 -601C3460 -601 3535 -515 3535 -354C3535 -195 3460 -108 3352 -108ZM4077 16C4230 16 4350 -79 4374 -215H4245C4226 -148 4167 -102 4079 -102C3961 -102 3894 -189 3889 -316H4385V-354C4385 -573 4261 -725 4070 -725C3887 -725 3757 -569 3757 -353C3757 -139 3878 16 4077 16ZM3891 -423C3902 -536 3970 -607 4072 -607C4174 -607 4242 -536 4253 -423ZM4501 0H4635V-419C4635 -534 4697 -589 4773 -589C4804 -589 4834 -584 4844 -582V-714C4833 -715 4815 -717 4795 -717C4709 -717 4657 -671 4632 -594H4629V-709H4501ZM5544 16C5737 16 5866 -135 5866 -353C5866 -572 5737 -725 5544 -725C5352 -725 5222 -572 5222 -353C5222 -135 5352 16 5544 16ZM5544 -106C5429 -106 5358 -202 5358 -353C5358 -505 5430 -603 5544 -603C5659 -603 5731 -505 5731 -353C5731 -203 5660 -106 5544 -106ZM6312 -709H6175V-801C6175 -860 6196 -883 6253 -883H6312V-1000H6232C6111 -1000 6040 -935 6040 -823V-709H5920V-592H6040V0H6175V-592H6312Z"],
"NoA Family":[6656,"M87 0H228V-541C228 -585 228 -672 223 -789C286 -675 338 -585 365 -540L689 0H847V-1000H705V-405C705 -368 706 -283 709 -211C671 -282 629 -358 606 -395L244 -1000H87ZM1299 16C1491 16 1621 -135 1621 -353C1621 -572 1491 -725 1299 -725C1106 -725 976 -572 976 -353C976 -135 1106 16 1299 16ZM1299 -106C1183 -106 1113 -202 1113 -353C1113 -505 1184 -603 1299 -603C1414 -603 1485 -505 1485 -353C1485 -203 1414 -106 1299 -106ZM1674 0H1825L1911 -260H2295L2379 0H2532L2190 -1000H2019ZM1954 -387 2013 -564C2040 -646 2067 -734 2105 -864C2143 -734 2170 -646 2196 -564L2253 -387ZM2941 0H3083V-441H3523V-570H3083V-869H3560V-1000H2941ZM3871 11C3987 11 4042 -44 4070 -101H4073V0H4206V-486C4206 -630 4104 -723 3938 -723C3770 -723 3661 -628 3655 -493H3787C3792 -558 3850 -607 3936 -607C4022 -607 4072 -557 4072 -489V-483C4072 -431 4030 -432 3904 -416C3767 -399 3638 -364 3638 -203C3638 -61 3738 11 3871 11ZM3899 -103C3820 -103 3772 -139 3772 -200C3772 -272 3838 -299 3912 -311C3983 -321 4054 -333 4073 -348V-265C4073 -178 4017 -103 3899 -103ZM4357 0H4492V-428C4492 -540 4562 -599 4640 -599C4717 -599 4772 -545 4772 -464V0H4905V-443C4905 -534 4960 -599 5050 -599C5123 -599 5185 -556 5185 -454V0H5321V-466C5321 -637 5221 -723 5096 -723C4997 -723 4919 -668 4883 -592C4855 -668 4781 -723 4689 -723C4605 -723 4529 -677 4488 -590V-709H4357ZM5472 0H5607V-709H5472ZM5539 -831C5587 -831 5625 -869 5625 -917C5625 -966 5587 -1005 5539 -1005C5492 -1005 5455 -966 5455 -917C5455 -869 5492 -831 5539 -831ZM5893 -1000H5759V0H5893ZM6054 281H6139C6230 281 6297 227 6334 124L6640 -709H6498L6366 -320C6348 -267 6331 -214 6314 -161C6297 -214 6281 -267 6263 -320L6128 -709H5984L6244 -5L6214 79C6193 137 6169 161 6127 161H6054Z"],
"J 1030":[3931,"M335 14C511 14 628 -95 628 -289V-1000H486V-290C486 -177 426 -115 334 -115C242 -115 182 -177 182 -290V-349H45V-291C45 -95 161 14 335 14ZM1420 -1000H1287L1050 -836V-694L1282 -854H1283V0H1420ZM1915 16C2135 16 2272 -184 2272 -499C2272 -816 2135 -1016 1915 -1016C1695 -1016 1558 -816 1558 -499C1558 -184 1695 16 1915 16ZM1915 -111C1777 -111 1692 -258 1692 -499C1692 -742 1777 -889 1915 -889C2053 -889 2138 -742 2138 -499C2138 -258 2053 -111 1915 -111ZM2722 16C2919 16 3062 -107 3062 -282C3062 -400 2984 -496 2859 -516V-518C2965 -549 3033 -631 3033 -736C3033 -899 2898 -1016 2717 -1016C2528 -1016 2399 -887 2399 -706H2535C2535 -822 2605 -893 2717 -893C2826 -893 2898 -828 2898 -725C2898 -632 2821 -572 2705 -572H2626V-451H2705C2835 -451 2923 -385 2923 -286C2923 -178 2840 -108 2720 -108C2594 -108 2519 -187 2519 -319H2379C2379 -126 2513 16 2722 16ZM3523 16C3743 16 3879 -184 3879 -499C3879 -816 3743 -1016 3523 -1016C3303 -1016 3166 -816 3166 -499C3166 -184 3303 16 3523 16ZM3523 -111C3384 -111 3299 -258 3299 -499C3299 -742 3384 -889 3523 -889C3660 -889 3745 -742 3745 -499C3745 -258 3660 -111 3523 -111Z"],
"dka.io":[3439,"M335 14C423 14 498 -26 543 -108H544V0H676V-1000H542V-606H541C497 -685 421 -723 334 -723C160 -723 43 -573 43 -354C43 -135 159 14 335 14ZM362 -108C254 -108 179 -195 179 -354C179 -515 254 -601 362 -601C477 -601 551 -503 551 -354C551 -205 477 -108 362 -108ZM828 0H963V-249L1031 -319L1273 0H1438L1134 -404L1419 -709H1252L965 -406H963V-1000H828ZM1714 11C1831 11 1885 -44 1913 -101H1916V0H2049V-486C2049 -630 1947 -723 1781 -723C1613 -723 1504 -628 1498 -493H1630C1635 -558 1693 -607 1779 -607C1865 -607 1915 -557 1915 -489V-483C1915 -431 1873 -432 1747 -416C1610 -399 1481 -364 1481 -203C1481 -61 1581 11 1714 11ZM1742 -103C1663 -103 1615 -139 1615 -200C1615 -272 1681 -299 1755 -311C1826 -321 1897 -333 1916 -348V-265C1916 -178 1860 -103 1742 -103ZM2273 11C2323 11 2362 -30 2362 -83C2362 -135 2323 -177 2273 -177C2223 -177 2184 -135 2184 -83C2184 -30 2223 11 2273 11ZM2498 0H2633V-709H2498ZM2565 -831C2613 -831 2650 -869 2650 -917C2650 -966 2613 -1005 2565 -1005C2517 -1005 2480 -966 2480 -917C2480 -869 2517 -831 2565 -831ZM3074 16C3266 16 3396 -135 3396 -353C3396 -572 3266 -725 3074 -725C2881 -725 2751 -572 2751 -353C2751 -135 2881 16 3074 16ZM3074 -106C2958 -106 2888 -202 2888 -353C2888 -505 2959 -603 3074 -603C3189 -603 3260 -505 3260 -353C3260 -203 3189 -106 3074 -106Z"],
"thenorthalliance.com":[12159,"M400 -709H264V-902H129V-709H10V-592H129V-169C129 -55 189 0 316 0H400V-117H335C281 -117 264 -135 264 -187V-592H400ZM641 -408C641 -540 712 -596 804 -596C897 -596 951 -538 951 -424V0H1086V-442C1086 -627 981 -723 842 -723C755 -723 687 -684 641 -607V-1000H507V0H641ZM1525 16C1677 16 1797 -79 1822 -215H1693C1674 -148 1615 -102 1527 -102C1409 -102 1341 -189 1337 -316H1832V-354C1832 -573 1709 -725 1518 -725C1334 -725 1204 -569 1204 -353C1204 -139 1326 16 1525 16ZM1338 -423C1350 -536 1418 -607 1519 -607C1621 -607 1690 -536 1701 -423ZM2083 -408C2083 -540 2154 -596 2246 -596C2339 -596 2393 -538 2393 -424V0H2527V-442C2527 -627 2422 -723 2284 -723C2195 -723 2126 -683 2080 -602V-709H1948V0H2083ZM2969 16C3161 16 3291 -135 3291 -353C3291 -572 3161 -725 2969 -725C2776 -725 2646 -572 2646 -353C2646 -135 2776 16 2969 16ZM2969 -106C2853 -106 2782 -202 2782 -353C2782 -505 2854 -603 2969 -603C3083 -603 3155 -505 3155 -353C3155 -203 3084 -106 2969 -106ZM3410 0H3544V-419C3544 -534 3606 -589 3682 -589C3713 -589 3743 -584 3753 -582V-714C3742 -715 3724 -717 3704 -717C3618 -717 3566 -671 3541 -594H3539V-709H3410ZM4177 -709H4041V-902H3906V-709H3787V-592H3906V-169C3906 -55 3966 0 4093 0H4177V-117H4112C4058 -117 4041 -135 4041 -187V-592H4177ZM4418 -408C4418 -540 4489 -596 4581 -596C4674 -596 4728 -538 4728 -424V0H4863V-442C4863 -627 4758 -723 4619 -723C4532 -723 4464 -684 4418 -607V-1000H4284V0H4418ZM5220 11C5336 11 5391 -44 5419 -101H5421V0H5554V-486C5554 -630 5453 -723 5287 -723C5119 -723 5009 -628 5003 -493H5135C5140 -558 5199 -607 5285 -607C5370 -607 5421 -557 5421 -489V-483C5421 -431 5379 -432 5252 -416C5115 -399 4987 -364 4987 -203C4987 -61 5086 11 5220 11ZM5247 -103C5169 -103 5120 -139 5120 -200C5120 -272 5187 -299 5260 -311C5331 -321 5403 -333 5421 -348V-265C5421 -178 5366 -103 5247 -103ZM5840 -1000H5706V0H5840ZM6127 -1000H5992V0H6127ZM6278 0H6413V-709H6278ZM6345 -831C6393 -831 6431 -869 6431 -917C6431 -966 6393 -1005 6345 -1005C6297 -1005 6260 -966 6260 -917C6260 -869 6297 -831 6345 -831ZM6770 11C6886 11 6941 -44 6969 -101H6971V0H7104V-486C7104 -630 7003 -723 6837 -723C6668 -723 6559 -628 6553 -493H6685C6690 -558 6749 -607 6835 -607C6920 -607 6971 -557 6971 -489V-483C6971 -431 6929 -432 6802 -416C6665 -399 6537 -364 6537 -203C6537 -61 6636 11 6770 11ZM6797 -103C6719 -103 6670 -139 6670 -200C6670 -272 6737 -299 6810 -311C6881 -321 6953 -333 6971 -348V-265C6971 -178 6916 -103 6797 -103ZM7390 -408C7390 -540 7461 -596 7553 -596C7646 -596 7700 -538 7700 -424V0H7835V-442C7835 -627 7729 -723 7591 -723C7502 -723 7434 -683 7388 -602V-709H7256V0H7390ZM8275 16C8435 16 8554 -95 8569 -243H8433C8415 -160 8368 -106 8275 -106C8159 -106 8090 -203 8090 -353C8090 -505 8159 -603 8275 -603C8366 -603 8421 -546 8435 -466H8569C8553 -617 8435 -725 8275 -725C8083 -725 7953 -571 7953 -353C7953 -136 8082 16 8275 16ZM8971 16C9123 16 9243 -79 9268 -215H9138C9119 -148 9061 -102 8973 -102C8855 -102 8787 -189 8783 -316H9278V-354C9278 -573 9154 -725 8964 -725C8780 -725 8650 -569 8650 -353C8650 -139 8771 16 8971 16ZM8784 -423C8795 -536 8864 -607 8965 -607C9067 -607 9136 -536 9147 -423ZM9467 11C9517 11 9556 -30 9556 -83C9556 -135 9517 -177 9467 -177C9417 -177 9378 -135 9378 -83C9378 -30 9417 11 9467 11ZM9980 16C10141 16 10259 -95 10275 -243H10139C10121 -160 10073 -106 9981 -106C9864 -106 9795 -203 9795 -353C9795 -505 9865 -603 9981 -603C10072 -603 10127 -546 10141 -466H10275C10258 -617 10141 -725 9980 -725C9788 -725 9659 -571 9659 -353C9659 -136 9788 16 9980 16ZM10678 16C10871 16 11000 -135 11000 -353C11000 -572 10871 -725 10678 -725C10486 -725 10356 -572 10356 -353C10356 -135 10486 16 10678 16ZM10678 -106C10563 -106 10492 -202 10492 -353C10492 -505 10563 -603 10678 -603C10793 -603 10864 -505 10864 -353C10864 -203 10794 -106 10678 -106ZM11119 0H11254V-428C11254 -540 11324 -599 11403 -599C11479 -599 11535 -545 11535 -464V0H11667V-443C11667 -534 11723 -599 11813 -599C11885 -599 11948 -556 11948 -454V0H12083V-466C12083 -637 11983 -723 11858 -723C11759 -723 11681 -668 11645 -592C11617 -668 11543 -723 11451 -723C11367 -723 11292 -677 11250 -590V-709H11119Z"],
"@tenetsailracing":[9804,"M655 277C798 277 910 238 963 215L923 101C868 122 775 155 655 155C362 155 178 -41 178 -354C178 -667 362 -864 655 -864C933 -864 1112 -680 1112 -371C1112 -219 1065 -135 981 -135C933 -135 909 -166 909 -228V-669H795V-601H794C770 -643 712 -685 625 -685C472 -685 347 -553 347 -354C347 -174 451 -22 622 -22C722 -22 784 -76 807 -138H807C815 -93 854 -18 976 -18C1141 -18 1234 -150 1234 -376C1234 -743 998 -985 654 -985C298 -985 52 -728 52 -354C52 19 298 277 655 277ZM636 -141C531 -141 469 -217 469 -354C469 -492 531 -568 636 -568C740 -568 796 -491 796 -354C796 -218 740 -141 636 -141ZM1686 -709H1550V-902H1415V-709H1296V-592H1415V-169C1415 -55 1475 0 1602 0H1686V-117H1621C1567 -117 1550 -135 1550 -187V-592H1686ZM2080 16C2233 16 2353 -79 2378 -215H2248C2229 -148 2170 -102 2082 -102C1964 -102 1897 -189 1892 -316H2388V-354C2388 -573 2264 -725 2073 -725C1890 -725 1760 -569 1760 -353C1760 -139 1881 16 2080 16ZM1894 -423C1905 -536 1973 -607 2075 -607C2177 -607 2246 -536 2256 -423ZM2638 -408C2638 -540 2709 -596 2801 -596C2894 -596 2948 -538 2948 -424V0H3083V-442C3083 -627 2978 -723 2839 -723C2751 -723 2682 -683 2636 -602V-709H2504V0H2638ZM3522 16C3674 16 3794 -79 3819 -215H3690C3671 -148 3612 -102 3524 -102C3406 -102 3338 -189 3334 -316H3829V-354C3829 -573 3706 -725 3515 -725C3331 -725 3201 -569 3201 -353C3201 -139 3322 16 3522 16ZM3335 -423C3347 -536 3415 -607 3516 -607C3618 -607 3687 -536 3698 -423ZM4270 -709H4133V-902H3998V-709H3880V-592H3998V-169C3998 -55 4059 0 4185 0H4270V-117H4204C4151 -117 4133 -135 4133 -187V-592H4270ZM4626 17C4783 17 4897 -66 4897 -201C4897 -304 4837 -366 4706 -397L4591 -423C4531 -438 4494 -467 4494 -515C4494 -569 4543 -612 4619 -612C4699 -612 4751 -562 4753 -493H4881C4878 -636 4769 -724 4617 -724C4463 -724 4360 -638 4360 -512C4360 -407 4426 -339 4553 -309L4665 -283C4723 -270 4761 -242 4761 -193C4761 -137 4709 -96 4623 -96C4536 -96 4485 -139 4477 -215H4344C4354 -62 4471 17 4626 17ZM5221 11C5337 11 5392 -44 5420 -101H5423V0H5555V-486C5555 -630 5454 -723 5288 -723C5120 -723 5011 -628 5004 -493H5136C5141 -558 5200 -607 5286 -607C5372 -607 5422 -557 5422 -489V-483C5422 -431 5380 -432 5254 -416C5117 -399 4988 -364 4988 -203C4988 -61 5087 11 5221 11ZM5249 -103C5170 -103 5122 -139 5122 -200C5122 -272 5188 -299 5261 -311C5333 -321 5404 -333 5423 -348V-265C5423 -178 5367 -103 5249 -103ZM5707 0H5842V-709H5707ZM5774 -831C5822 -831 5859 -869 5859 -917C5859 -966 5822 -1005 5774 -1005C5726 -1005 5689 -966 5689 -917C5689 -869 5726 -831 5774 -831ZM6128 -1000H5993V0H6128ZM6280 0H6414V-419C6414 -534 6476 -589 6552 -589C6583 -589 6612 -584 6623 -582V-714C6612 -715 6594 -717 6573 -717C6488 -717 6436 -671 6411 -594H6408V-709H6280ZM6928 11C7044 11 7099 -44 7127 -101H7129V0H7262V-486C7262 -630 7161 -723 6995 -723C6827 -723 6718 -628 6711 -493H6843C6848 -558 6907 -607 6993 -607C7078 -607 7129 -557 7129 -489V-483C7129 -431 7087 -432 6961 -416C6823 -399 6695 -364 6695 -203C6695 -61 6794 11 6928 11ZM6955 -103C6877 -103 6829 -139 6829 -200C6829 -272 6895 -299 6968 -311C7040 -321 7111 -333 7129 -348V-265C7129 -178 7074 -103 6955 -103ZM7702 16C7863 16 7981 -95 7997 -243H7861C7843 -160 7795 -106 7703 -106C7586 -106 7517 -203 7517 -353C7517 -505 7587 -603 7703 -603C7794 -603 7849 -546 7863 -466H7997C7980 -617 7863 -725 7702 -725C7510 -725 7381 -571 7381 -353C7381 -136 7509 16 7702 16ZM8111 0H8245V-709H8111ZM8178 -831C8225 -831 8263 -869 8263 -917C8263 -966 8225 -1005 8178 -1005C8130 -1005 8093 -966 8093 -917C8093 -869 8130 -831 8178 -831ZM8532 -408C8532 -540 8602 -596 8694 -596C8787 -596 8841 -538 8841 -424V0H8976V-442C8976 -627 8871 -723 8732 -723C8644 -723 8575 -683 8529 -602V-709H8397V0H8532ZM9422 290C9591 290 9728 205 9728 -9V-709H9596V-601H9595C9550 -685 9473 -723 9386 -723C9212 -723 9094 -573 9094 -356C9094 -140 9211 9 9387 9C9475 9 9548 -29 9594 -111H9595V-4C9595 111 9530 174 9422 174C9340 174 9279 139 9262 70H9128C9146 209 9256 290 9422 290ZM9414 -112C9306 -112 9231 -198 9231 -357C9231 -516 9306 -602 9414 -602C9529 -602 9603 -505 9603 -357C9603 -209 9529 -112 9414 -112Z"]};
// x, y: left end of the baseline (for the mark, its top left corner). h: capital height. sx: sideways stretch
const letter=(c,k,x,y,h,col,sx=1)=>{c.save();c.translate(x,y);c.scale(h/1000*sx,h/1000);c.fillStyle=col;c.fill(new Path2D(LET[k][1]));c.restore()};
const FONT='Rubik,system-ui,sans-serif';
// the hull with or without its coloured panels and the DK& mark; coachroof texts, name and register number stay
const LIV=[];let brand=true;
function brandSet(on){brand=on;for(const q of LIV){if(!on&&!q[4])q[4]=q[3]();q[0].map=on?q[1]:q[4];q[0].needsUpdate=true}G.hull.children.forEach(o=>{if(o.name==='DK& mark')o.visible=on});$('brand').setAttribute('aria-checked',on);$('brandv').textContent=on?'shown':'hidden';try{localStorage.setItem('tenet-brand',on?'1':'0')}catch(e){}}
function brandInit(){$('brand').onclick=()=>brandSet(!brand);let o='1';try{o=localStorage.getItem('tenet-brand')}catch(e){}brandSet(o!=='0')}
function build(){
const mMat=M('#fff',.95,0,{side:T.DoubleSide,map:tex(512,64,(x,w,h)=>{x.fillStyle='#1b1c20';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){x.fillStyle='#34363c';x.fillRect(i,0,7,h)}})}),mWinch=M('#3a3c43',.35,.35);
// ---------- hull with Tenet's livery ----------
const Y0=-.45,YH=1.75,TW=4096,TH=700,sx=TW/10.6;
const livery=(port,plain)=>tex(TW,TH,(x,w,h)=>{const P=(s,y)=>[port?s*sx:w-s*sx,h-(y-Y0)/YH*h],poly=(c,a)=>{x.fillStyle=c;x.beginPath();a.forEach((q,i)=>x[i?'lineTo':'moveTo'](...P(...q)));x.fill()};
 x.fillStyle='#f5f5f7';x.fillRect(0,0,w,h);
 if(!plain){poly('#e8bcb1',[[4.15,1.3],[2.78,.894],[2.55,.3],[2.24,-.5],[5.73,-.5],[4.607,1.3]]);poly('#cbcddf',[[4.607,1.3],[5.73,-.5],[7.5,-.5],[7.9,1.3]]);poly('#101114',[[7.74,1.3],[7.24,.642],[7.24,-.5],[10.6,-.5],[10.6,1.3]])}
 poly('#f1efe8',[[0,.195],[10.6,.195],[10.6,.1],[0,.1]]);poly('#0c0d0f',[[0,.17],[10.6,.17],[10.6,-.5],[0,-.5]]);
 const q=P(10.1,.871);letter(x,'J 1030',q[0]-LET['J 1030'][0]*.0105,q[1],21,plain?'#17181b':'#fff')});
// the DK& and NoA Family mark, on its own sharp patch that follows the hull
const mark=tex(2048,680,(x,w,h)=>{const u=h/1.06,o=.03*u;x.fillStyle='#101114';x.fillRect(0,0,w,h);letter(x,'DK&',o,o+.05*u,.888*u,'#fff');x.fillStyle='#fff';x.fillRect(o+1.2*u,o,.022*u,u);letter(x,'Member of',o+1.53*u,o+.345*u,.235*u,'#fff');letter(x,'NoA Family',o+1.53*u,o+.846*u,.235*u,'#fff')});
const st=[0,.004,.01,.02,.03,.045,.06,.1,.15,.2,.3,.42,...range(.55,LOA,64)];
for(const side of[-1,1]){const port=side<0,rows=st.map(s=>section(s).map(([z,y])=>V(rake(s,y),y,z*side))),uv=v=>{const s=5.2-v.x;return[port?s*sx/TW:1-s*sx/TW,(v.y-Y0)/YH]};
 const m=M('#fff',.3,0,{map:livery(port),side:T.DoubleSide});LIV.push([m,m.map,port,()=>livery(port,true)]);
 add(G.hull,grid(rows.map(r=>r.slice(0,NT+1)),uv,!port),m,'Topsides '+(port?'port':'starboard'));add(G.hull,grid(rows.map(r=>r.slice(NT)),uv,!port),m,'Bottom '+(port?'port':'starboard'))}
{const a=8.693,L=.768,h=L*680/2048,side=(s,y)=>{const q=section(s);let i=0;while(i<NT&&q[i+1][1]>y)i++;return q[i][0]+(q[i+1][0]-q[i][0])*(q[i][1]-y)/(q[i][1]-q[i+1][1])};
 for(const sd of[-1,1])add(G.hull,grid(range(0,1,24).map(u=>range(0,1,8).map(v=>{const s=a+L*u,y=.738+h*(.5-v);return V(s,y,(side(s,y)+.006)*sd)})),(v,u,t)=>[sd<0?u:1-u,1-t],sd>0),M('#fff',.3,0,{map:mark,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),'DK& mark',0)}
{const a=section(0),b=a.map(([z,y])=>[-z,y]).reverse(),sh=new T.Shape([...a,...b.slice(1)].map(p=>new T.Vector2(p[0],p[1])));const m=add(G.hull,new T.ShapeGeometry(sh),mWhite,'Stem');m.rotation.y=Math.PI/2;m.position.x=X(0)}
const deckY=(s,z)=>sheer(s)+.07*Math.min(1,beam(s)/.55)*(1-Math.min(1,(z/beam(s))**2));
// transom, cut down in the middle
{const a=section(LOA),pts=[...a.map(p=>[p[0],p[1]]),...a.slice(0,-1).reverse().map(p=>[-p[0],p[1]]),...range(-1.487,-1.2,5).slice(1).map(z=>[z,deckY(LOA,z)]),[-1.08,.72],[1.08,.72],...range(1.2,1.487,5).slice(0,-1).map(z=>[z,deckY(LOA,z)])];
 const g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])))),p=g.attributes.position,u=[];
 for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i);u.push((z+1.6)/3.2,y/1.0);p.setXYZ(i,X(rake(LOA,y))-.004,y,z)}g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();
 add(G.hull,g,M('#fff',.4,0,{side:T.DoubleSide,map:tex(2048,640,(x,w,h)=>{x.fillStyle='#f5f5f7';x.fillRect(0,0,w,h);x.fillStyle='#131417';const P=(z,y)=>[(z+1.6)/3.2*w,h-y*h];let q=P(-1.6,.555);x.fillStyle='#e9ebee';x.fillRect(0,q[1],w,h);x.fillStyle='#131417';x.font='500 124px '+FONT;x.textAlign='center';q=P(.045,.43);x.fillText('tenet',q[0],q[1]);q=P(.78,.455);x.fillStyle='#c9ccd0';x.beginPath();x.ellipse(q[0],q[1],108,48,0,0,7);x.fill();x.fillStyle='#e9eaec';x.beginPath();x.ellipse(q[0],q[1],90,35,0,0,7);x.fill();x.fillStyle='#17181b';x.fillRect(q[0]-13,q[1]-32,26,64);for(const[z,y,r]of[[-.83,.41,9],[-.73,.29,24],[-.65,.275,7],[-.58,.265,7],[-.48,.255,24]]){q=P(z,y);x.fillStyle='#b9bcc1';x.beginPath();x.arc(q[0],q[1],r+5,0,7);x.fill();x.fillStyle='#2a2b2f';x.beginPath();x.arc(q[0],q[1],r*.6,0,7);x.fill()}})}),'Transom')}
// ---------- deck, coachroof, cockpit ----------
// Coachroof read from the owner's photos: a narrow ramp with low dark sides runs back to s 4.85, then flares out to the wide aft box.
// The window is the panel across that flare, so it faces forward, outward and up.
const WB=4.85,BB=5.6,WT=4.95,BT=5.73,zi=curve([[2.15,.36],[2.18,.41],[2.25,.445],[2.5,.475],[3,.515],[4,.59],[4.85,.66]]),hbx=curve([[5.6,1],[6,1.005],[7.07,1.02],[8.02,1.02]]),hb=s=>s<=WB?zi(s):s>=BB?hbx(s):zi(WB)+(1-zi(WB))*(s-WB)/(BB-WB);
HB=curve([[2.15,.36],[2.25,.45],[3,.58],[4,.78],[5,.92],[6,1],[7.07,1.02],[8.02,1.02]]);const roofY=curve([[2.15,1.292],[2.41,1.342],[3.27,1.486],[4.13,1.614],[4.63,1.657],[5.27,1.7],[6.13,1.714],[7.07,1.7]]);
const well=curve([[7.07,.47],[7.87,.47],[7.9,.93],[8.12,.94],[9.2,.97],[9.4,1.2],[LOA,1.2]]),floor=s=>.64-.02*(s-7);
DY=deckY;FLR=floor;seatY=(s,z)=>{z=Math.abs(z);if(s>7.07&&s<7.9&&z>.46&&z<1)return 1.19;if(s>7.07&&z<well(s))return floor(s)+.02;if(s>2.2&&s<7.07&&z<hb(s))return roofY(s)-.05*(z/(hb(s)*.73))**2;return deckY(s,z)};const CF=[2.15,2.157,2.165,2.18,2.2,2.225,2.25,2.3,2.38,2.5,2.65,2.8,2.95,3.1],A1=[...st.filter(s=>s<2.1),2.15],A2=[...CF,...range(3.1,WB,16).slice(1),...range(WB,BB,6).slice(1),...range(BB,7.9,18).slice(1)],A3=range(7.9,LOA,48),up=(a,s,y,z,sd)=>a.push(V(rake(s,y),y,z*sd));
for(const sd of[-1,1]){const fl=sd>0,strip=(ss,f)=>grid(ss.map(s=>{const r=[];for(const[y,z]of f(s))up(r,s,y,z,sd);return r}),null,fl),
 dk=(s,a)=>range(0,1,8).map(t=>{const z=beam(s)*(1-t)+a*t;return[deckY(s,z),z]});
 add(G.deck,strip(A1,s=>dk(s,0)),mDeck,'Foredeck');add(G.deck,strip(A2,s=>dk(s,s>7.1?.9:hb(s))),mDeck,'Side deck');add(G.deck,strip(A3,s=>dk(s,well(s))),mDeck,'Aft deck');
 const kn=s=>{const d=deckY(s,hb(s));return d+.58*(roofY(s)-d)},ye=s=>{const d=deckY(s,zi(s));return d+.8*Math.max(0,roofY(s)-d)},mix=(a,b,t)=>a+(b-a)*t;
 // roof edge: ramp, across the top of the window, then the box
 const FT=[WT,ye(WT),zi(WT)*.72],BK=[BT,roofY(BT)-.05,hb(BT)*.73],edge=s=>s<=WT?[ye(s),zi(s)*.72]:s>=BT?[roofY(s)-.05,hb(s)*.73]:[1,2].map(k=>mix(FT[k],BK[k],(s-WT)/(BT-WT)));
 const face=(n,m,f,uv,mat,name)=>add(G.deck,grid(range(0,1,n).map(a=>{const q=[];for(let k=0;k<=m;k++){const[x,y,z]=f(a,k/m);up(q,x,y,z,sd)}return q}),uv,fl),mat,name);
 add(G.deck,grid(range(0,1,8).map(a=>{const z=zi(2.15)*(1-a),q=[];for(let k=0;k<=3;k++){const t=k/3,e=zi(2.15)*.72,zz=z*(t?1-.28*t:1.02);up(q,2.15,mix(deckY(2.15,z)-.003,ye(2.15)+(roofY(2.15)-ye(2.15))*(1-(1-a)**2),t),zz,sd)}return q}),null,fl),mDeck,'Coachroof front');
 add(G.deck,grid(CF.map(x=>range(0,1,3).map(t=>{const q=[];up(q,x,mix(deckY(x,zi(x))-.003,ye(x),t),zi(x)*(t?1-.28*t:1.02),sd);return q[0]})),null,fl),mDeck,'Coachroof corner');
 face(36,3,(a,t)=>{const x0=mix(2.36,mix(WB,WT,t),a),k=t*Math.min(1,(x0-2.36)/.5),x=mix(2.36,mix(WB,WT,k),a),o=.004*Math.max(0,Math.min(1,(3.3-x)/.2));return[x,mix(deckY(x,zi(x)),ye(x),k)+o,zi(x)*(1-.28*k)+o]},null,M('#0e0f12',.8,0,{side:T.DoubleSide}),'Coachroof forward side');
 add(G.deck,strip([...CF,...range(3.1,WT,14).slice(1),...range(WT,BT,6).slice(1),...range(BT,7.07,12).slice(1)],s=>{const[y,z]=edge(s),c=Math.max(y,roofY(s));return range(0,1,8).map(t=>[y+(c-y)*(1-(1-t)**2),z*(1-t)])}),mDeck,'Coachroof top');
 const band=tex(2048,512,(x,w,h)=>{const q=s=>{const t=(s-5.5)/1.6;return(sd<0?t:1-t)*w};x.fillStyle='#f3f3f4';x.fillRect(0,0,w,h);x.fillStyle='#121316';x.beginPath();x.moveTo(q(5.5),h);x.lineTo(q(5.5),0);x.lineTo(q(7.1),0);x.lineTo(q(7.1),h);x.fill();
  // three lines in the upper part of the black panel, ending a little inside its aft edge
  const px=w/1.6,py=h/Math.hypot(kn(6.3)-deckY(6.3,1),.1),W=.5,cap=W/LET['thenorthalliance.com'][0]*1000,X0=(sd<0?(6.99-W-5.5):(7.1-6.99))*px;
  ['dka.io','thenorthalliance.com','@tenetsailracing'].forEach((t,i)=>letter(x,t,X0,(.085+cap+i*cap*1.7)*py,cap*py,i<2?'#fff':'#f0cfc6',px/py))});
 const sideS=(a,t)=>mix(mix(BB,BT-.03,t),7.07,a);
 face(12,3,(a,t)=>{const x=sideS(a,t);return[x,mix(deckY(x,hb(x)),kn(x),t),hbx(x)*(1-.1*t)]},(v,a,t)=>{const q=(5.2-v.x-5.5)/1.6;return[sd<0?q:1-q,t]},M('#fff',.35,0,{map:band,side:T.DoubleSide}),'Coachroof box side');
 face(12,3,(a,t)=>{const x=mix(mix(BT-.03,BT,t),7.07,a);return[x,mix(kn(x),roofY(x)-.05,t),mix(hbx(x)*.9,hb(x)*.73,t)]},null,mWhite,'Coachroof shoulder');
 // window: dark frame with a glazed pane set in it
 {const P=[FT,BK,[BT-.03,kn(BT-.03),hbx(BT-.03)*.9],[BB,deckY(BB,1),1],[WB,deckY(WB,zi(WB)),zi(WB)]].map(q=>V(q[0],q[1],q[2]*sd)),C=P.reduce((a,p)=>a.add(p),new T.Vector3()).multiplyScalar(1/5),N=P[1].clone().sub(P[4]).cross(P[3].clone().sub(P[4])).normalize();if(N.y<0)N.negate();
  const fan=(q,o,m,n)=>{const v=[];q.forEach((p,i)=>{const b=q[(i+1)%q.length];v.push(C,sd>0?b:p,sd>0?p:b)});const g=new T.BufferGeometry().setFromPoints(v.map(p=>p.clone().addScaledVector(N,o)));g.computeVertexNormals();return add(G.deck,g,m,n)};
  fan(P,0,M('#0e0f12',.6,0,{side:T.DoubleSide}),'Window frame');let q=P.map(p=>C.clone().lerp(p,.86));for(let k=0;k<3;k++)q=q.flatMap((p,i)=>{const b=q[(i+1)%q.length],f=k?.25:.12;return[p.clone().lerp(b,f),p.clone().lerp(b,1-f)]});fan(q,.012,M('#26314a',.1,.3,{side:T.DoubleSide}),'Coachroof window')}
 // low flat moulding beside the companionway: the aft winch stands on it, and a black band runs along its side and round the aft corner
 {const ZO=1.0,ZI=.47,SE=7.9,TY=1.19,out=[],arc=(cs,cz,rr,a0,a1,n)=>range(a0,a1,n).forEach(a=>out.push([cs+rr*Math.sin(a),cz+rr*Math.cos(a)])),Q=Math.PI/2;
  for(const q of range(7.07,SE-.1,10))out.push([q,ZO]);arc(SE-.1,ZO-.1,.1,.15,Q,7);for(const z of range(ZO-.16,ZI+.05,6))out.push([SE,z]);arc(SE-.04,ZI+.04,.04,Q,2*Q,4);for(const q of range(SE-.12,7.07,6))out.push([q,ZI]);
  // pts at a height, drawn in by d towards the middle of the moulding
  const ring=(y,d)=>out.map(([q,z])=>{const cz=Math.max(ZI+.1,Math.min(ZO-.1,z)),cs=Math.min(SE-.1,q),L=Math.hypot(q-cs,z-cz)||1;return[q-(q-cs)/L*d,y,z-(z-cz)/L*d]}),base=out.map(([q,z])=>[q,z>.93?deckY(q,z)-.004:floor(q),z]),
  wall=(A,B,m,n,k=out.length)=>add(G.deck,grid([A,B].map(r=>r.slice(0,k).map(([q,y,z])=>V(q,y,z*sd))),null,!fl),m,n),W2=M('#f3f3f4',.45,0,{side:T.DoubleSide}),nb=out.findIndex(([q,z])=>q>7.8&&z<.6);
  wall(base,ring(1.128,0),W2,'Coaming side');wall(ring(1.128,0),ring(1.168,0),W2,'Coaming side');wall(ring(1.168,0),ring(1.184,.006),W2,'Coaming edge');wall(ring(1.184,.006),ring(TY,.022),W2,'Coaming edge');wall(ring(1.127,-.005),ring(1.168,-.005),M('#0e0f12',.5,0,{side:T.DoubleSide}),'Coaming band',nb);
  const t=ring(TY,.022),sh=new T.Shape(t.map(([q,,z])=>new T.Vector2(X(q),-z*sd))),m=add(G.deck,new T.ShapeGeometry(sh),W2,'Coaming top');m.rotation.x=-Q;m.position.y=TY}
 add(G.deck,strip(range(7.9,LOA,48),s=>[[deckY(s,well(s)),well(s)],[floor(s),well(s)-.05]]),mWhite,'Cockpit side');
 add(G.deck,strip(range(7.07,LOA,50),s=>[[floor(s),s<7.89?.49:well(s)-.03],[floor(s)+.012,0]]),mDeck,'Cockpit sole');
 // high seat either side of the companionway, with the aft-cabin portlight in its face
 box(G.deck,7.5,.86,.466*sd,.34,.17,.012,mGlass,'Portlight');{const q=new T.Shape();q.moveTo(-.1,-.26);q.lineTo(.1,-.26);q.lineTo(.1,0);q.quadraticCurveTo(.1,.05,.05,.05);q.lineTo(-.05,.05);q.quadraticCurveTo(-.1,.05,-.1,0);const o=add(G.deck,new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false}),mBlack,'Sheet bag');o.position.copy(V(8.33,1.09,.905*sd-.025))}
 box(G.deck,8.85,.7,.4*sd,.26,.18,.2,mWhite,'Mainsheet control pod');box(G.deck,8.85,.81,.4*sd,.14,.05,.09,mBlack,'Cam cleat');
 // grip mats on the side deck
 for(const[A,B,C2,D]of[[[8.15,1.41],[8.62,1.36],[8.55,.965],[8.04,.965]],[[8.69,1.35],[9.13,1.29],[9.2,.975],[8.7,.965]]])add(G.deck,grid(range(0,1,10).map(u=>range(0,1,8).map(k=>{const bu=A[0]>8.5?Math.sin(Math.PI*k)*.06*u:0,q=(A[0]+(B[0]-A[0])*u)*(1-k)+(D[0]+(C2[0]-D[0])*u)*k+bu,z=(A[1]+(B[1]-A[1])*u)*(1-k)+(D[1]+(C2[1]-D[1])*u)*k;return V(q,deckY(q,z)+.008,z*sd)})),(v,u,k)=>[u,k],fl),mMat,'Grip mat',0);
 box(G.deck,8.83,deckY(8.83,1.44)+.025,1.44*sd,.07,.045,.035,mBlack,'Cam cleat');
 // winches, clutches, tracks, displays
 for(const[s,z,y,k]of[[6.96,.58,1.695,.76],[7.63,.62,1.19,1]]){const pf=[[0,0],[.1,0],[.104,.012],[.104,.05],[.098,.075],[.07,.088],[.056,.1],[.054,.135],[.06,.155],[.082,.168],[.084,.188],[.078,.2],[.05,.206],[.018,.206],[.018,.196],[0,.196]].map(p=>new T.Vector2(p[0]*k,p[1]*k)),w=add(G.gear,new T.LatheGeometry(pf,40),mWinch,'Winch');w.position.copy(V(s,y,z*sd));for(const h of[.03,.118]){const o=add(G.gear,new T.TorusGeometry((h<.05?.104:.0555)*k,.003*k,8,40),mBlack,'Winch ring');o.rotation.x=Math.PI/2;o.position.copy(V(s,y+h*k,z*sd))}}
 for(let i=0;i<6;i++)box(G.gear,5.95,1.735,(.24+i*.045)*sd,.21,.07,.035,mBlack,'Clutch');
 for(let i=0;i<5;i++)tube(G.gear,[V(4.35,1.65,(.12+.02*i)*sd),V(5.0,1.7,(.24+.05*i)*sd),V(6.4,1.725,(.25+.05*i)*sd)],.006,i%2?mRope:mGrey,'Halyard');
 tube(G.gear,[V(4.05,deckY(4.05,1.14)+.02,1.14*sd),V(4.7,deckY(4.7,.82)+.02,.82*sd)],.014,mBlack,'Jib track');box(G.gear,4.5,deckY(4.5,.92)+.05,.92*sd,.07,.06,.07,mBlack,'Jib car');
 box(G.gear,7.085,1.36,.6*sd,.02,.15,.2,mBlack,'nke Multigraphic');
 {const hz=s=>hb(s)*.8,hy=s=>kn(s)*.42+(roofY(s)-.05)*.58;tube(G.gear,[V(5.95,hy(5.95),hz(5.95)*sd),V(5.99,hy(5.99)+.06,hz(5.99)*sd),V(6.86,hy(6.86)+.06,hz(6.86)*sd),V(6.9,hy(6.9),hz(6.9)*sd)],.012,mSteel,'Handrail')}}
{const sh=new T.Shape((()=>{const d=deckY(7.07,1.02),h=[[1.03,d-.05],[1.02,d],[.918,d+.58*(1.7-d)],...range(0,1,8).map(t=>[.7446*(1-t),1.65+.05*(1-(1-t)**2)])];return[...h,...h.slice(0,-1).reverse().map(q=>[-q[0],q[1]]),[-.77,.6],[.77,.6]]})().map(p=>new T.Vector2(...p))),m=add(G.deck,new T.ShapeGeometry(sh),mWhite,'Bulkhead');m.rotation.y=Math.PI/2;m.position.x=X(7.07)}
box(G.gear,7.08,1.2,0,.02,.82,.62,mGlass,'Companionway');box(G.gear,6.72,1.72,0,.72,.05,.66,mWhite,'Companion hatch');box(G.gear,3.02,roofY(3.02)+.012,0,.46,.03,.46,mGlass,'Fore hatch').rotation.z=-.18;
// traveller, tiller
box(G.gear,9.45,.66,0,.05,.05,2.2,mBlack,'Mainsheet traveller');box(G.gear,9.45,.71,0,.1,.06,.16,mBlack,'Traveller car');
tube(G.gear,[V(9.95,.66,0),V(9.6,.78,0),V(9.15,1.02,0),V(8.7,1.14,0),V(8.3,1.17,0)],.028,mBlack,'Tiller',false,.5);tube(G.gear,[V(9.98,.68,-.95),V(9.98,.68,.95)],.014,mSteel,'Rudder link bar');
// guardrails
const rail=(pts,r=.0125)=>tube(G.gear,pts,r,mSteel,'Rail'),dz=s=>beam(s)-.05;
for(const sd of[-1,1])rail([V(1.15,1.8,dz(1.15)*sd),V(.45,1.83,.36*sd),V(.14,1.83,.215*sd)]);tube(G.gear,[V(.14,1.83,-.215),V(.14,1.83,.215)],.006,mBlack,'Pulpit lashing');
for(const sd of[-1,1]){rail([V(.34,sheer(.34)+.03,dz(.34)*sd),V(.14,1.83,.215*sd)]);rail([V(1.15,sheer(1.15)+.03,dz(1.15)*sd),V(1.15,1.81,dz(1.15)*sd)]);
 const ss=[1.15,2.55,5,7.5,9.55];for(const s of ss.slice(1,-1))rail([V(s,sheer(s)+.02,dz(s)*sd),V(s,sheer(s)+.62,(dz(s)+.02)*sd)]);
 // the lower wire sags a little between the stanchions, as in the photos
 const wireAt=(s,h)=>{let i=0;while(i<ss.length-2&&s>ss[i+1])i++;const k=(s-ss[i])/(ss[i+1]-ss[i]);return V(s,(sheer(ss[i])+h)*(1-k)+(sheer(ss[i+1])+h)*k-(h<.5?.16*k*(1-k):0),(dz(ss[i])*(1-k)+dz(ss[i+1])*k)*sd)};
 for(const h of[.61,.22])for(let i=0;i<ss.length-1;i++)tube(G.gear,range(ss[i],ss[i+1],h<.5?8:1).map(s=>wireAt(s,h)),.004,mSteel,'Guard wire');for(const[a,b,h]of[[2.65,4.9,.22],[5.1,7.4,.22],[7.65,9.4,.61]])tube(G.gear,range(a,b,8).map(s=>wireAt(s,h)),.023,mBlack,'Padded wire');
 rail([V(9.55,sheer(9.55),dz(9.55)*sd),V(9.55,1.61,dz(9.55)*sd),V(10.1,1.6,1.44*sd),V(10.14,1.6,.95*sd),V(10.16,.95,.98*sd)]);rail([V(10.14,.95,1.42*sd),V(10.12,1.6,1.42*sd)])}
box(G.gear,9.88,1.36,-1.53,.3,.42,.16,mWhite,'Rescue sling');box(G.gear,10.12,1.32,1.12,.09,.62,.09,M('#e8b923',.6),'Throwline');
{const SPZ=.28,SPY=1.115; // the sprit housing is moulded onto the starboard bow: a round mouth that tapers back into the topside
 add(G.hull,grid(range(0,1,16).map(u=>range(0,1,28).map(v=>{const a=v*2*Math.PI,q=.2+.62*u,z0=SPZ+.1*u,w=.088*(1-.2*u*u);return V(q,SPY-.004-.02*u+.086*(1-.45*u*u)*Math.sin(a),z0+w*Math.cos(a))}))),M('#f5f5f7',.3,0,{side:T.DoubleSide}),'Bowsprit fairing');
 const e=add(G.hull,new T.TorusGeometry(.07,.016,10,32),mBlack,'Bowsprit flange');e.rotation.y=Math.PI/2;e.position.copy(V(.195,SPY,SPZ));
 const bx=.085,by=.5,rc=add(G.hull,new T.SphereGeometry(1,20,14),mWhite,'Bobstay recess');rc.scale.set(.012,.055,.026);rc.position.copy(V(.066,by,0));tube(G.hull,[V(.07,by+.028,0),V(.035,by+.026,0),V(.028,by,0),V(.035,by-.026,0),V(.07,by-.028,0)],.006,mSteel,'Bobstay bolt');
 for(const sd of[-1,1]){const q=section(.15),k=q.findIndex(p=>p[1]<.72),z=q[k-1][0]+(q[k][0]-q[k-1][0])*(q[k-1][1]-.72)/(q[k-1][1]-q[k][1]),o=add(G.hull,new T.SphereGeometry(.011,12,10),mBlack,'Bow drain');o.scale.z=.4;o.position.copy(V(.15,.72,z*sd))}}
// ---------- rudders ----------
{const cR=curve([[0,1],[.3,1],[.5,.965],[.7,.88],[.85,.77],[1,.64]]),C=.42,le0=9.77,zr=t=>1.02+t*.27;
 for(const sd of[-1,1]){const rows=range(0,1,30).map(t=>{const c=C*cR(t),th=.052*(1-.5*t);return foil(c,th/c,30).map(([a,b])=>{const k=a/C,top=hullY(le0+a,zr(0))-.012,nose=a<.09?.075*(1-Math.sqrt(1-(1-a/.09)**2)):0,bottom=-1.17-.1*k+nose;return V(le0+.015*t+a,top+(bottom-top)*t,(zr(t)+b)*sd)})});
  add(G.under,grid(rows,null,sd<0),mFoil,'Rudder '+(sd<0?'port':'starboard'));for(const cap of[rows[0],rows[30]]){const n=cap.length,g=new T.BufferGeometry().setFromPoints(cap),ix=[];for(let i=0;i<30;i++){const c=n-1-i;if(c-i>1)ix.push(i,i+1,c,i+1,c-1,c)}g.setIndex(ix);g.computeVertexNormals();add(G.under,g,mFoil,'Rudder end')}
  tube(G.under,[V(9.93,.02,1.04*sd),V(9.95,.68,.9*sd)],.03,mSteel,'Rudder stock')}}
// saildrive, folding propeller
// Volvo Penta 130S leg, measured from the owner's photo with the 380 mm propeller as the scale
{const sb=M('#0d0e10',.5),top=hullY(7.12,0)+.03,YS=-.665,bot=YS-.078,lin2=(a,b,t)=>a+(b-a)*t,LE=y=>{const t=(y-bot)/.11;return 7.03+.012*Math.min(1,(top-y)/.35)+(t<1?.055*(1-Math.sqrt(1-(1-t)**2))+.1*Math.max(0,.45-t)**1.5*3:0)},TE=y=>{const t=(y-YS-.06)/.06;return 7.243+(t<1?.012*(1-Math.max(0,t))**2:0)},
  ys=[...range(top,YS+.1,10),...range(YS+.1,bot,14).slice(1)],rd=y=>{const d=(y-YS)/.078;return Math.abs(d)<1?.054*Math.sqrt(1-d*d):0};
 add(G.under,grid(ys.map(y=>{const a=LE(y),c=TE(y)-a;return range(0,1,36).map(u=>{const e=2*Math.PI*u,q=(1-Math.cos(e))/2,sg=e<Math.PI?1:-1,w=.033*Math.min(1,Math.sqrt(Math.min(1,q/.3)))*(q>.55?1-.6*((q-.55)/.45)**2:1),h=Math.max(y>YS?w:0,rd(y)*Math.sqrt(Math.min(1,q/.55)));return V(a+c*q,y,h*sg)})})),sb,'Saildrive leg');
 const cyl=(s0,s1,r0,r1,m,n)=>{const o=add(G.under,new T.CylinderGeometry(r0,r1,s1-s0,36),m,n);o.rotation.z=Math.PI/2;o.position.copy(V((s0+s1)/2,YS,0));return o},zn=M('#b4b6b8',.5,.5),pol=M('#cfd2d6',.22,.8);
 cyl(7.235,7.262,.056,.056,sb,'Saildrive seal housing');cyl(7.258,7.288,.061,.064,zn,'Saildrive zinc ring');for(const a of[.6,2.55,3.75,5.7]){const o=add(G.under,new T.CylinderGeometry(.014,.014,.034,14),zn,'Saildrive zinc lug');o.rotation.z=Math.PI/2;o.position.copy(V(7.27,YS+.062*Math.sin(a),.062*Math.cos(a)))}cyl(7.288,7.296,.045,.045,M('#3a3c40',.6),'Shaft gap');cyl(7.296,7.35,.052,.052,pol,'Propeller zinc');
 for(const sd of[-1,1])for(const k of[-1,0,1]){const o=add(G.under,new T.SphereGeometry(1,14,10),M('#a4a8ae',.8),'Cooling water inlet');o.scale.set(.0055,.009,.004);o.position.copy(V(7.092,YS+.136+.024*k,.0335*sd))}
 propInit()}
// ---------- rig ----------
const ms=y=>4.09+(y-1.6)*.0555;
{const rows=range(1.62,15.2,30).map(y=>{const k=y>12.5?1-(y-12.5)*.09:1;return range(0,1,24).map(t=>{const a=t*2*Math.PI;return V(ms(y)+.076*k*Math.cos(a)+(y>12.5?0:0),y,.0445*k*Math.sin(a))})});add(G.rig,grid(rows),M('#1a1b1f',.3,.1,{side:T.DoubleSide}),'Mast')}
box(G.rig,ms(15.2)+.17,15.21,0,.52,.04,.06,mBlack,'Masthead crane');masthead();
{const L=box(G.rig,ms(6.25)-.086,6.25,0,.014,.4,.024,M('#ffffff',.3,0,{emissive:'#fff6d8',emissiveIntensity:.9}),'Steaming light LED strip');L.rotation.z=.0555}
box(G.rig,ms(2.05)+.11,2.2,0,.05,.13,.17,mBlack,'nke Multidisplay');box(G.rig,ms(2.0)+.11,2.03,0,.05,.13,.17,mBlack,'nke Multidisplay');
const wire=(a,b,r=.0045)=>tube(G.rig,[a,b],r,mSteel,'Rigging');
for(const sd of[-1,1]){const cp=V(4.63,1.15,(beam(4.63)+.015)*sd),tp=(y,l,b)=>V(ms(y)+b,y+.07,l*sd),t1=tp(5.9,.98,.5),t2=tp(10.05,.76,.4);box(G.rig,4.63,1.05,(beam(4.63)+.014)*sd,.05,.3,.012,mSteel,'Chainplate');
 for(const[y,t]of[[5.9,t1],[10.05,t2]]){const a=V(ms(y),y,.03*sd),m=add(G.rig,new T.CylinderGeometry(.028,.02,a.distanceTo(t),10),mBlack,'Spreader');m.position.copy(a).lerp(t,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),t.clone().sub(a).normalize())}
 wire(cp,t1,.005);wire(t1,t2,.005);wire(t2,V(ms(13.9),13.9,.03*sd),.005);wire(cp,V(ms(5.75),5.75,.03*sd));wire(t1,V(ms(9.95),9.95,.03*sd));
 wire(V(9.55,3.6,0),V(10.15,.97,1.2*sd))}
wire(V(ms(15.2)+.42,15.2,0),V(9.55,3.6,0));wire(V(.1,1.22,0),V(ms(13.94)-.08,13.94,0),.007);

// ---------- keel ----------
keelMesh();interior();dimensions();for(const g of[G.under,G.inside])g.traverse(o=>{o.receiveShadow=false;if(g===G.inside)o.castShadow=false});for(const g of[G.rig,G.inside]){const own=new Map();g.traverse(o=>{if(o.material){if(!own.has(o.material))own.set(o.material,o.material.clone());o.material=own.get(o.material)}})}
const O={};window.boatParts=O}
function foil(c,t,n){const o=[],f=a=>5*t*c*(.2969*Math.sqrt(a)-.126*a-.3516*a*a+.2843*a**3-.1036*a**4);for(let i=0;i<=n;i++){const a=(1+Math.cos(i/n*Math.PI))/2;o.push([a*c,f(a)])}for(let i=1;i<=n;i++){const a=(1-Math.cos(i/n*Math.PI))/2;o.push([a*c,-f(a)])}return o}
const ms=y=>4.09+(y-1.6)*.0555;
// nke Carbowind HR, Windex and VHF whip, placed from the October 2025 masthead photo
function masthead(){const m0=ms(15.2),Y=15.22,cb=M('#15161a',.35,.1),P=(f,h,z=0)=>V(m0-f,Y+h,z),H=.26,top=.82;
 tube(G.rig,[P(-.05,0),P(-.055,.3),P(-.04,.52),P(.02,.68),P(.12,.78),P(H,top)],.011,cb,'Carbowind HR carbon pole',false,.5);
 tube(G.rig,[P(-.05,-.02),P(-.052,.12)],.0165,cb,'Carbowind HR sleeve');
 const cy=(h,l,a,b,n)=>{const c=add(G.rig,new T.CylinderGeometry(a,b,l,16),cb,n);c.position.copy(P(H,h));return c};
 cy(top,.085,.017,.017,'Carbowind HR sensor body');cy(top+.055,.03,.011,.015,'Carbowind HR vane hub');cy(top-.06,.04,.008,.012,'Carbowind HR cup shaft');
 // vane: slim counterweight forward, light carbon blade raked up and aft
 tube(G.rig,[P(H+.06,top+.068),P(H-.035,top+.075)],.004,cb,'Carbowind HR vane arm');const cw=add(G.rig,new T.SphereGeometry(.009,12,8),cb,'Carbowind HR counterweight');cw.position.copy(P(H+.062,top+.068));
 {const s=new T.Shape([[.012,.07],[-.03,.2],[-.1,.225],[-.062,.085]].map(q=>new T.Vector2(q[0],q[1]))),b=add(G.rig,new T.ExtrudeGeometry(s,{depth:.003,bevelEnabled:false}),cb,'Carbowind HR vane blade');b.position.copy(P(H,top,-.0015))}
 // three cups under the body
 for(let i=0;i<3;i++){const a=i*2*Math.PI/3+.4,c=Math.cos(a),q=Math.sin(a);tube(G.rig,[P(H,top-.078),P(H+.058*c,top-.094,.058*q)],.0032,cb,'Carbowind HR cup arm');const u=add(G.rig,new T.SphereGeometry(.0185,16,10,0,Math.PI),M('#15161a',.4,0,{side:T.DoubleSide}),'Carbowind HR cup');u.position.copy(P(H+.062*c,top-.095,.062*q));u.rotation.y=-a}
 // Windex on the aft end of the crane
 const w=-.4;tube(G.rig,[P(w,0),P(w,.27)],.004,mGrey,'Windex stem');tube(G.rig,[P(w+.2,.285),P(w-.19,.275)],.004,cb,'Windex arrow');
 for(const z of[-1,1])tube(G.rig,[P(w,.25),P(w-.15,.245,.13*z)],.0025,cb,'Windex reference arm');
 {const s=new T.Shape([[-.19,-.035],[-.1,-.012],[-.1,.012],[-.19,.035]].map(q=>new T.Vector2(...q))),b=add(G.rig,new T.ShapeGeometry(s),M('#b8323a',.6,0,{side:T.DoubleSide}),'Windex tail');b.position.copy(P(w,.278))}
 tube(G.rig,[P(-.14,0),P(-.17,.35),P(-.3,1.15)],.0028,mGrey,'VHF antenna');cb.name='carbon'}
const LE=curve([[0,1190],[60,1150],[120,1118],[200,1090],[1500,735],[1580,712],[1610,692]]),TE=curve([[0,0],[170,0],[260,-22],[1610,-370]]);
const K={s0:5.64,y0:-.38};function keelGeo(){return grid(range(0,1610,46).map(d=>{const c=LE(d)-TE(d);return foil(c,121/c,34).map(([a,b])=>V(K.s0-(LE(d)-a)/1000,K.y0-d/1000,b/1000))}),null,false)}
function tipGeo(g){const n=69,p=g.attributes.position,b=p.count-n,q=[];for(let i=0;i<n;i++)q.push(new T.Vector3().fromBufferAttribute(p,b+i));const h=new T.BufferGeometry().setFromPoints(q),ix=[];for(let i=0;i<34;i++){const a=i,c=68-i;if(c-a>1)ix.push(a,a+1,c,a+1,c-1,c)}h.setIndex(ix);h.computeVertexNormals();return h}
function keelMesh(){const g=keelGeo();add(G.under,g,M('#141518',.5,0,{side:T.DoubleSide}),'Keel');add(G.under,tipGeo(g),M('#141518',.5,0,{side:T.DoubleSide}),'Keel tip')}
// ---------- inside ----------
// name, detail, s, y, z, length, height, width, colour
const ITEMS=[['Fresh water tank','80 L, under the port saloon berth',4.52,0,-.85,.9,.2,.5,'#8fb0e8'],['Engine battery','lithium, 10 Ah',6.05,-.13,-.19,.15,.13,.1,'#caa9a2'],['Service battery','lithium, 140 Ah',6.32,-.1,-.19,.33,.22,.2,'#e08f7f'],['Engine','Volvo Penta D1-20',6.9,.05,0,.66,.5,.42,'#7d9b8b'],['Fuel tank','35 L',7.91,.16,0,.45,.22,.4,'#e0b75f'],['Water ballast, port','300 L, beside the stairs',6.83,.3,-1.3,.96,.5,.5,'#5d86cf'],['Water ballast, starboard','300 L, beside the stairs',6.83,.3,1.3,.96,.5,.5,'#5d86cf']];
// one blue plastic box with a lid holds both batteries
function battBox(g){const m=(o)=>M('#2f6fd6',.5,0,{transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide}),a=[6.235,-.095,-.19,.565,.275,.255];
 for(const[s,y,l,h,z,w]of[[a[0],a[1]-a[4]/2,a[3],.008,a[2],a[5]],[a[0],a[1],a[3],a[4],a[2]-a[5]/2,.008],[a[0],a[1],a[3],a[4],a[2]+a[5]/2,.008],[a[0]-a[3]/2,a[1],.008,a[4],a[2],a[5]],[a[0]+a[3]/2,a[1],.008,a[4],a[2],a[5]]])box(g,s,y,z,l,h,w,m(.3),'Battery box').renderOrder=9;
 box(g,a[0],a[1]+a[4]/2+.008,a[2],a[3]+.03,.016,a[5]+.03,m(.42),'Battery box lid').renderOrder=9}
function interior(){battBox(G.inside);const f=M('#c9a77d',.7,0,{transparent:true,opacity:.4,depthWrite:false}),l=M('#ffffff',.8,0,{transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false});
 for(const it of ITEMS){const[n,,s,y,z,a,b,c,col]=it,bal=/ballast/.test(n);if(bal||/water/.test(n)){const sd=Math.sign(z),q=bal?tank(s-.48,s+.48,1.0,1.6,300,sd):tank(4.05,4.95,.56,1.14,80,sd);add(G.inside,q.g,M(col,.45,0,{side:T.DoubleSide}),n);it[3]=q.y;it[6]=0;
   if(bal)for(const o of[-.22,.22]){const d=add(G.inside,new T.CylinderGeometry(.115,.115,.012,30),mBlack,'Inspection port');d.rotation.x=Math.PI/2;d.position.copy(V(s+o,q.y-.2,.992*sd))}}
  else box(G.inside,s,y,z,a,b,c,M(col,.45),n)}
 for(const sd of[-1,1]){const h=box(G.inside,3.95,.82,1.17*sd,1.75,.015,.16,l,'Hidden shelf');h.rotation.y=.14*sd}
 // companionway stairs over the engine bay
 const cs=M('#ffffff',.6,0,{transparent:true,opacity:.16,depthWrite:false});for(const[s,y]of[[5.98,.12],[6.18,.36],[6.4,.6]])box(G.inside,s,y,0,.2,.03,.56,f,'Stair');for(const sd of[-1,1])box(G.inside,6.68,.18,.31*sd,1.5,.9,.012,cs,'Engine bay side');box(G.inside,6.95,.62,0,.95,.012,.62,cs,'Engine bay top');
 for(const s of[1.02,2.95,6.32,9.28]){const a=section(s).map(([z,y])=>[z*.97,y+.01]),pts=[...a,...a.slice(0,-1).reverse().map(p=>[-p[0],p[1]])];const m=add(G.inside,new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p)))),l,'Bulkhead',0);m.rotation.y=Math.PI/2;m.position.x=X(s)}
 for(const sd of[-1,1]){box(G.inside,3.95,.2,.86*sd,1.95,.07,.58,l,'Saloon berth');box(G.inside,5.33,.3,.98*sd,.72,.75,.55,l,sd<0?'Pentry':'Starboard unit');box(G.inside,8.3,.42,.92*sd,1.8,.07,.85,l,'Aft berth')}
 box(G.inside,2.05,.3,0,1.5,.07,.9,l,'Bow berth');box(G.inside,4.13,.42,0,1.5,.5,.24,f,'Saloon table');tube(G.inside,[V(4.09,-.3,0),V(4.09,1.6,0)],.045,mSteel,'Mast support');box(G.inside,5.1,-.24,0,1.9,.03,.66,f,'Cabin sole');G.inside.visible=false}
// ---------- dimensions ----------
// ---------- weights: the boat as weighed, and what goes on top ----------
// id, name, kg, estimate, s, y, z, label offset
let RAFT=8;const RAFTS={8:'Sea Safe, 8 persons, in a valise. Aboard for category 2 races only.',4:'Plastimo Transocean, 4 persons, in a valise. Drawn in the same place as the larger one.'};
const KGB=[['keel','Keel, iron and lead',1500,1,5.05,-1.25,0,[-130,70]],['eng','Engine and saildrive',144,0,6.9,.02,0,[120,92]],['mast','Mast and rigging',85,0,ms(4.2),4.2,0,[84,-10]],['boom','Boom, aluminium',30,1,6.4,2.57,0,[20,-46]],['rest','Hull, deck, rudders and the rest',2030,1,1.2,.95,-.6,[-40,-70]]];
const KGS=[['Mainsail, with battens',17],['J2',11],['J3',9],['Storm jib',3],['Jib top',9],['Code 65',12],['A1.5',8],['A2',8],['A3',6],['A5',7],['Spinnaker staysail',3]];
const KGL=[['sails','All sails',KGS.reduce((a,q)=>a+q[1],0),1,2.75,.32,0,[30,-120],1],['fuel','Fuel, 35 L',29,0,7.91,.16,0,[150,50],1],['efoy','EFOY and a 5 L canister',11,0,8.42,.36,.4,[70,-76],1],['heat','Heater',3,0,9.43,.36,-.75,[110,-30],1],['water','Fresh water, 80 L',80,0,4.52,0,-.85,[-150,62],0],['bal','Water ballast, one side full',300,0,6.83,.3,-1.3,[-20,150],0],['raft','Liferaft, 8 persons',43,1,9.86,.34,0,[80,-100],0],['raft4','Liferaft, Plastimo 4 persons',29,1,9.86,.34,0,[80,-100],0],['two','Two people',170,0,8.9,1.25,.6,[10,-110],0]];
let WV=false,insub='inside'; // the Inside tab holds the layout, the dimensions and the weights
const KGO=new Set(KGL.filter(q=>q[8]).map(q=>q[0])),kg=q=>`${q[3]?'about ':''}${q[2].toLocaleString('en')} kg`;
function kgLook(){const add=KGL.reduce((a,q)=>a+(KGO.has(q[0])?q[2]:0),0);$('kgt').textContent=`About ${(Math.round((3786+add)/10)*10).toLocaleString('en')} kg`;$('kgm').textContent=add?`${add} kg on top of the empty boat. She sits about ${Math.round(add/18.45)} mm deeper.`:'The empty boat, with nothing added.';
 $('insub').hidden=mode!=='inside'&&mode!=='size';$('sz-in').setAttribute('aria-pressed',mode==='inside');$('sz-dim').setAttribute('aria-pressed',mode==='size'&&!WV);$('sz-kg').setAttribute('aria-pressed',mode==='size'&&WV);$('szd').hidden=WV;$('szk').hidden=!WV}
function kgLabels(put,slim){for(const q of[...KGB,...KGL])if(q.length<9||KGO.has(q[0]))put(q[0]==='boom'?G.sails.getObjectByName('Boom').position.clone():V(q[4],q[5],q[6]),slim?{keel:'Keel',eng:'Engine',mast:'Mast',boom:'Boom',rest:'The rest',bal:'Ballast',water:'Water',fuel:'Fuel',efoy:'EFOY'}[q[0]]||q[1]:q[1],kg(q),q[7].map((v,i)=>slim?v*(i?.8:.5):v))}
function kgInit(){
 $('kgb').innerHTML=KGB.map(q=>`<dt>${q[1]}</dt><dd>${kg(q)}</dd>`).join('');$('kgs').innerHTML=KGS.map(q=>`<dt>${q[0]}</dt><dd>about ${q[1]} kg</dd>`).join('');
 $('kgl').innerHTML=KGL.map(q=>`<label class="ck"><input type="checkbox" value="${q[0]}"${q[8]?' checked':''}><span>${q[1]}</span><b>${kg(q)}</b></label>`).join('');
 $('kgl').onchange=e=>{const v=e.target.value,on=e.target.checked;KGO[on?'add':'delete'](v);if(on&&/^raft/.test(v)){const o=v==='raft'?'raft4':'raft';KGO.delete(o);$('kgl').querySelector(`[value=${o}]`).checked=false;raftSet(v==='raft'?8:4)}kgLook();labels()};for(const b of['in','dim','kg'])$('sz-'+b).onclick=()=>{WV=b==='kg';insub=b==='in'?'inside':'size';setMode(insub)};kgLook()}
const DIM=[];
function dimensions(){const m=new T.LineBasicMaterial({color:0x8e5148}),L=(a,b,t,sub,tick)=>{const d=tick||new T.Vector3(0,.14,0),p=[a,b,a.clone().add(d),a.clone().sub(d),b.clone().add(d),b.clone().sub(d)];const o=new T.LineSegments(new T.BufferGeometry().setFromPoints(p),m);G.dims.add(o);DIM.push([a.clone().lerp(b,.5),t,sub])},h=new T.Vector3(.14,0,0);
 const z=-2.1;L(V(0,.0,z),V(10.313,.0,z),'10.313 m','length overall');L(V(11.2,.95,-1.616),V(11.2,.95,1.616),'3.232 m','beam');L(V(-.6,0,0),V(-.6,-1.991,0),'1.991 m','draft',h);L(V(11.4,0,0),V(11.4,15.25,0),'15.2 m','height above water',h);
 L(V(3.25,2.66,0),V(3.95,15.04,0),'12.380 m','P, mainsail luff',h);L(V(4.17,2.35,-.35),V(8.54,2.35,-.35),'4.370 m','E, mainsail foot');L(V(.16,1.95,-.35),V(4.08,1.95,-.35),'3.920 m','J');L(V(-1.37,4.1,-.35),V(4.08,4.1,-.35),'5.450 m','bowsprit tack to mast');
 G.dims.visible=false}
// ---------- sails: widths and colours from the 2026 ORC DH data file ----------
const MAIN={M2:{n:'M2 full main',a:31.55,E:4.37,P:12.38,w:[4.37,3.53,2.66,1.63,1.01,.36]}};
const JIB={J1A:{n:'J1, inactive',a:27.18,b:1,w:[3.98,3.17,2.29,1.35,.78,.18],l:12.35},J2B:{n:'J2 (B)',a:25.14,b:1,w:[3.9,3.07,2.27,1.41,.78,.18],l:11.58},J2A:{n:'J2 (A), inactive',a:24.85,b:1,w:[3.86,3.08,2.24,1.39,.77,.17],l:11.53},J3A:{n:'J3',a:20.27,b:1,w:[3.62,2.79,1.93,1.05,.56,.1],l:10.69},STO:{n:'Storm jib',a:7.98,r:.55,up:.5,c:'#e8692e',w:[2.38,1.75,1.12,.56,.28,.02],l:6.7}};
const FLY={C65A:{n:'Code 65',a:63.59,fly:1,w:[7.54,6.49,4.88,2.61,1.34,.08],l:14.52},JTA:{n:'Jib top, flying',a:25.48,fly:1,r:.8,w:[4.37,3.23,2.16,1.1,.57,.06],l:11.71},A2B:{n:'A2',a:104.38,sp:1,u:15.85,e:13.38,f:8.05,h:8.7,c:'#22242a'},A15A:{n:'A1.5 VMG',a:103.49,sp:1,u:16.14,e:12.85,f:8.68,h:8.54,c:'#22242a'},A3A:{n:'A3, to masthead',a:73.95,sp:1,u:14.85,e:12.89,f:7.91,h:6.02,c:'#f0f0f2',tight:1},A5A:{n:'A5 runner',a:81.79,sp:1,u:14.65,e:11.97,f:8.03,h:7.21,c:'#f0f0f2'},SSSA:{n:'Spinnaker staysail',a:18.37,ss:1,w:[3.22,2.41,1.63,.85,.45,.06],l:11.27}};
// a reef takes cloth off the bottom of the luff: the sail above it keeps its measured widths
const W=w=>curve([[0,w[0]],[.25,w[1]],[.5,w[2]],[.75,w[3]],[.875,w[4]],[1,w[5]]]);
const HS=[0,.25,.5,.75,.875,1];
{const cut=(q,luff,m,n,x)=>{const f=W(q.w),t0=m/luff,I=(a)=>range(a,1,200).reduce((v,t,i)=>v+f(t)*(i%200?1:.5),0)*(1-a)/200;return{...q,n,cut:m,a:q.a*I(t0)/I(0),w:HS.map(h=>f(t0+(1-t0)*h)),...x}};
 MAIN.M2R1=cut(MAIN.M2,12.38,1,'M2, first reef',{P:11.38});MAIN.M2R2=cut(MAIN.M2,12.38,4.952,'M2, second reef',{P:7.428});
 const j2=cut(JIB.J2B,11.58,1.2,'J2 (B), reefed',{l:10.38}),j3=cut(JIB.J3A,10.69,1.2,'J3, reefed',{l:9.49}),o={...JIB};for(const k in JIB)delete JIB[k];for(const k in o){JIB[k]=o[k];if(k==='J2B')JIB.J2R=j2;if(k==='J3A')JIB.J3R=j3}
 const a3=FLY.A3A,t0=1.1/14.85,g=t=>a3.f*(1-t)*(1-2*t)+4*a3.h*t*(1-t),k=1-t0,f=g(t0),h=g(t0+k/2),p={...FLY};for(const q in FLY)delete FLY[q];for(const q in p){FLY[q]=p[q];if(q==='A3A')FLY.A3R={...a3,n:'A3, reefed, fractional',frac:1,cut:1.1,f,h,u:a3.u*k,e:a3.e*k,a:(a3.u+a3.e)/2*k*(f+4*h)/6};if(q==='A2B')FLY.A2S={...p.A2B,n:'A2 + staysail',plus:1,a:122.75}}}
// always last in the selector, whatever the wind: name, sails, small print, heel at a given wind
const PRE=[['Storm',{main:'M2R2',jib:'STO',fly:''},'main reef 2',w=>Math.round(20*Math.min(1,(w/35)**2))],['No sails',{main:'',jib:'',fly:''},'all down',()=>0]];
let S={main:'M2',jib:'J2B',fly:''},lee=-1,mode='sail',heel=18,texS={};
const NR=26,NC=16,cam8=c=>Math.pow(c,.8)*(1-c)*1.95;
// Code 65: grey, slightly see-through laminate with darker corner patches and fine load lines, from the owner's photo
function codeMat(){const map=tex(1024,2048,(x,w,h)=>{x.fillStyle='#9a9ea8';x.fillRect(0,0,w,h);x.strokeStyle='rgba(60,64,76,.10)';x.lineWidth=1.5;for(let i=-h;i<w+h;i+=15){x.beginPath();x.moveTo(i,0);x.lineTo(i+h*.5,h);x.moveTo(i,h);x.lineTo(i+h*.5,0);x.stroke()}
  const fan=(u,v,R,H)=>{x.fillStyle='rgba(74,78,90,.42)';x.beginPath();x.ellipse(u*w,(1-v)*h,R*w,H*h,0,0,7);x.fill()};fan(0,0,.3,.11);fan(1,0,.24,.1);fan(.5,1,.9,.07);
  x.strokeStyle='rgba(48,52,64,.4)';x.lineWidth=2.5;for(let i=0;i<9;i++){const a=i/8;x.beginPath();x.moveTo(0,h);x.quadraticCurveTo(w*.55,h*(1-.3*a),w,h*(1-.95*a-.03));x.stroke();x.beginPath();x.moveTo(w,h);x.quadraticCurveTo(w*.5,h*(.97-.3*a),0,h*(1-.7*a-.04));x.stroke()}
  x.strokeStyle='rgba(232,234,238,.9)';x.lineWidth=8;for(const u of[4,w-4]){x.beginPath();x.moveTo(u,0);x.lineTo(u,h);x.stroke()}x.beginPath();x.moveTo(0,h-5);x.lineTo(w,h-5);x.stroke()});return texS.c65=[M('#fff',.6,0,{map,side:T.DoubleSide,transparent:true,opacity:.84})]}
// spinnaker staysail: light see-through film, from the owner's photo of it set under the A2. u runs from luff to leech, v from foot to head
function stayMat(){const map=tex(1024,2048,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(206,212,220,.5)';x.fillRect(0,0,w,h);
  x.lineWidth=1.5;x.strokeStyle='rgba(60,68,84,.13)';for(let i=-h;i<w+h;i+=13){x.beginPath();x.moveTo(i,0);x.lineTo(i+h*.28,h);x.moveTo(i,h);x.lineTo(i+h*.28,0);x.stroke()}
  const P=(u,v)=>[u*w,(1-v)*h],cv=(a,b,c)=>{x.beginPath();x.moveTo(...P(...a));x.quadraticCurveTo(...P(...b),...P(...c));x.stroke()};
  const fan=(u,v,R,H)=>{x.fillStyle='rgba(70,78,94,.16)';for(const k of[1,.72,.45]){x.beginPath();x.ellipse(u*w,(1-v)*h,R*k*w,H*k*h,0,0,7);x.fill()}};fan(0,0,.34,.09);fan(1,0,.34,.09);fan(.5,1,.9,.06);
  x.strokeStyle='rgba(38,46,62,.62)';x.lineWidth=3.5;x.lineCap='round';
  // the spine runs from the head to the clew; from its joints seams run down to the tack and out to the leech
  const J=[[.46,.97],[.47,.8],[.53,.6],[.6,.45],[.68,.33],[.76,.22],[.85,.11],[.98,.01]];x.beginPath();J.forEach((q,i)=>x[i?'lineTo':'moveTo'](...P(...q)));x.stroke();
  J.slice(1,-1).forEach(([u,v],i)=>{cv([u,v],[u*.62,v*.5],[.04+.035*i,.0]);cv([u,v],[u+(1-u)*.62,v-.05],[1,Math.max(.03,v-.2+.018*i)])});
  for(const[u,e]of[[.2,.5],[.34,.28]])cv([.48,.99],[u+.16,.75],[u*.55,e]);cv([.5,.99],[.72,.85],[1,.62]);
  // draft stripes
  x.strokeStyle='rgba(74,82,98,.6)';x.lineWidth=17;x.lineCap='butt';for(const v of[.35,.67])cv([0,v],[.5,v-.012],[1,v+.012]);
  // dark tape along the luff, thin edges elsewhere
  x.fillStyle='rgba(20,24,34,.82)';x.fillRect(0,0,w*.022,h);x.fillRect(w*.085,0,w*.012,h);x.fillStyle='rgba(30,36,48,.3)';x.fillRect(w*.022,0,w*.063,h);x.fillStyle='rgba(30,36,48,.6)';x.fillRect(w-7,0,7,h);x.fillRect(0,h-6,w,6);
  x.fillStyle='#15201c';for(const[v,us]of[[.2,[.2,.42,.62]],[.72,[.24,.46]]])for(const u of us){x.beginPath();x.ellipse(u*w,(1-v)*h,7,10,0,0,7);x.fill()}
  // round blue and white badge near the tack
  const[bx,by]=P(.26,.065);x.fillStyle='#fff';x.beginPath();x.ellipse(bx,by,42,26,0,0,7);x.fill();x.fillStyle='#2457b8';x.beginPath();x.ellipse(bx,by,37,23,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(bx-37,by-2,74,4)});
 return texS.sss=[M('#fff',.35,0,{map,side:T.DoubleSide,transparent:true,depthWrite:false})]}
function sailMat(key,col,num){if(texS[key])return texS[key];if(key==='c65')return codeMat();if(key==='sss')return stayMat();const dark=col==='#24262c',mk=port=>tex(1024,2048,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);x.strokeStyle=dark?'rgba(255,255,255,.05)':'rgba(0,0,0,.018)';x.lineWidth=2;for(let y=0;y<h;y+=26){x.beginPath();x.moveTo(0,y);x.lineTo(w,y+18);x.stroke()}
  if(num!=null){x.strokeStyle=dark?'rgba(210,214,226,.75)':'rgba(30,32,40,.5)';x.lineWidth=5;for(const t of[.27,.52,.76]){x.beginPath();x.moveTo(0,h*t);x.lineTo(w,h*t);x.stroke()}}
  if(key==='main'){x.strokeStyle='rgba(225,228,234,.8)';x.lineWidth=9;for(const u of[4,w-4]){x.beginPath();x.moveTo(u,0);x.lineTo(u,h);x.stroke()}}
  });
 const m=(side,port)=>M('#fff',.75,0,{map:mk(port),side,transparent:col==='#f0f0f2',opacity:col==='#f0f0f2'?.94:1});return texS[key]=[m(T.FrontSide,true),m(T.BackSide,false)]}
// downwind sails: shape and look read from the owner's sailing photos
// ww, fw: how far the luff bows to windward and forward. rd: round luff and leech with the luff bow solved from its measured length. ck: clew height. cl, ml: how far the clew and mid leech stand to leeward of the centreline, turn: how much the section curves; foot to head
const SPIN={A15:{k:'a15',rd:1,ck:.56,ww:.7,fw:.72,cl:2.4,ml:4,lo:1.05,turn:[[0,2.1],[.4,1.6],[.8,1.8],[1,2.2]],foot:.75,col:'#3b4853',seam:'rgba(8,12,16,.6)',patch:'#14171b',corners:'htc',mark:'#c9dc4a'},
 A2:{k:'a2',rd:1,ck:.6,ww:.55,fw:.84,cl:2.2,ml:3.25,lo:1.05,turn:[[0,2.1],[.4,1.6],[.8,1.8],[1,2.2]],foot:.8,col:'#24282e',seam:'rgba(190,200,215,.16)',patch:'#0d0f12',corners:'htc'},
 A5:{k:'a5',ww:.75,fw:.55,cl:2.4,ml:3.8,lo:1.05,turn:[[0,2.35],[.35,2.05],[.75,2.05],[1,2.2]],foot:.7,col:'#d3d7dd',seam:'rgba(60,70,92,.42)',patch:'#2b46a0',corners:'t'},
 A3:{k:'a3',ww:.5,fw:.6,cl:2.2,ml:3,lo:1.2,turn:[[0,1.55],[.4,1.4],[.8,1.3],[1,1.4]],foot:.3,col:'#d6dae0',seam:'rgba(60,70,92,.36)',patch:'#b9bfc9',corners:'htc'}};
for(const k in SPIN)SPIN[k].edge=M(k==='A15'||k==='A2'?'#101215':'#d9dce2',.7);
function spinMat(P){if(texS[P.k])return texS[P.k];const map=tex(1024,2048,(x,w,h)=>{x.fillStyle=P.col;x.fillRect(0,0,w,h);x.strokeStyle=P.seam;x.lineCap='round';
  // cloth panels: tapered gores from each corner, joined by cross seams that sag with the sail
  const line=(p,l)=>{x.lineWidth=l;x.beginPath();p.forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](u*w,(1-v)*h));x.stroke()},sag=(v,d)=>range(0,1,20).map(u=>[u,v-d*Math.sin(Math.PI*u)]);
  for(const v of[.2,.36,.52,.66,.8])line(sag(v,.018),3.5);
  for(let i=1;i<9;i++){const u=i/9;line([[.5+(u-.5)*.5,1],[u,.8],[u,.66]],2)}
  for(let i=1;i<8;i++)line([[i/8,.66],[i/8,.36]],1.6);
  for(let i=1;i<8;i++){const u=i/8;line(u<.5?[[u,.36],[u*.8,.2],[0,0]]:[[u,.36],[1-(1-u)*.8,.2],[1,0]],2);const a=i/8*Math.PI/2;line([[0,0],[.5*Math.cos(a),.2*Math.sin(a)]],1.4);line([[1,0],[1-.5*Math.cos(a),.2*Math.sin(a)]],1.4)}
  const fan=(u,v,R,H,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(u*w,(1-v)*h,R*w,H*h,0,0,7);x.fill()};
  if(P.corners.includes('h')){x.fillStyle=P.patch;x.fillRect(0,0,w,h*.055);x.beginPath();x.ellipse(w/2,h*.055,w*.5,h*.022,0,0,7);x.fill()}
  if(P.corners==='t')fan(0,0,.075,.028,P.patch);else{fan(0,0,.2,.075,P.patch);fan(1,0,.14,.055,P.patch)}
  if(P.mark){x.strokeStyle=P.mark;for(const v of[.4,.58])line([[.0,v],[.13,v-.004]],9)}
  x.strokeStyle=P.seam;line([[.003,0],[.003,1]],7);line([[.997,0],[.997,1]],7)});
 return texS[P.k]=M('#fff',.62,0,{map,side:T.DoubleSide})}
function putSail(rows,key,col,num,name){const g=grid(rows,(v,t,c)=>[c,t]);for(const m of sailMat(key,col,num)){const o=add(G.sails,g,m,name);o.receiveShadow=false;if(key==='sss'){o.castShadow=false;o.renderOrder=3}}}
function lineSail(q,tack,dir,a0,tw,camb,key,name){ // sail on a stay: tack point, luff direction, sheeting angle
 const wf=W(q.w),phi=Math.atan2(-dir.x,dir.y),n=new T.Vector3(-Math.cos(phi),-Math.sin(phi),0),a=q.w[0]*Math.tan(phi)+(q.r||.1),rows=[];
 for(let i=0;i<=NR;i++){const t=i/NR,w=wf(t),al=rad(a0+tw*t),nn=n.clone().multiplyScalar(Math.cos(al)).add(new T.Vector3(0,0,lee*Math.sin(al))),no=new T.Vector3().crossVectors(dir,nn).normalize();if(no.z*lee<0)no.negate();
  const L=tack.clone().addScaledVector(dir,q.l*t),E=tack.clone().addScaledVector(dir,a+(q.l-a)*t).addScaledVector(nn,w),r=[];for(let j=0;j<=NC;j++){const c=j/NC;r.push(L.clone().lerp(E,c).addScaledVector(no,w*camb*cam8(c)))}rows.push(r)}
 putSail(rows,key,q.c||'#24262c',q.b?'':null,name);if(q.cut)add(G.sails,new T.TubeGeometry(new T.CatmullRomCurve3([.01,.35,.7,.97].map(t=>{const v=rows[0][0].clone().lerp(rows[0][NC],t);v.y+=.02;return v})),30,.045,10),M('#24262c',.8),'Reefed cloth');return rows[0][NC]}
// the vang is a rope cascade, not a strut: three single blocks, each hanging from the one above, then a 6:1 tackle at the bottom
const mVang=M('#e6e2d6',.8),mTack=M('#ee8f86',.8);
function vang(a,b){const u=a.clone().sub(b),n=new T.Vector3(u.z,0,-u.x).normalize(),at=(k,o=0)=>b.clone().addScaledVector(u,k).addScaledVector(n,o),ln=(p,q,w=.0045,m=mVang)=>tube(G.sails,[p,q],w,m,'Vang line'),bl=(k,R,h)=>{const m=add(G.sails,new T.CylinderGeometry(R,R,h,18),M('#22242a',.4),'Vang block');m.position.copy(at(k));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),n)};
 const K=[.08,.18,.37,.72];ln(b,at(K[0]),.007);[.036,.026,.026].forEach((R,i)=>{bl(K[i],R,.02);ln(at(K[i],.018),at(1,.05-.014*i));ln(at(K[i],-.018),at(K[i+1]))});bl(K[3],.03,.045);bl(.97,.032,.045);for(let i=0;i<6;i++)ln(at(K[3],(i-2.5)*.009),at(.97,(2.5-i)*.009),.0032,mTack);ln(at(.97,-.024),a.clone().addScaledVector(n,-.09),.0035,mTack)}
// Barton boom support: two white rods from the foot of the mast that bow down and spring the boom up, just above the vang
function strut(m,g0,dir){const rod=M('#f1f1ef',.5),n=new T.Vector3(-dir.z,0,dir.x),P=(d,h,o)=>m.clone().addScaledVector(dir,d).setY(m.y+h*(g0.y-.075-m.y)).addScaledVector(n,o);for(const o of[-.021,.021])add(G.sails,new T.TubeGeometry(new T.CatmullRomCurve3([[.0,.05],[.13,.085],[.33,.17],[.57,.35],[.75,.58],[.86,.82]].map(q=>P(...q,o)),false,'catmullrom',.5),40,.0125,12),rod,'Vang boom support');
 const c=add(G.sails,new T.BoxGeometry(.035,.2,.07),mSteel,'Vang boom support bracket');c.position.copy(P(.895,.92,0));c.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),dir);c.rotateZ(-.28);const f=add(G.sails,new T.BoxGeometry(.05,.05,.07),mSteel,'Vang boom support foot');f.position.copy(P(.0,.05,0))}
// boom angle and mainsail twist with each spinnaker, in degrees. The main is sheeted in from square so that its
// leech follows the spinnaker's with an open, even slot between them
const TRIM={A:[25,10],a:[25,10],V:[42,11],6:[34,9],S:[34,9],5:[40,10]};
function setSails(){while(G.sails.children.length){const o=G.sails.children[0];o.geometry.dispose();G.sails.remove(o)}
 const f=FLY[S.fly],j=JIB[S.jib],spin=f&&f.sp,[bs,tws0]=spin?TRIM[CODE[S.fly]]||[36,10]:[0,9],tA=twaNow(),boom=!S.main?0:spin?bs+Math.max(-6,Math.min(6,.25*(tA-({A:115,a:132,V:140,6:148,S:133,5:145}[CODE[S.fly]]||140)))):f&&f.fly?lin([[65,8],[95,16],[125,27],[170,45]],Math.max(65,tA)):lin([[45,3],[60,7],[80,16],[100,27],[120,38],[150,56],[180,70]],Math.max(45,tA)),ba=rad(boom);
 // boom and mainsheet
 const by=2.66,g0=V(ms(by)+.1,by-.09,0),dir=new T.Vector3(-Math.cos(ba),0,lee*Math.sin(ba)),end=g0.clone().addScaledVector(dir,4.62),bm=add(G.sails,new T.CylinderGeometry(.065,.075,4.62,16),M('#1a1b1f',.3,.1),'Boom');bm.position.copy(g0).lerp(end,.5);bm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
 const sh=(a,b,r=.007,m=mRope)=>tube(G.sails,[a,b],r,m,'Sheet');vang(V(ms(1.7)+.085,1.68,0),g0.clone().addScaledVector(dir,1.48).add(new T.Vector3(0,-.075,0)));strut(V(ms(1.7)+.075,1.68,0),g0,dir);
 sh(g0.clone().addScaledVector(dir,4.35),V(9.45,.74,boom>10?lee*.7:0),.014);
 if(S.main){const q=MAIN[S.main],wf=W(q.w),rows=[];for(let i=0;i<=NR+8;i++){const t=i/(NR+8),y=by+q.P*t,w=wf(t),al=ba+rad(tws0*t),d=new T.Vector3(-Math.cos(al),0,lee*Math.sin(al)),no=new T.Vector3(Math.sin(al),0,lee*Math.cos(al)),L=V(ms(y)+.09,y,0),r=[];for(let k=0;k<=NC;k++){const c=k/NC;r.push(L.clone().addScaledVector(d,w*c).addScaledVector(no,w*cam8(c)*(.03+.09*Math.min(1,t*4))))}rows.push(r)}putSail(rows,'main','#24262c','','Mainsail');if(q.cut){const e=rows[0][NC],o=rows[0][0],R=q.cut>2?.12:.07,m=M('#24262c',.8),n=9;add(G.sails,new T.TubeGeometry(new T.CatmullRomCurve3(range(0,1,n).map(t=>o.clone().lerp(e,t*.97+.01).add(new T.Vector3(0,.02+.012*(Math.round(t*n)%2),lee*.03)))),40,R,10),m,'Reefed cloth');sh(e,g0.clone().addScaledVector(dir,4.45),.006)}}
 const stay0=V(.1,1.22,0),stay1=V(ms(13.94)-.08,13.94,0),sd=stay1.clone().sub(stay0).normalize();
 if(j){const c=lineSail(j,stay0.clone().addScaledVector(sd,.1+(j.up||0)),sd,lin([[45,10],[70,15],[100,25],[130,35],[180,45]],Math.max(45,tA)),8,.12,S.jib==='STO'?'storm':'jib'+(j.b?'b':''),j.n);sh(c,V(4.5,1.28,lee*.92))}
 // bowsprit slides out for the flying sails, starboard of the stem
 const out=f&&!f.ss,tipS=out?-1.37:-.12;tube(G.sails,[V(.6,1.115,.28),V(tipS,1.115,.28)],.057,mBlack,'Bowsprit');{const c=add(G.sails,new T.CylinderGeometry(.064,.064,.05,28),mBlack,'Bowsprit end');c.rotation.z=Math.PI/2;c.position.copy(V(tipS,1.115,.28))}{const rp=M('#ddd8cb',.9),a=V(tipS+.05,1.055,.28),b=V(.03,.475,0);if(out)tube(G.sails,[a,b],.009,rp,'Bobstay');else add(G.sails,new T.TubeGeometry(new T.CatmullRomCurve3([a,V(-.1,.7,.275),V(-.09,.3,.24),V(-.05,.15,.15),V(.0,.22,.06),b],false,'catmullrom',.5),60,.011,10),rp,'Bobstay')}
 const head=f&&f.frac?V(ms(14.05)-.12,14.05,0):V(ms(15.1)-.12,15.1,0);
 if(f&&f.fly){const t=V(-1.33,1.32,.28),d=head.clone().sub(t).normalize(),c=lineSail({...f,r:f.r||.35},t,d,lin([[60,14],[95,17],[125,25],[170,34]],Math.max(60,tA)),13,.13,S.fly==='C65A'?'c65':'code',f.n);sh(t.clone().addScaledVector(d,f.l),head,.005,mGrey);sh(c,V(8.6,1.12,lee*1.45))}
 if(f&&(f.ss||f.plus)){const t=V(.95,1.4,0),d=V(ms(13)-.1,13,0).sub(t).normalize();sh(lineSail({...FLY.SSSA,r:.3},t,d,24,14,.13,'sss','Spinnaker staysail'),V(6,1.2,lee*1.3))}
 if(spin){const P=SPIN[f.frac||f.tight?'A3':S.fly.startsWith('A2')?'A2':S.fly==='A5A'?'A5':'A15'];let t0=V(-1.33,1.45,.28);const L0=head.distanceTo(t0);if(L0>f.u*.985)t0.lerp(head,1-f.u*.985/L0);const L=head.distanceTo(t0),k=L*Math.sqrt(Math.max(0,f.u/L-1)*.405),cy=t0.y+Math.max(.7,(f.u-f.e)*(P.ck||.42)),rows=[],N=46,n=36,turn=curve(P.turn);
  tube(G.sails,[V(-1.35,1.12,.28),t0],.006,mRope,'Tack line');
  // each level is a round-edged section with a flatter middle; its chord runs from luff to leech, so luff and leech stay clean curves
  const sect=t=>{const T0=turn(t),q=[[0,0]];let a=0,b=0;for(let c=1;c<=n;c++){const u=2*(c-.5)/n-1,h=-T0/2*(.62*u+.38*u*u*u);a+=Math.cos(h)/n;b+=Math.sin(h)/n;q.push([a,b])}return{q,a,b,r:Math.hypot(a,b)}};
  // A1.5 and A2: rounder edges that open quickly from the head and stay full into the shoulders, as in the photos. The luff bow is solved so its length is the measured one
  const arch=(c,a,b)=>t=>1-(t<c?Math.pow((c-t)/c,a):Math.pow((t-c)/(1-c),b)),rnd=arch(.5,2,2.35),lr=arch(.58,2,2.5);let kr=0;
  if(P.rd){const len=a=>{let l=0,p=t0;for(let i=1;i<=80;i++){const t=(1-Math.cos(Math.PI*i/80))/2,q=t0.clone().lerp(head,t).add(new T.Vector3(P.fw,0,-lee*P.ww).multiplyScalar(a*rnd(t)));l+=q.distanceTo(p);p=q}return l};let lo=0,hi=4;for(let i=0;i<30;i++){kr=(lo+hi)/2;len(kr)<f.u?lo=kr:hi=kr}}
  const luff=t=>P.rd?t0.clone().lerp(head,t).add(new T.Vector3(P.fw,0,-lee*P.ww).multiplyScalar(kr*rnd(t))):t0.clone().lerp(head,t).add(new T.Vector3(P.fw,0,-lee*P.ww).multiplyScalar(k*Math.pow(Math.sin(Math.PI*Math.pow(t,1.08)),.92)));
  // leech: one flat bow from clew to head, so it can never snake from any side. Measured foot and half width fix its two ends of freedom
  const fc=f.f*sect(0).r,cz=lee*P.cl,clew=V(0,cy,cz);clew.x=t0.x-Math.sqrt(fc*fc-(cz-t0.z)**2);
  const mid=luff(.5),hc=f.h*sect(.5).r,mz=lee*P.ml,mx=mid.x-Math.sqrt(Math.max(1,hc*hc-(mz-mid.z)**2)),bow=new T.Vector3(mx-(clew.x+head.x)/2,0,mz-(clew.z+head.z)/2);
  const lch=t=>clew.clone().lerp(head,t).addScaledVector(bow,P.rd?lr(t)/lr(.5):3*t*(1-t)*((1-t)*P.lo+t*(8/3-P.lo)));
  for(let i=0;i<=N;i++){const t=P.rd?(1-Math.cos(Math.PI*i/N))/2*.75+.25*i/N:1-Math.pow(1-i/N,1.25),p=luff(t),e=lch(t),c0=sect(t),dx=p.x-e.x,dz=lee*(e.z-p.z),D=Math.hypot(dx,dz),g=D/c0.r,m=Math.atan2(dz,dx)-Math.atan2(c0.b,c0.a),cs=Math.cos(m)*g,sn=Math.sin(m)*g;
   rows.push(c0.q.map(([a,b],c)=>{const q=c/n;return new T.Vector3(p.x-(a*cs-b*sn),p.y+(e.y-p.y)*q+Math.sin(Math.PI*q)*(t<.3?-P.foot*Math.pow(1-t/.3,2):.22*Math.sin(Math.PI*(t-.3)/.7)),p.z+lee*(a*sn+b*cs))}))}
  const g=grid(rows,(v,t,c)=>[c,t]);const o=add(G.sails,g,spinMat(P),f.n);o.receiveShadow=false;
  tube(G.sails,rows.map(q=>q[0].clone()),.012,P.edge,'Luff tape');tube(G.sails,rows.map(q=>q[n].clone()),.01,P.edge,'Leech tape');
  sh(rows[0][n],V(9.6,1.05,lee*1.45),.006);sh(rows[0][n],V(-1.4,1.15,.28),.004)}

 const L=[MAIN[S.main],j,f].filter(Boolean);$('area').textContent=L.reduce((a,b)=>a+b.a,0).toFixed(1);$('ownv').textContent=L.length?$('area').textContent+' m²':'none';$('sailinfo').innerHTML=L.map(q=>`<dt>${q.n}</dt><dd>${q.a.toFixed(2)} m²</dd>`).join('')||'<dt>No sails set</dt><dd>0 m²</dd>';
 for(const k of['main','jib','fly'])$('s-'+k).value=S[k]}
// ---------- wind, ideal angle and heel, centre of gravity ----------
// Crossover chart: "Tenet sail crossover chart 2025 (with A3) v1.0". One letter per 5° of true wind angle, 35° to 170°.
// 1 2 3 jibs, r reefed J3, T jib top, C Code 65, A A3, a reefed A3, V A1.5, 6 A2, S A2 with staysail, 5 A5
const XO={2:'111111111CCCCAAAVVVVVVVVVVVV', 4:'11111111CCCCCAAVVVVVVVVVVVVV', 5:'11111111CCCCCAAVVVVVVVVVVVVV', 6:'1111111CCCCCCAAVVVVVVVVVVVVV', 7:'1111111CCCCCCAAVVVVVVVVVVVVV', 8:'111111CCCCCCCAAAVVVVVVVVVVVV', 9:'111111CCCCCCCAAAVVVVVVV66VVV', 10:'111111CCCCCCCAAAVVVVVVV66666', 11:'111111CCCCCCCAAAVVVVVVV66666', 12:'111111TTTCCCCCAAA6SSSS666666', 13:'222222TTTTCCCCAAA6SSSS666666', 14:'2222222TTTTCCCAAA6SSSS666666', 15:'2222222TTTTTCCCAA66SSS666666', 16:'22222222TTTTTCCCAA6SSS666666', 17:'22222222TTTTTCCCAA6SSS666666', 18:'22222222TTTTTTCCCAA6SS666666', 19:'22222222TTTTTTCCCAA6SS666666', 20:'222222222TTTTTTCCAA6SS666666', 21:'333333322TTTTTTCCAA6SS666666', 22:'3333333333TTTTTTCCAA55566666', 23:'3333333333TTTTTTCCAA55566666', 24:'3333333333333TTTCCAAA5555666', 25:'33333333333333333CAAA5555666', 26:'33333333333333333CCAA5555666', 27:'rr333333333333333CCaa5555555', 28:'rrrr33333333333333Caa5555555', 29:'rrrrrrr333333333333aa5555555', 30:'rrrrrrrrrr3333333333aa555555', 35:'rrrrrrrrrrrrr3333333aa555555'},XR=Object.keys(XO).map(Number);
const CODE={J1A:'1',J2B:'2',J2A:'2',J3A:'3',J3R:'r',C65A:'C',JTA:'T',A2B:'6',A2S:'S',A15A:'V',A3A:'A',A3R:'a',A5A:'5'},SAILOF={1:['J1A',''],2:['J2B',''],3:['J3A',''],r:['J3R',''],T:['J2B','JTA'],C:['','C65A'],A:['','A3A'],a:['','A3R'],V:['','A15A'],6:['','A2B'],S:['','A2S'],5:['','A5A']};
const mainAt=(w,a)=>w>=35&&a<=75?'M2R2':w>=(a<=75?25:a<=105?28:30)?'M2R1':'M2';
const rowOf=w=>XR.reduce((q,r)=>r<=w?r:q,2);
// true wind angles where the chart has this set of sails up at this wind speed
function cells(w,s=S){const k=s.fly?CODE[s.fly]:CODE[s.jib],o=[];if(!k||!s.main)return o;const r=XO[rowOf(w)];for(let i=0;i<28;i++){const a=35+5*i;if(r[i]===k&&mainAt(w,a)===s.main)o.push(a)}return o}
// best beat and gybe angles: 2026 ORC double-handed certificate to 24 kn, then the owner's own chart downwind
const BEAT=curve([[4,48.7],[6,46.2],[8,41.4],[10,39.8],[12,38.8],[14,38.4],[16,38.3],[20,39.5],[24,41]]),GYBE=curve([[4,139.7],[6,142.9],[8,146.9],[10,148.7],[12,152.1],[14,154.3],[16,153.2],[20,144],[24,143.6],[26,150],[28,155],[30,160]]);
function ideal(w,s=S){const c=cells(w,s);if(!c.length)return null;const dn='V6S5'.includes(CODE[s.fly])&&s.fly,up=!s.fly&&c[0]<=40,runs=[];for(const a of c){const l=runs[runs.length-1];l&&a===l[1]+5?l[1]=a:runs.push([a,a])}const g=dn?GYBE(w):0,off=u=>dn?Math.max(u[0]-g,g-u[1],0):up?u[0]:u[0]-u[1],[lo,hi]=runs.sort((u,v)=>off(u)-off(v))[0];return{lo,hi,up,dn:!!dn,twa:up?Math.min(BEAT(w),hi):dn?Math.max(lo,Math.min(hi,GYBE(w))):(lo+hi)/2}}
// heel from the ORC Speed Guide, double-handed, 2025. Rows: true wind angle, then heel at 6, 8, 10, 12, 14, 16, 20 and 24 kn
const HT=[[40,6.4,12.1,13.7,18.9,20.5,20.6,20.6,20.5],[52,10.7,14.2,19.1,19.5,22.9,23,23.1,25.1],[60,11.5,14.7,22.1,18.3,22.7,23.6,24.1,26.1],[70,11.1,19,21.2,23.9,20.5,24.5,25,25.1],[75,10.7,18.1,20,23.8,19.3,23.1,25.3,25.7],[80,10,17,18.5,24,25,21.5,25.5,26.4],[90,8.6,14.6,15.3,21.3,25.9,26.2,24,26.9],[110,7.3,13.5,14.8,20.7,21.9,19.8,27.8,29.1],[120,5,9.3,13.5,18.4,18.3,21.8,22,27.1],[135,1.3,3.4,5.4,7.6,10.1,13.1,21.2,22.1],[150,2.7,3.1,3.1,2.8,1.8,2.6,4.8,7.9],[165,2,2.1,2.3,2.5,2.8,3.1,.4,1.4]],HW=[6,8,10,12,14,16,20,24];
function heelAt(w,a){w=Math.max(6,Math.min(24,w));let j=0;while(j<6&&w>HW[j+1])j++;const f=(w-HW[j])/(HW[j+1]-HW[j]),h=HT.map(r=>[r[0],r[j+1]*(1-f)+r[j+2]*f]);let i=0;while(i<h.length-2&&a>h[i+1][0])i++;const g=Math.max(0,Math.min(1,(a-h[i][0])/(h[i+1][0]-h[i][0])));return h[i][1]*(1-g)+h[i+1][1]*g}
// target speed in knots. Up to 24 kn: ORC double-handed certificate of 3 May 2026, with beat and run speeds from VMG and angle. From 25 kn: the owner's polar of July 2026
const TW=[4,6,8,10,12,14,16,20,24],TA=[52,60,75,90,110,120,135,150],TV=[[3.8,5.31,6.27,6.76,7.14,7.31,7.39,7.46,7.43],[4.2,5.72,6.62,7.05,7.33,7.53,7.63,7.74,7.74],[4.59,6.09,6.96,7.41,7.63,7.8,8.03,8.27,8.38],[4.67,6.19,7.1,7.59,7.99,8.25,8.44,8.75,9.06],[4.34,5.93,7.05,7.68,8.2,8.57,9,9.81,10.43],[4.09,5.81,6.97,7.64,8.22,8.77,9.33,10.39,11.54],[3.61,5.19,6.46,7.29,7.87,8.46,9.16,11.1,13.11],[2.99,4.36,5.54,6.53,7.28,7.78,8.27,9.69,12.27]],UPV=[2.37,3.38,4.14,4.66,4.99,5.12,5.18,5.2,5.08],RUNV=[2.59,3.78,4.79,5.66,6.33,6.77,7.18,8.39,10.63],
 PA=[30,35,40,45,50,60,70,80,90,100,110,120,130,140,150,160,170,180],PV={25:[5.31,6.18,7.11,7.66,7.98,8.51,8.79,9.02,9.37,9.96,10.66,11.63,12.66,12.76,12.3,10.66,8.1,7.52],30:[5.31,6.18,7.18,7.7,8.1,8.75,8.92,9.28,9.56,10.36,11.19,12.25,13.14,13.8,13.08,11.41,8.45,7.98],35:[5.31,6.18,7.18,7.7,8.1,8.75,9,9.28,9.56,10.36,11.19,12.25,13.14,13.8,13.08,11.41,8.45,7.98]};
const lin=(p,a)=>{if(a<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(a<=p[i][0])return p[i-1][1]+(p[i][1]-p[i-1][1])*(a-p[i-1][0])/(p[i][0]-p[i-1][0]);return p[p.length-1][1]};
function speedAt(w,a){const at=v=>{if(PV[v])return lin(PA.map((q,i)=>[q,PV[v][i]]),a);const j=TW.indexOf(v),b=BEAT(v),g=GYBE(v),run=q=>RUNV[j]/-Math.cos(rad(q));if(a>Math.max(g,150))return run(a);return lin([[b,UPV[j]/Math.cos(rad(b))],...TA.map((q,i)=>[q,TV[i][j]]),[g,run(g)]].sort((x,y)=>x[0]-y[0]),a)};return lin([...TW,25,30,35].map(v=>[v,at(v)]),Math.max(4,w))}
let dark=false,tws=14,WG=null,showW=true,showG=false;
const spans=ws=>{const o=[];for(const w of ws){const l=o[o.length-1];l&&w===l[1]+1?l[1]=w:o.push([w,w])}return o.map(([a,b])=>b===35?`${a} kn and up`:a===b?`${a}`:`${a} to ${b}`).join(', ').replace(/(\d)$/,'$1 kn')};
const KN=range(4,35,31);
// ---------- sail sets on the chart at this wind, shown as a selector over the picture ----------
const SHORT={1:'J1',2:'J2',3:'J3',r:'J3 reefed',T:'Jib top + J2',C:'Code 65',A:'A3',a:'A3 reefed',V:'A1.5',6:'A2',S:'A2 + staysail',5:'A5'},setKey=s=>s.main+'|'+s.jib+'|'+s.fly;
let course=39; // true wind angle held while the wind slider moves
// the angle picked with the slider; null means the ideal angle for the sails that are set
let aSet=null;
function nearest(w,a){return sets(w).sort((x,y)=>gap(x,a)-gap(y,a))[0].s}
// turn the wind: the sails follow the chart, and are trimmed again every 5 degrees
function steer(a){const was=Math.round(twaNow()/5);aSet=course=a;const k=setKey(S);if(!fixed())S={...nearest(tws,a)};if(setKey(S)!==k||Math.round(a/5)!==was)setSails();setWind(tws,!fixed())}
function sets(w){const r=XO[rowOf(w)],o=new Map();for(let i=0;i<28;i++){const a=35+5*i,c=r[i],s={main:mainAt(w,a),jib:SAILOF[c][0],fly:SAILOF[c][1]},k=setKey(s);if(!o.has(k))o.set(k,{k,s,c,runs:[]});const q=o.get(k).runs,l=q[q.length-1];l&&l[1]===a-5?l[1]=a:q.push([a,a])}return[...o.values()]}
const gap=(o,a)=>Math.min(...o.runs.map(([u,v])=>Math.max(u-a,a-v,0)));
function wear(s){if(setKey(s)!==setKey(S)){S={...s};setSails()}}
const fixed=()=>PRE.find(p=>setKey(p[1])===setKey(S));
// storm sails and no sails stay as chosen while the wind changes; the chart sets follow the wind
function preset(p,w){wear(p[1]);heel=p[3](w);$('heel').value=heel;setWind(w)}
function follow(w){const p=fixed();if(p)return preset(p,w);tws=w;if(aSet!==null)course=aSet;wear(nearest(w,course));setWind(w,true)}
const hold=()=>{const q=ideal(tws);if(q)course=q.twa};
// on a phone the picture moves up so the selector does not cover the hull
// a taller picture shows a wider field, so the boat keeps its width; under sail it also grows a little
function frame(){const w=stage.clientWidth,h=stage.clientHeight,nar=w<600&&h?Math.max(1,.9*h/w):1;cam.fov=2*Math.atan(Math.tan(rad(16))*Math.pow(nar,mode==='sail'||mode==='crew'||mode==='size'?.6:1))*180/Math.PI;cam.updateProjectionMatrix();if(w<600&&mode==='sail')cam.setViewOffset(w,h,0,Math.round(h*.09),w,h);else cam.clearViewOffset()}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let picked='';
// options that stay glide to their new place, new ones fade in and old ones fade out where they stood
function picker(){const el=$('sets'),was=!el.hidden;el.hidden=mode!=='sail';stage.classList.toggle('sets',!el.hidden);frame();if(el.hidden)return;
 const seen={},list=sets(tws).map(q=>({id:q.c+(seen[q.c]=(seen[q.c]||0)+1),k:q.k,h:`<b>${SHORT[q.c]}</b><small>${q.runs.map(([a,b])=>a===b?a+'°':`${a} to ${b}°`).join(', ')}${q.s.main==='M2'?'':q.s.main==='M2R1'?' · main reef 1':' · main reef 2'}</small>`})).concat(PRE.map(([n,s,t])=>({id:n,k:setKey(s),h:`<b>${n}</b><small>${t}</small>`,fx:1})));
 const on=setKey(S),sig=on+list.map(o=>o.id+o.k+o.h).join();if(sig===picked&&was)return;const first=!picked||!was||still;picked=sig;
 const live=[...el.children].filter(b=>!b.classList.contains('out')),old=new Map(live.map(b=>[b.dataset.id,{b,x:b.getBoundingClientRect().left,o:+getComputedStyle(b).opacity}])),keep=new Set(list.map(o=>o.id));
 for(const b of live)b.getAnimations().forEach(a=>a instanceof CSSTransition||a.cancel());
 const gone=live.filter(b=>!keep.has(b.dataset.id));for(const b of gone){b.classList.add('out');b.setAttribute('aria-hidden',true);b.tabIndex=-1;el.append(b)}
 let at=el.firstChild;for(const o of list){let b=old.get(o.id)&&old.get(o.id).b;if(!b){b=document.createElement('button');b.type='button';b.dataset.id=o.id;if(o.fx)b.className='fx'}
  if(b.dataset.h!==o.h){b.innerHTML=o.h;b.dataset.h=o.h}b.dataset.k=o.k;b.setAttribute('aria-pressed',o.k===on);if(b===at)at=at.nextSibling;else el.insertBefore(b,at)}
 const cur=[...el.children].find(b=>b.dataset.k===on&&!b.classList.contains('out'));if(cur){if(cur.offsetLeft<el.scrollLeft)el.scrollLeft=cur.offsetLeft-8;else if(cur.offsetLeft+cur.offsetWidth>el.scrollLeft+el.clientWidth-46)el.scrollLeft=cur.offsetLeft+cur.offsetWidth-el.clientWidth+50}
 const x0=el.getBoundingClientRect().left,T={duration:280,easing:'cubic-bezier(.2,.8,.2,1)'};
 for(const b of gone){if(first){b.remove();continue}const q=old.get(b.dataset.id);b.style.left=q.x-x0+el.scrollLeft+'px';b.animate([{opacity:q.o,transform:'none'},{opacity:0,transform:'scale(.92)'}],{duration:170,easing:'ease-out',fill:'forwards'}).onfinish=()=>{b.remove();more()}}
 if(!first)for(const b of el.children){if(b.classList.contains('out'))continue;const q=old.get(b.dataset.id);if(!q)b.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],T);else{const d=q.x-b.getBoundingClientRect().left;if(Math.abs(d)>.5||q.o<1)b.animate([{opacity:q.o,transform:`translateX(${d}px)`},{opacity:1,transform:'none'}],T)}}
 more()}
// the row fades at the end while there is more to scroll to
function more(){const el=$('sets');el.classList.toggle('more',el.scrollWidth-el.clientWidth-el.scrollLeft>6)}
function setWind(w,snap){tws=w;$('tws').value=w;const q=ideal(w);if(snap&&q){heel=Math.round(heelAt(w,twaNow()));$('heel').value=heel}windView()}
function windView(){const q=ideal(tws),aN=twaNow(),el=(id,t)=>$(id).textContent=t;el('twsv',tws+' kn');el('heelv',heel+'°');el('heels',heel+'°');const code=S.fly?CODE[S.fly]:CODE[S.jib],hq=q&&Math.round(heelAt(tws,aN));el('twav',Math.round(aN)+'°');el('windv',`${tws} kn, ${Math.round(aN)}°`);$('twa').value=Math.round(aN);$('aideal').disabled=!q||aSet===null;
 el('tgtA',q?q.up||q.dn?`${Math.round(q.twa)}°`:q.lo===q.hi?`${q.lo}°`:`${q.lo} to ${q.hi}°`:'–');el('tgtH',q?`${hq}°`:'–');const sp=q&&speedAt(tws,aN),pin=q&&q.up&&aN<q.twa-1,vm=q&&!pin&&(aSet===null?q.up||q.dn:aN<=65||aN>=115)?Math.abs(sp*Math.cos(rad(aN))):0;for(const k of['tgtS','dsp','aimv'])el(k,q?`${pin?'under ':''}${sp.toFixed(1)} kn`:'–');el('tgtV',vm?`${vm.toFixed(1)} kn`:'–');el('tgtVl',aN>90?'VMG downwind':'VMG upwind');$('tgtVb').style.visibility=vm?'visible':'hidden';
 const all=KN.filter(w=>cells(w).length),up=KN.filter(w=>cells(w).some(a=>a<=45)),any=all.length>0;
 el('rng',any?spans(up.length?up:all):'Not on your chart');el('rngs',any&&up.length&&up.length<all.length?`Upwind. Reaching: ${spans(all)}.`:any?up.length?'Upwind and reaching.':'':code||S.jib==='J2R'||S.jib==='STO'?S.main?'This set of sails is not on the crossover chart.':'The crossover chart always has the mainsail up.':'Set a headsail or flying sail.');
 el('tgtN',q&&q.up&&aN<q.twa-1?`${Math.round(aN)}° is closer to the wind than her ideal ${Math.round(q.twa)}°, so she slows down and loses VMG.`:q?tws<6?'Heel is the figure for 6 kn, the lowest in the ORC guide.':tws>24?`Heel is the figure for 24 kn, the highest in the ORC guide.${q.up?' So is the angle.':''}`:'':any?`Outside this set's range at ${tws} kn.`:'');
 $('hideal').disabled=!q;chart(q,aN);picker();dials(q,hq);cog();wedge(q);seaText()}
// ---------- crossover chart in the colours of the owner's own chart; this set's cells are outlined, and a tap picks the wind and the sails ----------
const XW=[2,...range(4,35,31)],XC={1:['J1','#bfefad'],2:['J2','#a0f5eb'],3:['J3','#66c6ff'],r:['J3r','#5ba6d8'],T:['JT','#99d9ff'],C:['C65','#a0e886'],A:['A3','#fced83'],a:['A3r','#ded077'],V:['A1.5','#fcdeed'],6:['A2','#f59eca'],S:['A2S','#d78bb0'],5:['A5','#ef5fa7']};
function chart(q,aN){const cw=10,chh=6.4,x0=26,y0=4,n=XW.length,H=n*chh,yy=i=>y0+H-(i+1)*chh,k0=S.fly?CODE[S.fly]:CODE[S.jib],at=(i,a)=>i<0||i>=n||a<0||a>27?'':XO[rowOf(XW[i])][a],rf=(i,a)=>mainAt(XW[i],35+5*a),on=(i,a)=>at(i,a)===k0&&rf(i,a)===S.main;
 let o='',bd='',re='',ol='';const runs={};
 for(let i=0;i<n;i++){let a=0;while(a<28){let b=a;const c=at(i,a);while(at(i,b+1)===c)b++;(runs[c]=runs[c]||[]).push([i,a,b-a+1]);o+=`<rect x="${x0+a*cw}" y="${yy(i).toFixed(1)}" width="${(b-a+1)*cw+.3}" height="${chh+.3}" fill="${XC[c][1]}"/>`;a=b+1}
  for(let a=0;a<28;a++){const X=x0+a*cw,Y=yy(i),r=`M${X+cw} ${Y.toFixed(1)}v${chh}`,t=`M${X} ${Y.toFixed(1)}h${cw}`;if(a<27){if(at(i,a+1)!==at(i,a))bd+=r;if(rf(i,a+1)!==rf(i,a))re+=r}if(i<n-1){if(at(i+1,a)!==at(i,a))bd+=t;if(rf(i+1,a)!==rf(i,a))re+=t}
   if(on(i,a)){if(a>26||!on(i,a+1))ol+=r;if(!a||!on(i,a-1))ol+=`M${X} ${Y.toFixed(1)}v${chh}`;if(i>n-2||!on(i+1,a))ol+=t;if(!i||!on(i-1,a))ol+=`M${X} ${(Y+chh).toFixed(1)}h${cw}`}}}
 // each name sits in the middle of one of the widest rows of its area
 const nm=Object.entries(runs).map(([c,l])=>{const w=Math.max(...l.map(u=>u[2])),av=l.reduce((t,u)=>t+u[0]*u[2],0)/l.reduce((t,u)=>t+u[2],0),u=l.filter(u=>u[2]>=w*.55&&u[0]<n-1).sort((x,y)=>Math.abs(x[0]-av)-Math.abs(y[0]-av))[0]||l[0];return`<text class="nm" x="${x0+(u[1]+u[2]/2)*cw}" y="${(yy(u[0])+chh/2+3.2).toFixed(1)}" text-anchor="middle">${XC[c][0]}</text>`}).join('');
 const iw=XW.indexOf(tws<4?2:tws),ly=yy(iw)+chh/2;
 $('xo').innerHTML=`<svg viewBox="0 0 310 ${H+24}" role="img" aria-label="Sail crossover chart: true wind angle across, wind speed up"><g shape-rendering="crispEdges">${o}</g><path d="${bd}" class="bd"/><path d="${re}" class="rf"/><path d="${ol}" class="on"/>${nm}<path d="M${x0} ${ly}h280" class="now"/><circle cx="${x0+(Math.max(35,Math.min(172,aN))-32.5)/5*cw}" cy="${ly}" r="4.5" class="dot"/>${[10,20,30].map(w=>`<text x="${x0-5}" y="${yy(XW.indexOf(w))+chh/2+4}" text-anchor="end">${w}</text>`).join('')}${[40,70,100,130,160].map(a=>`<text x="${x0+((a-32.5)/5)*cw}" y="${y0+H+15}" text-anchor="middle">${a}°</text>`).join('')}</svg>`}
function dials(q,hq){const sd=-lee,P=(a,r)=>[60+sd*r*Math.sin(rad(a)),62-r*Math.cos(rad(a))].map(v=>v.toFixed(1)),arc=(a,b,r,R)=>{const f=b-a>180?1:0,[A,B,c,d]=[P(a,R),P(b,R),P(b,r),P(a,r)],s=sd>0?1:0;return`M${A}A${R} ${R} 0 ${f} ${s} ${B}L${c}A${r} ${r} 0 ${f} ${1-s} ${d}Z`};
 let w='<circle cx="60" cy="62" r="46" class="ring"/><path d="M60 38C68 48 70 58 69 84H51C50 58 52 48 60 38Z" class="boat"/>';const aN=twaNow();if(q)w+=`<path d="${arc(Math.max(0,q.lo-2.5),Math.min(180,q.hi+2.5),41,51)}" class="band"/>`;{const t=P(aN,56),e=P(aN,30),l=P(aN-9,40),r=P(aN+9,40);w+=`<path d="M${t}L${P(aN,38)}" class="ar"/><path d="M${e}L${l}L${r}Z" class="tip"/>`}
 const one=q&&(q.up||q.dn||q.lo===q.hi),it=q?one?`${Math.round(q.twa)}°`:`${q.lo}–${q.hi}°`:'–',man=aSet!==null||!q;
 $('dw').innerHTML=w;$('dwl').textContent=man?'Wind angle':'Ideal wind angle';$('dwt').textContent=man?`${Math.round(aN)}°`:it;$('dws').textContent=man&&q?(one?Math.abs(aN-q.twa)<=2:aN>=q.lo-2.5&&aN<=q.hi+2.5)?'on target':`ideal ${it}`:'';
 const Q=(a,r)=>[60+lee*r*Math.sin(rad(a)),70-r*Math.cos(rad(a))].map(v=>v.toFixed(1));let h=`<path d="M${Q(-32,50)}A50 50 0 0 ${lee>0?1:0} ${Q(32,50)}" class="arcl"/>`;for(const a of[-30,-20,-10,0,10,20,30])h+=`<path d="M${Q(a,a%30?47:45)}L${Q(a,53)}" class="tk"/>`;
 if(q){const a=Math.max(0,hq-2),b=hq+2,s=lee>0?1:0;h+=`<path d="M${Q(a,57)}A57 57 0 0 ${s} ${Q(b,57)}L${Q(b,44)}A44 44 0 0 ${1-s} ${Q(a,44)}Z" class="band"/>`}
 h+=`<g transform="rotate(${lee*heel} 60 70)"><path d="M60 70V18" class="ar"/><path d="M38 66C40 80 50 85 60 85S80 80 82 66Z" class="boat"/><path d="M58.5 85h3v14h-3z" class="boat"/></g>`;$('dh').innerHTML=h;$('dht').textContent=`${heel}°`;$('dhs').textContent=q?Math.abs(heel-hq)<=2?'on target':`ideal ${hq}°`:'heel now'}
// ---------- wind angle drawn on the water, windward side ----------
function wedge(q){if(!WG){WG=new T.Group();scene.add(WG)}while(WG.children.length){const o=WG.children[0];o.geometry.dispose();WG.remove(o)}WG.userData.lab=null;WG.visible=showW&&mode==='sail';const aN=twaNow();
 const sz=-lee,at=(a,r,y=.2)=>new T.Vector3(r*Math.cos(rad(a)),y,sz*r*Math.sin(rad(a))),mk=(tri,col,op)=>{const g=new T.BufferGeometry().setFromPoints(tri);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col,side:T.DoubleSide,transparent:true,opacity:op,depthWrite:false,fog:false}));m.renderOrder=3;WG.add(m)},sect=(a,b,r,R,col,op)=>{const n=Math.max(2,Math.ceil((b-a)/3)),t=[];for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;t.push(at(u,r),at(u,R),at(v,R),at(u,r),at(v,R),at(v,r))}mk(t,col,op)};
 const ink=dark?0xf1f1f6:0x121217;sect(0,180,8.62,8.7,ink,.4);if(q)sect(Math.max(0,q.lo-2.5),Math.min(180,q.hi+2.5),7.2,8.6,0x2fa35c,.6);
 const d=a=>at(aN,a,.24),n=new T.Vector3(-Math.sin(rad(aN)),0,sz*Math.cos(rad(aN))),off=(v,k)=>v.clone().addScaledVector(n,k);mk([off(d(12.6),.13),off(d(12.6),-.13),off(d(8.3),-.13),off(d(12.6),.13),off(d(8.3),-.13),off(d(8.3),.13)],ink,1);mk([off(d(8.5),.55),off(d(8.5),-.55),d(6.7)],ink,1);
 WG.userData.lab=[{w:d(12.9)},!q||aSet!==null||q.up||q.dn||q.lo===q.hi?`TWA ${Math.round(aN)}°`:`TWA ${q.lo} to ${q.hi}°`,`true wind, ${tws} kn`];labels()}
// ---------- centre of gravity: 45 mm above the waterline and 3,978 kg on the certificate; fore and aft is estimated ----------
let CG=null;const CGB=[5.7,.045,0,3978];
function cog(){if(!CG){const t=tex(128,128,(x,w)=>{const c=w/2,r=52;x.clearRect(0,0,w,w);x.beginPath();x.arc(c,c,r+7,0,7);x.fillStyle='#fff';x.fill();for(let i=0;i<4;i++){x.beginPath();x.moveTo(c,c);x.arc(c,c,r,i*Math.PI/2,(i+1)*Math.PI/2);x.fillStyle=i%2?'#fff':'#121217';x.fill()}x.beginPath();x.arc(c,c,r,0,7);x.lineWidth=7;x.strokeStyle='#121217';x.stroke()});CG=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,depthWrite:false,transparent:true,fog:false}));CG.renderOrder=30;boat.add(CG)}
 let b=[...CGB];const add=(m,s,y,z)=>{const M=b[3]+m;b=[(b[0]*b[3]+s*m)/M,(b[1]*b[3]+y*m)/M,(b[2]*b[3]+z*m)/M,M]};if(mode==='crew'){C.p.forEach((q,i)=>{const f=FIG[i].position;add(q.kg,q.s,f.y+.35,f.z)});if(C.b!=='none')add(300,6.83,.19,(C.b==='wind'?-1:1)*lee*1.33);const g=stackOf();if(g){const q=GA[GK.at],a=g.kg-GK.gear;add(g.kg,q[1],q[3],-q[2]*lee);add(-a,2.75,.3,0);add(-GK.gear,4.6,.3,0)}}
 CG.position.copy(V(b[0],b[1],b[2]));CG.scale.setScalar(mode==='size'?.8:.62);CG.visible=showG&&['sail','size','crew'].includes(mode);CG.userData.d=b;const side=Math.abs(b[2])*100;
 const rows=[['From the bow',b[0].toFixed(2)+' m'],['Above the waterline',Math.round(b[1]*1000)+' mm'],...(mode==='crew'?[['Off the centreline',side<.5?'0 cm':`${side.toFixed(0)} cm to ${b[2]*lee<0?'windward':'leeward'}`],['Total weight',Math.round(b[3]).toLocaleString('en')+' kg']]:[])].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');if(mode==='crew')$('cgc').innerHTML=rows;else $('cgs').innerHTML=rows;
 for(const k of['cg','ccg'])$(k).setAttribute('aria-pressed',showG)}
// the dials open and close with a tap in their corner. On a phone they start closed; the choice is remembered
let showD=!matchMedia('(max-width:820px)').matches;try{const v=localStorage.getItem('tenet-dials');if(v)showD=v==='1'}catch(e){}
function dialsShow(){$('dials').hidden=!showD||mode!=='sail';$('dt').hidden=mode!=='sail';$('dt').setAttribute('aria-pressed',showD);$('dt').title=showD?'Hide wind angle and heel':'Show wind angle and heel'}
function dialsSet(on){showD=on;try{localStorage.setItem('tenet-dials',on?'1':'0')}catch(e){}dialsShow()}
function windPanel(){$('dt').onclick=()=>dialsSet(!showD);$('dials').onclick=e=>{if(e.target.closest('#dtg'))return;dialsSet(false)};$('sea').innerHTML='<option value="wind">From the wind</option>'+Object.entries(SEA).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');$('plg').onclick=planeGo;$('sim').onclick=()=>{sim=!sim;seaText()};$('sea').onchange=e=>{seaPick=e.target.value;seaText()};$('tws').oninput=e=>follow(+e.target.value);$('twa').oninput=e=>steer(+e.target.value);$('aideal').onclick=()=>{aSet=null;setSails();setWind(tws,true);hold()};$('sets').onscroll=more;addEventListener('resize',more);$('sets').addEventListener('wheel',e=>{const el=$('sets');if(e.deltaY&&!e.shiftKey&&el.scrollWidth>el.clientWidth){el.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});$('sets').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=PRE.find(p=>setKey(p[1])===b.dataset.k);if(p)return preset(p,tws);aSet=null;wear(sets(tws).find(o=>o.k===b.dataset.k).s);setWind(tws,true);hold()};$('hideal').onclick=()=>setWind(tws,true);$('wa3').onclick=()=>{showW=!showW;$('wa3').setAttribute('aria-pressed',showW);dialsShow();windView()};for(const k of['cg','ccg'])$(k).onclick=()=>{showG=!showG;cog();labels()};
 $('xo').onclick=e=>{const r=e.currentTarget.querySelector('svg').getBoundingClientRect(),k=310/r.width,x=((e.clientX-r.left)*k-26)/10,i=XW.length-1-Math.floor(((e.clientY-r.top)*k-4)/6.4);if(x<0||x>=28||i<0||i>=XW.length)return;const w=Math.max(4,XW[i]),a=35+5*Math.floor(x),c=XO[rowOf(w)][Math.floor(x)];S={main:mainAt(w,a),jib:SAILOF[c][0],fly:SAILOF[c][1]};tws=w;aSet=course=a;const q=ideal(w);if(q&&q.up&&a<=q.twa+2)aSet=null;setSails();setWind(w,true)}}
// ---------- water ----------
const wg=new T.PlaneGeometry(2,2,110,110);wg.rotateX(-Math.PI/2);{const p=wg.attributes.position,f=u=>75*(.35*u+.65*u*u*u);for(let i=0;i<p.count;i++){p.setX(i,f(p.getX(i)));p.setZ(i,f(p.getZ(i)))}wg.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(p.count*3).fill(1),3))}wg.boundingSphere=new T.Sphere(new T.Vector3(),120);const water=new T.Mesh(wg,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0,transparent:true,opacity:.9,flatShading:false}));water.receiveShadow=true;scene.add(water);
function waves(t){const p=wg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=Math.min(1,Math.max(.25,(Math.hypot(x,z)-4)/9));p.setY(i,k*(.07*Math.sin(x*.7+z*.35+t)+.05*Math.sin(z*.95-x*.3+t*1.3)+.03*Math.sin(x*1.9+z*1.3-t*1.7))-.02)}p.needsUpdate=true;wg.computeVertexNormals()}
// ---------- wind and sea simulation: a wind sea of six wave trains, and the hull follows the water under it ----------
const SEA={flat:['Flat water',.06,2],slight:['Slight, 0.8 m',.8,3.8],moderate:['Moderate, 1.8 m',1.8,5.7],rough:['Rough, 3 m',3,7.3]};
let sim=!matchMedia('(prefers-reduced-motion:reduce)').matches,seaPick='wind',trains=[],seaA=0,seaKey='',gain=0,sT=0,sD=0,was=false,streak=null,mH=0,mP=0,mR=0;
// significant height and peak period, m and s: growth over 90 km of open water, capped at a fully grown sea
function seaNow(){if(SEA[seaPick])return SEA[seaPick].slice(1);const U=tws*.5144,g=9.81,X=g*9e4/(U*U);return[Math.min(.0016*Math.sqrt(X),.243)*U*U/g,Math.min(.286*Math.cbrt(X),7.14)*U/g]}
function twaNow(){if(aSet!==null&&mode!=='crew')return aSet;const q=ideal(tws);return q?q.twa:course}
// boat speed, m/s: the target speed, or a rough figure for sets that are not on the chart
const pace=a=>.5144*(ideal(tws)?speedAt(tws,a):Math.max(1.5,Math.min(a<60?6.8:a<120?9:tws>20?13:8.5,tws*(a<60?.62:a<120?.75:.6))));
function seaBuild(){const[H,Tp]=seaNow(),w0=2*Math.PI/Tp,m0=H*H/16,a=seaA;trains=[[.82,.14,-16],[.95,.27,9],[1.06,.25,-5],[1.27,.17,24],[1.6,.1,-33],[2.1,.07,38]].map(([f,v,d],i)=>{const w=w0*f,b=a+rad(d);return{a:Math.sqrt(2*m0*v),k:w*w/9.81,w,d:rad(d),x:-Math.cos(b),z:Math.sin(b),c:i*2.4}})}
function elev(x,z){let y=0;for(const q of trains){const s=Math.sin(q.k*(q.x*x+q.z*z)+q.c);y+=q.a*(s+.18*(s*s-.5))}return y*gain}
// fine ripples on top of the waves: a tiling normal map that drifts past
let rip=null;
function ripples(on){const m=water.material;if(on&&!rip){const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),d=x.createImageData(N,N),w=[[3,1,.5],[2,-3,.45],[5,2,.4],[-4,5,.35],[7,-3,.3],[6,8,.22],[-11,4,.18],[9,-12,.13],[15,7,.1]];for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=0,b=0;w.forEach(([p,q,h],n)=>{const k=Math.cos(2*Math.PI*(p*i+q*j)/N+n*1.7)*h/Math.hypot(p,q);a+=k*p;b+=k*q});const l=Math.hypot(a,b,2.2),o=(j*N+i)*4;d.data.set([127.5-a/l*127,127.5+b/l*127,2.2/l*127+128,255],o)}x.putImageData(d,0,0);
  rip=new T.CanvasTexture(c);rip.wrapS=rip.wrapT=T.RepeatWrapping;rip.anisotropy=8;const p=wg.attributes.position,u=wg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/7,-p.getZ(i)/7);u.needsUpdate=true}
 m.normalMap=on?rip:null;m.roughness=on?.58:.62;m.opacity=on?.95:.9;m.needsUpdate=true}
// ---------- planing and surfing ----------
// Planing is called from 11 kn: that makes her start downwind in 16 to 18 kn of wind and on a reach in 30 kn, as sailed.
const PLN=[9,11];
// Savitsky's formula for planing hulls, for 4,150 kg with crew, 2.5 m of working beam and the weight 4.2 m ahead of the transom.
// By boat speed in knots: share of the weight carried by the speed, bow-up trim (degrees), wetted length and rise (m)
const PLS=[[8, 0.06], [9, 0.08], [10, 0.11], [11, 0.13], [12, 0.16], [13, 0.19], [14, 0.23], [16, 0.31], [18, 0.4], [20, 0.49], [22, 0.57], [24, 0.63]],PLT=[[8, 0.0], [9, 0.06], [10, 0.12], [11, 0.19], [12, 0.27], [13, 0.35], [14, 0.44], [16, 0.61], [18, 0.73], [20, 0.77], [22, 0.73], [24, 0.63]],PLW=[[8, 9.8], [9, 9.8], [10, 9.8], [11, 9.8], [12, 9.8], [13, 9.8], [14, 9.8], [16, 9.1], [18, 8.4], [20, 7.8], [22, 7.4], [24, 7.1]],PLR=[[8, 0.0], [9, 0.001], [10, 0.002], [11, 0.004], [12, 0.006], [13, 0.01], [14, 0.015], [16, 0.029], [18, 0.048], [20, 0.07], [22, 0.092], [24, 0.111]];
let vS=0,vM=0,plT=0,spray=null;
const kLin=(t,k)=>k<=t[0][0]?t[0][1]:k>=t[t.length-1][0]?t[t.length-1][1]:lin(t,k),lifted=v=>v<4.1?Math.max(0,.06*(v-2)/2.1):kLin(PLS,v/.5144);
// Speed now: the slope of the wave under the hull pushes her on or holds her back; drag pulls her back towards the target.
// Over time the average stays at the target speed
function surf(dt,v0,a){const f=Math.max(0,Math.min(1,(a-95)/35));if(!vM)vM=v0;const n=v0+vS,slope=Math.tan(mP/.85);// gusts and lulls of about 15%, over 10 to 40 s
 const gu=Math.max(f,Math.min(1,(a-60)/30))*v0*.13*(Math.sin(sT*.16)+.7*Math.sin(sT*.37+1.3)+.4*Math.sin(sT*.61+4));vS+=(-9.81*slope*f-(.36-.3*lifted(n))*(vS-gu))*dt;vS=Math.max(-.28*v0,Math.min(4.4,vS*(a>60?1:.95)));
 vM+=(v0+vS-vM)*Math.min(1,dt/25);return Math.max(.6*v0,v0+vS-Math.max(-.5,Math.min(1.5,vM-v0)))}
// spray thrown out from where the hull meets the water, on both sides
function sprayStep(dt,v,P){const N=3600;if(!spray){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(N*3).fill(-60),3));const m=tex(64,64,(x,w)=>{const q=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.62)');q.addColorStop(.6,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');x.clearRect(0,0,w,w);x.fillStyle=q;x.fillRect(0,0,w,w)});
  spray=new T.Points(g,new T.PointsMaterial({map:m,size:.62,transparent:true,opacity:.2,depthWrite:false,fog:false}));spray.frustumCulled=false;spray.renderOrder=4;spray.userData={q:Array.from({length:N},()=>({y:-60})),i:0,e:0};scene.add(spray)}
 const u=spray.userData,p=spray.geometry.attributes.position.array;spray.visible=true;spray.material.color.set(dark?'#b9c4d4':'#ffffff');u.e=Math.min(400,u.e+dt*(P>.05?900+5200*P:0));const x0=-5.1+kLin(PLW,v/.5144);
 for(;u.e>1;u.e--){const sd=Math.random()<.5?-1:1,t=Math.random()**1.4,x=x0-t*4.2,s=Math.max(.6,Math.min(10,5.2-x)),q=u.q[u.i=(u.i+1)%N],h=1-.65*t,z=(beam(s)*(sd===lee?.96:.96*(1-.021*heel))+.02)*sd;q.x=x;q.z=z;q.y=elev(x,z)+.04;q.u=-v*(.45+.3*Math.random());q.w=sd*(.8+3*P*Math.random())*h;q.v=(.9+3.6*P*Math.random()**1.4)*h}
 u.q.forEach((q,i)=>{if(q.y>-50){q.v-=9.81*dt;q.x+=q.u*dt;q.y+=q.v*dt;q.z+=q.w*dt;if(q.v<0&&q.y<elev(q.x,q.z))q.y=-60}p[i*3]=q.x;p[i*3+1]=q.y;p[i*3+2]=q.z});spray.geometry.attributes.position.needsUpdate=true}
// the readout over the picture
function planeText(dt,v,show){const o=$('pln');if(o.hidden===show)o.hidden=!show;if(!show||(plT-=dt)>0)return;plT=.3;const l=lifted(v),kn=v/.5144;$('plv').textContent=(v/.5144).toFixed(1)+' kn now';$('plm').textContent=kn>=PLN[1]?'Planing':kn>=PLN[0]?'Semi-planing':'Not planing';$('pls').textContent=`${Math.round(l*100)}% lifted by speed`}
function simStep(dt){const on=sim&&mode==='sail';
 if(!on){if(was){was=false;gain=0;ripples(false);wg.attributes.color.array.fill(1);wg.attributes.color.needsUpdate=true;waves(0);if(streak)streak.visible=false;if(spray)spray.visible=false;vS=vM=0;planeText(0,0,false);wedge(ideal(tws))}flowStep(dt,false,0);return null}
 if(!was){was=true;ripples(true);seaKey='';gain=mH=mP=mR=0}
 // a new wind or sea state lets the old waves die down before the new ones build
 const wA=lee*rad(twaNow()),sw=Math.atan2(Math.sin(wA-seaA),Math.cos(wA-seaA));if(!seaKey)seaA=wA;else if(Math.abs(sw)>.001){seaA+=sw*Math.min(1,dt*2.5);for(const q of trains){q.x=-Math.cos(seaA+q.d);q.z=Math.sin(seaA+q.d)}}
 const key=[tws,seaPick].join();if(key!==seaKey){gain=Math.max(0,gain-dt*4);if(gain===0){seaKey=key;seaBuild()}}else gain=Math.min(1,gain+dt*.9);
 const a=twaNow(),up0=S.main||S.jib||S.fly,v0=up0?pace(a):.2;if(!up0)vS=vM=0;const v=up0?surf(dt,v0,a):v0,lf=lifted(v),P=Math.max(0,Math.min(1,(v/.5144-9.5)/6.5)),wx=-5.1+kLin(PLW,v/.5144);sT+=dt;sD+=v*dt;for(const q of trains)q.c=(q.c+(q.k*q.x*v-q.w)*dt)%(2*Math.PI);
 const[H]=seaNow(),nm=wg.attributes.normal.array;rip.offset.x=sD/7%1;rip.offset.y=sT*.05%1;water.material.normalScale.setScalar(Math.min(.75,.25+tws*.02));const p=wg.attributes.position.array,c=wg.attributes.color.array,cap=Math.max(0,Math.min(1,(tws-10)/14))*Math.min(1,H/.7),glow=dark?7:.62,ws=Math.min(1,v/4);
 for(let i=0;i<p.length;i+=3){const x=p[i],z=p[i+2],X=x+sD;let y=elev(x,z);if(P&&x<-4.3&&z<3&&z>-3){const l=-x-4.3,b=Math.exp(-z*z/1.6);y+=P*b*(.26*Math.exp(-(((l-5)/1.8)**2))-.2*Math.exp(-(((l-.8)/1.2)**2)))}p[i+1]=y+.018*Math.sin(X*2.1+z*1.4-sT*3)-.02;
  let f=0;if(cap){const n=.5+.5*Math.sin(X*1.3+z*.7-sT)*Math.sin(z*1.9-X*.4+sT*.6);f=Math.max(0,Math.min(1,(y/(H*.5+.01)-1.02+.55*n)*2.4))*cap}
  if(x<-4.3){const l=-x-4.3,e=1.15+.35*P+l*.1-Math.abs(z);if(e>0)f=Math.max(f,Math.min(1,e*1.6)*(1-.35*P)*Math.exp(-l/(13+20*P))*ws*(.5+.06*P+(.35+.1*P)*Math.sin(X*3.1+z*5)*Math.sin(z*7-X*1.7)))}
  else if(x<5.4){const e=Math.abs(z)-1.7*Math.sqrt(Math.max(0,Math.min(1,(5.4-x)/5)));if(e>-.3&&e<.5)f=Math.max(f,(x>wx+.3?1-P:1)*.45*ws*ws*(.6+.4*Math.sin(X*4+z*3)));if(P&&x<wx&&e>-.3&&e<.3+.35*(wx-x))f=Math.max(f,P*(.34+.36*Math.sin(X*3.3+z*4)*Math.sin(z*5-X)))}
  f*=.85;const sh=Math.max(.16,Math.min(1.1,.45+.3*y/(H*.5+.05)+1.25*(nm[i]*.45-nm[i+2]*.75)));c[i]=sh*(1-f)*.86+f*(.8+glow);c[i+1]=sh*(1-f)+f*(.8+glow*.9);c[i+2]=sh*(1-f)*1.05+f*(.8+glow*.8)}
 wg.attributes.position.needsUpdate=wg.attributes.color.needsUpdate=true;wg.computeVertexNormals();
 // hull: mean height, fore and aft slope and side slope of the water along the waterline
 let h=0,s1=0,s2=0,r1=0;for(const x of[-4.5,-3,-1.5,0,1.5,3,4.5]){const l=elev(x,-1),o=elev(x,1);h+=(l+o)/14;s1+=x*(l+o)/2;s2+=x*x;r1+=(o-l)/14}
 const u=Math.min(1,dt*5),dn=Math.max(0,(a-125)/45)*Math.min(1,tws/20);mH+=(h-mH)*u;mP+=(Math.atan(s1/s2)*.85-mP)*u;mR+=(-Math.atan(r1)*.6+gain*rad(dn*3.2)*Math.sin(sT*1.9)+gain*lee*rad(Math.min(1.8,tws*.07))*Math.sin(sT*.55)*Math.sin(sT*.23+1)-mR)*u;
 // the wind marks ride on the water
 if(WG&&WG.visible){for(const o of WG.children){const g=o.geometry.attributes.position;for(let i=0;i<g.count;i++)g.setY(i,elev(g.getX(i),g.getZ(i))+.16);g.needsUpdate=true;o.frustumCulled=false}const l=WG.userData.lab;if(l)l[0].w.y=elev(l[0].w.x,l[0].w.z)+.3}
 sprayStep(dt,v,P);planeText(dt,v,!!up0&&v0>4.3&&a>=80&&cam.position.y>0);const k=v/.5144;
 blow(dt,a,v);flowStep(dt,true,v0);return[(mH+kLin(PLR,k))*flQ,(mP+rad(kLin(PLT,k)))*flQ,mR*flQ]}
// streaks drift with the wind felt on board
function blow(dt,a,v){const N=150;if(!streak){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(N*6),3));g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(N*8),4));streak=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false}));streak.frustumCulled=false;streak.renderOrder=5;streak.userData.q=Array.from({length:N},(_,i)=>({x:Math.random()*34-17,y:.8+15*Math.random(),z:Math.random()*30-15,l:Math.random()}));scene.add(streak)}
 streak.visible=true;const U=tws*.5144,A=rad(a),vx=-U*Math.cos(A)-v,vz=lee*U*Math.sin(A),m=Math.hypot(vx,vz)||1,L=.35+m*.11,P=streak.geometry.attributes.position.array,K=streak.geometry.attributes.color.array,rgb=dark?[.8,.87,1]:[.1,.22,.36],op=Math.min(.75,.22+tws*.017),n=Math.round(N*Math.min(1,.3+tws/32));
 streak.userData.q.forEach((q,i)=>{q.x+=vx*dt*.6;q.z+=vz*dt*.6;q.l+=dt*.45;if(q.l>1||Math.abs(q.x)>19||Math.abs(q.z)>17){q.l=0;q.x=Math.random()*34-17-vx*.5;q.z=Math.random()*30-15-vz*.5;q.y=.8+15*Math.random()}
  const y=q.y+mH*.3+.12*Math.sin(sT*1.3+i);P.set([q.x,y,q.z,q.x-vx/m*L,y,q.z-vz/m*L],i*6);const e=i<n?op*Math.sin(Math.PI*q.l):0;K.set([...rgb,e,...rgb,0],i*8)});
 streak.geometry.attributes.position.needsUpdate=streak.geometry.attributes.color.needsUpdate=true}
const planeGo=()=>{aSet=null;const w=28,b=sets(w).filter(q=>q.s.fly).map(q=>{S={...q.s};tws=w;return[pace(twaNow()),q.s]}).sort((x,y)=>y[0]-x[0])[0];S={main:'',jib:'',fly:''};wear(b[1]);seaPick='wind';$('sea').value='wind';setWind(w,true);hold();seaText();if(innerWidth<=820)drawer(0);if(cam.position.y<.5)go(HOME.sail)};
function seaText(){$('simv').textContent=sim?'on':'off';$('sim').setAttribute('aria-checked',sim);$('seabox').hidden=$('a-sea').hidden=!sim;if(!sim)return;const[H,Tp]=seaNow();$('seav').textContent=seaPick==='flat'?'flat':H.toFixed(1)+' m';$('seat').textContent=seaPick==='flat'?'No waves to speak of.':`Waves of about ${H.toFixed(1)} m, one every ${Tp.toFixed(1)} s, coming with the wind.`}
// ---------- water flow below the waterline, shown while the simulation runs and the view is under water ----------
// Potential flow: source panels on the wetted hull with their mirror image above the surface, line sources for the
// thickness of the keel and rudders, and a lifting line with trailing vortices for their side force. No friction.
// Worked out in the heeled frame (x forward, y up from the water, z starboard), with the free stream at 1.
// Gori Racing folding propeller, 2 blades, 380 mm across, 265 mm pitch, left-handed. It opens and turns when motoring
var PR;function propInit(){const g=new T.Group(),mt=M('#a98a45',.3,.8,{side:T.DoubleSide});g.position.copy(V(7.43,-.665,0));G.under.add(g);
 const n=new T.Mesh(new T.CylinderGeometry(.036,.047,.125,32),mt);n.rotation.z=Math.PI/2;n.position.x=.018;g.add(n);for(const k of[-1,1]){const o=new T.Mesh(new T.CylinderGeometry(.008,.008,.082,16),M('#55565a',.4,.6));o.rotation.x=Math.PI/2;o.position.y=.02*k;g.add(o)}const bl=[0,1].map(k=>{const a=new T.Group(),h=new T.Group();a.rotation.x=k*Math.PI;h.position.y=.032;a.add(h);g.add(a);
  const rows=range(.034,.19,14).map(r=>{const t=(r-.034)/.156,c=.034+.052*Math.sin(Math.PI*Math.min(1,.12+t*.78))*(t>.86?Math.sqrt(Math.max(.02,1-((t-.86)/.14)**2)):1),b=Math.atan(.265/(2*Math.PI*r)),th=.0055*(1-.75*t);
   return range(0,1,18).map(u=>{const e=u*2*Math.PI,x=c/2*Math.cos(e),y=th*Math.sin(e);return new T.Vector3(x*Math.sin(b)+y*Math.cos(b),r-.032,-x*Math.cos(b)+y*Math.sin(b))})});
  const g0=grid(rows),A=Float32Array.from(g0.attributes.position.array),B=[],F=rad(100);
  rows.forEach((q,i)=>q.forEach((_,j)=>{const t=i/(rows.length-1),L=.0445+.142*t,R=.0355*Math.pow(1-t,.8)+.0008,u=j/(q.length-1),e=Math.min(1,u*1.5)*Math.PI,y=u<=2/3?.0012+R*Math.sin(e):.0012,z=u<=2/3?R*Math.cos(e):R*(-1+(u-2/3)*6);
   const X=-L,Y=y-.032;B.push(X*Math.cos(F)+Y*Math.sin(F),-X*Math.sin(F)+Y*Math.cos(F),z)}));h.add(new T.Mesh(g0,mt));h.userData={g:g0,A,B};return h});PR={g,bl,o:0,a:0};propSet(0)}
// o = 0 folded aft, 1 open
function propSet(o){const k=Math.min(1,o*2.2),m=k*k*(3-2*k);PR.bl.forEach(h=>{h.rotation.z=(1-o)*rad(100);const{g,A,B,k0}=h.userData;if(k0!==m){const P=g.attributes.position;for(let i=0;i<A.length;i++)P.array[i]=B[i]+(A[i]-B[i])*m;P.needsUpdate=true;g.computeVertexNormals();h.userData.k0=m}})}
// motoring, assumed: 5.5 kn with the engine at about 2,200 rpm and a 2.19:1 drive, so the propeller turns 1,000 times a minute.
// The thrust of about 450 N needed for that speeds the water up by about 40% behind the propeller. Shown at a twelfth of real speed
const MOT={v:2.83,n:16.7,a:.2,R:.19,x:-2.23,y:-.665,slow:1/12};
// the boat moves less while the propeller is being watched, so that it stays in the picture

let flQ=1,flV=3.3,FL=null,FP=null,FJ=null,flKey='',flA=0,flS=0,flH=null;
const leeway=a=>S.main||S.jib||S.fly?lin([[35,4.5],[55,3.8],[90,2.4],[130,1.2],[170,.5]],a):0;
const hullB=(s,z)=>{if(!flH){flH=[];for(let i=0;i<=60;i++){const r=[],q=i/60*LOA;for(let j=0;j<=32;j++)r.push(hullY(q,j/32*beam(q)*.999));flH.push(r)}}
 const b=beam(s);if(s<=0||s>=LOA||z>=b)return null;const u=s/LOA*60,i=Math.min(59,Math.floor(u)),f=u-i,v=z/b*32,j=Math.min(31,Math.floor(v)),g=v-j;return(flH[i][j]*(1-g)+flH[i][j+1]*g)*(1-f)+(flH[i+1][j]*(1-g)+flH[i+1][j+1]*g)*f};
// leading edge, chord, side offset and half thickness of the keel and the two rudders, at t from root to tip
const RC=curve([[0,1],[.3,1],[.5,.965],[.7,.88],[.85,.77],[1,.64]]),FOIL=[{y0:-.38,y1:-1.99,x:t=>5.2-K.s0+LE(t*1610)/1000,c:t=>(LE(t*1610)-TE(t*1610))/1000,z:()=>0,h:()=>.0605},
 ...[-1,1].map(sd=>({sd,y0:.1,y1:-1.2,x:t=>-4.57-.015*t,c:t=>.42*RC(t),z:t=>(1.02+t*.27)*sd,h:t=>.026*(1-.5*t)}))];
const LEG={leg:1,y0:-.33,y1:-.66,x:t=>5.2-7.035,c:t=>.21,z:()=>0,h:()=>.033};
const thick=a=>5*(.2969*Math.sqrt(a)-.126*a-.3516*a*a+.2843*a**3-.1036*a**4)*2;
function flowStart(key){const mo=!(S.main||S.jib||S.fly),ph=lee*rad(heel),C=Math.cos(ph),Z=Math.sin(ph),lw=rad(leeway(twaNow())),U=[-Math.cos(lw),0,-lee*Math.sin(lw)];
 const up=(y,z)=>[y*C-z*Z,y*Z+z*C],dn=(y,z)=>[y*C+z*Z,-y*Z+z*C],P=[];
 // wetted hull panels
 const ring=s=>{const q=section(s),w=[...q.map(([z,y])=>up(y,z)),...q.slice(0,-1).reverse().map(([z,y])=>up(y,-z))],o=[];for(let i=0;i<w.length;i++){const a=w[i],b=w[i+1];if(a[0]<0)o.push(a);if(b&&(a[0]<0)!==(b[0]<0)){const f=a[0]/(a[0]-b[0]);o.push([0,a[1]+(b[1]-a[1])*f])}}if(o.length<3)return null;
  const l=[0];for(let i=1;i<o.length;i++)l.push(l[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));const L=l[l.length-1];if(L<.05)return null;return range(0,L,10).map(d=>{let i=0;while(i<l.length-2&&d>l[i+1])i++;const f=(d-l[i])/Math.max(1e-6,l[i+1]-l[i]);return[o[i][0]+(o[i+1][0]-o[i][0])*f,o[i][1]+(o[i+1][1]-o[i][1])*f]})};
 const ss=range(0,1,20).map(k=>.12+k*(LOA-.14)),R=ss.map(ring);
 for(let i=0;i<20;i++)if(R[i]&&R[i+1])for(let j=0;j<10;j++){const a=R[i][j],b=R[i][j+1],c=R[i+1][j],d=R[i+1][j+1],dx=ss[i]-ss[i+1],e1=[dx,(c[0]+d[0]-a[0]-b[0])/2,(c[1]+d[1]-a[1]-b[1])/2],e2=[0,(b[0]+d[0]-a[0]-c[0])/2,(b[1]+d[1]-a[1]-c[1])/2];
  let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const A=Math.hypot(...n);if(A<1e-4)continue;n=n.map(v=>v/A);const p=[5.2-(ss[i]+ss[i+1])/2,(a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4],m=(R[i][0][1]+R[i][10][1])/2;if(n[1]*p[1]+n[2]*(p[2]-m)<0)n=n.map(v=>-v);P.push({p,n,A,q:0})}
 // panel strengths, so that no water passes through the hull
 const N=P.length,G=P.map((a,i)=>P.map((b,j)=>{let v=0;for(const f of[1,-1]){if(f===1&&i===j){v+=.5;continue}const x=a.p[0]-b.p[0],y=a.p[1]-f*b.p[1],z=a.p[2]-b.p[2],r=x*x+y*y+z*z+b.A*.08;v+=b.A*(a.n[0]*x+a.n[1]*y+a.n[2]*z)/(4*Math.PI*r*Math.sqrt(r))}return v}));
 for(let k=0;k<30;k++)for(let i=0;i<N;i++){let r=-(U[0]*P[i].n[0]+U[1]*P[i].n[1]+U[2]*P[i].n[2]);for(let j=0;j<N;j++)if(j!==i)r-=G[i][j]*P[j].q;P[i].q+=.8*(r/G[i][i]-P[i].q)}
 const src=new Float64Array(N*5);P.forEach((a,i)=>src.set([...a.p,a.q*a.A/(4*Math.PI),a.A*.12],i*5));
 // keel and rudders, in the boat's own frame
 const Ul=[U[0],...dn(U[1],U[2])],lift=4*Math.tan(lw),F=(mo?[...FOIL,LEG]:FOIL).map((f,k)=>{const at=(a,t)=>[f.x(t)-f.c(t)*a,f.y0+(f.y1-f.y0)*t,f.z(t)],cl=f.leg?0:k?lift*.7:lift,ls=[];
  // t0: where the foil enters the water, so a half-lifted windward rudder works with its lower part only
  let t0=0;while(t0<1&&up(f.y0+(f.y1-f.y0)*t0,f.z(t0))[0]>-.05)t0+=.02;if(t0>.93)return null;const un=t=>t0+(1-t0)*t;
  for(let i=0;i<14;i++){const a=((1-Math.cos(Math.PI*i/14))/2),b=((1-Math.cos(Math.PI*(i+1)/14))/2),m=2*f.h(.4)*(thick(b)-thick(a));ls.push([at((a+b)/2,t0),at((a+b)/2,.985),m/(4*Math.PI)])}
  const nd=range(0,1,8).map(k=>Math.sin(k*Math.PI/2)),gm=nd.map((t,i)=>i?.5*cl*f.c(un((t+nd[i-1])/2))*1.2*Math.sqrt(1-((t+nd[i-1])/2)**2)*(1-t0*.4):0),pt=nd.map(t=>at(.25,un(t)));return{f,t0,ls,pt,gm,sg:1}}).filter(Boolean);
 const seg=(o,p,a,b,g,cr=.0016)=>{const x1=p[0]-a[0],y1=p[1]-a[1],z1=p[2]-a[2],x2=p[0]-b[0],y2=p[1]-b[1],z2=p[2]-b[2],cx=y1*z2-z1*y2,cy=z1*x2-x1*z2,cz=x1*y2-y1*x2,l=(b[0]-a[0])**2+(b[1]-a[1])**2+(b[2]-a[2])**2,c2=cx*cx+cy*cy+cz*cz+l*cr,r1=Math.hypot(x1,y1,z1)+1e-6,r2=Math.hypot(x2,y2,z2)+1e-6,k=g/(4*Math.PI)/c2*((b[0]-a[0])*(x1/r1-x2/r2)+(b[1]-a[1])*(y1/r1-y2/r2)+(b[2]-a[2])*(z1/r1-z2/r2));o[0]+=k*cx;o[1]+=k*cy;o[2]+=k*cz};
 const vort=(o,p,h)=>{const n=h.pt.length;for(let i=1;i<n;i++)seg(o,p,h.pt[i-1],h.pt[i],h.gm[i]*h.sg);for(let i=1;i<n;i++){const g=(h.gm[i]-(i<n-1?h.gm[i+1]:0))*h.sg,a=h.pt[i];seg(o,p,a,[a[0]+Ul[0]*24,a[1]+Ul[1]*24,a[2]+Ul[2]*24],g,i<n-1?.09:.0036)}};
 const line=(o,p,[a,b,m])=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),ex=dx/L,ey=dy/L,ez=dz/L,x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],s=x*ex+y*ey+z*ez,qx=x-s*ex,qy=y-s*ey,qz=z-s*ez,h=qx*qx+qy*qy+qz*qz+1e-4,r1=Math.sqrt(h+s*s),r2=Math.sqrt(h+(s-L)**2),k=m*(s/r1+(L-s)/r2)/h,e=m*(1/r2-1/r1);o[0]+=k*qx+e*ex;o[1]+=k*qy+e*ey;o[2]+=k*qz+e*ez};
 // the hull acts as a mirror at the root of each foil
 const foilV=(o,p,h)=>{const y=2*(h.f.y0+(h.f.y1-h.f.y0)*h.t0)-p[1],b=[0,0,0],m=[p[0],y,p[2]];for(const l of h.ls){line(o,p,l);line(b,m,l)}if(h.gm[1]){vort(o,p,h);vort(b,m,h)}o[0]+=b[0];o[1]-=b[1];o[2]+=b[2]};
 // water runs faster on the windward side, which pulls the boat to windward
 for(const h of F){const c=h.pt[4],o=[0,0,0];vort(o,[c[0],c[1],c[2]-lee*.2],h);if(o[0]>0)h.sg=-1}
 const vel=p=>{let x=U[0],y=U[1],z=U[2];for(let i=0;i<src.length;i+=5){const dx=p[0]-src[i],dz=p[2]-src[i+2],h=dx*dx+dz*dz+src[i+4],y1=p[1]-src[i+1],y2=p[1]+src[i+1],r1=h+y1*y1,r2=h+y2*y2,k1=src[i+3]/(r1*Math.sqrt(r1)),k2=src[i+3]/(r2*Math.sqrt(r2));x+=dx*(k1+k2);z+=dz*(k1+k2);y+=y1*k1+y2*k2}
  const[ly,lz]=dn(p[1],p[2]),o=[0,0,0];for(const h of F)foilV(o,[p[0],ly,lz],h);if(mo)propV(o,p[0]-MOT.x,ly-MOT.y,lz);const[wy,wz]=up(o[1],o[2]);return[x+o[0],y+wy,z+wz]};
 // the propeller draws water in, speeds it up inside a narrowing stream and sets it turning
 const propV=(o,x,y,z)=>{const X=-x,R=MOT.R,q=Math.sqrt(X*X+R*R),k=1+X/q,rw=R*Math.sqrt((1+MOT.a)/(1+MOT.a*k)),d=Math.hypot(y,z),w=1/(1+(d/rw)**10),ax=MOT.a*k*w,g=MOT.a*R*R/(q*q*q)/2*Math.min(1,(rw/Math.max(d,1e-3))**2);
  o[0]-=ax;o[1]-=g*y;o[2]-=g*z;if(X>0){const e=Math.min(1,X/.05)*w*2*MOT.a*(1+MOT.a)*MOT.v/(2*Math.PI*MOT.n)/Math.max(d*d,.0025);o[1]+=e*z;o[2]-=e*y}};
 // keep lines just outside the hull and the foils
 const out=p=>{let[y,z]=dn(p[1],p[2]),hit=false;const b=hullB(5.2-p[0],Math.abs(z));if(b!==null&&y>b-.03){y=b-.03;hit=true}
  for(const h of F){const f=h.f,t=(y-f.y0)/(f.y1-f.y0);if(t<0||t>1)continue;const a=(f.x(t)-p[0])/f.c(t);if(a<=0||a>=1)continue;const w=f.h(t)*thick(a)+.012,m=f.z(t),d=z-m;if(Math.abs(d)<w){z=m+(d<0?-w:w);hit=true}}
  if(mo){const u=(p[0]+1.95)/.24,q=Math.hypot(y-MOT.y,z),w=Math.abs(u)<1?.062*Math.sqrt(1-u*u):0,m=Math.max(w,p[0]<-1.95&&p[0]>-2.29?.05:0);if(q<m){const f=m/Math.max(q,1e-3);y=MOT.y+(y-MOT.y)*f;z*=f;hit=true}}
  if(hit)[p[1],p[2]]=up(y,z);return p};
 // where the lines pass: both faces of the keel and of each rudder in the water, and around their tips. They start just ahead and end in the wake
 const sd=[],put=(x,y,z,a,b,h,wk)=>{const w=up(y,z);if(w[0]<-.04)sd.push({p:[x,...w],a,b,h,wk})};
 if(mo)for(const[r,n,o]of[[.075,5,.2],[.15,8,0],[.25,5,.4]])for(let i=0;i<n;i++){const a=i*2*Math.PI/n+o;put(MOT.x,MOT.y+r*Math.cos(a),r*Math.sin(a),MOT.x+(r>.2?.8:1),MOT.x-(r>.2?1.8:3.4),.05,r>.2?1.6:3)}
 else for(const h of F){const f=h.f,k=!f.sd,A=t=>f.x(t)+(k?.75:.45),wk=wake(k),B=t=>f.x(t)-f.c(t)-wk;
  for(const q of k?[.12,.3,.48,.66,.84]:h.t0>.35?[.25,.7]:[.3,.55,.8])for(const d of[-1,1]){const t=h.t0+(1-h.t0)*q;put(f.x(t)+.02,f.y0+(f.y1-f.y0)*t,f.z(t)+d*(k?.02:.012),A(t),B(t),.09,wk)}
  const x=f.x(1)-f.c(1)*.9;for(const[r,n]of k?[[.05,2],[.1,3]]:[[.045,2]])for(let i=0;i<n;i++)put(x,f.y1-.01+r*Math.sin(i*2*Math.PI/n+.5),f.z(1)+r*Math.cos(i*2*Math.PI/n+.5),A(1),B(1),.06,wk)}
 FJ={key,sd,vel,out,dn,L:[],i:0}}
// a wake stays visible for a set time, so its length follows the boat speed: 1.4 s behind the keel, 0.8 s behind a rudder
const wake=k=>Math.max(.15,Math.min(k?11:6.5,flV*(k?1.4:.8)));
function flowLine(J,{p:p0,a:from,b:to,h:st,wk}){const run=(sg,end)=>{let p=[...p0],o=[];for(let i=0;i<240;i++){const v=J.vel(p),m=Math.hypot(...v)||1,h=st*sg/m,q=J.vel([p[0]+v[0]*h/2,p[1]+v[1]*h/2,p[2]+v[2]*h/2]),n=J.out([p[0]+q[0]*h,Math.min(-.01,p[1]+q[1]*h),p[2]+q[2]*h]);o.push({p:n,m,h:Math.abs(h)});p=n;if(sg*(p[0]-end)<0)break}return o};
 const a=run(-1,from),b=run(1,to),v=J.vel(p0);const l=[...a.reverse(),{p:p0,m:Math.hypot(...v),h:st},...b];l.fade=Math.max(3,wk/st*.65);return l}
function flowMesh(J){const n=J.L.reduce((a,l)=>a+l.length,0),pos=new Float32Array(n*6),dir=new Float32Array(n*6),dat=new Float32Array(n*8),ix=[];let k=0;
 J.L.forEach((l,li)=>{const q=l.map(o=>[o.p[0],...J.dn(o.p[1],o.p[2])]);let t=0;l.forEach((o,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],e=Math.min(1,i/6,(l.length-1-i)/l.fade);t+=o.h;
  for(let s=0;s<2;s++){const j=k*2+s;pos.set(q[i],j*3);dir.set([b[0]-a[0],b[1]-a[1],b[2]-a[2]],j*3);dat.set([s?1:-1,t+li*.618,o.m,e],j*4)}if(i)ix.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1);k++})});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('dir',new T.BufferAttribute(dir,3));g.setAttribute('dat',new T.BufferAttribute(dat,4));g.setIndex(ix);
 if(!FL){const mk=uF=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uF:{value:uF},uS:{value:0},uA:{value:0},uR:{value:new T.Vector2(1,1)},uD:{value:1},uM:{value:new T.Color()},uL:{value:new T.Color()},uH:{value:new T.Color()}},
  vertexShader:`attribute vec3 dir;attribute vec4 dat;uniform vec2 uR;uniform float uD;varying float vT,vM,vE,vW;
void main(){vec4 w=modelMatrix*vec4(position,1.),c=projectionMatrix*viewMatrix*w,d=projectionMatrix*viewMatrix*modelMatrix*vec4(position+dir*.2,1.);vec2 a=(d.xy/max(d.w,.01)-c.xy/max(c.w,.01))*uR;a=length(a)>1e-4?normalize(a):vec2(1.,0.);
float px=clamp(62./c.w,4.4,11.)*uD;c.xy+=vec2(-a.y,a.x)*dat.x*px/uR*c.w;vW=dat.x;vT=dat.y;vM=dat.z;vE=dat.w*smoothstep(-.01,-.09,w.y);gl_Position=c;}`,
  fragmentShader:`uniform float uS,uA,uF;uniform vec3 uM,uL,uH;varying float vT,vM,vE,vW;
void main(){float f=fract((vT-uS)/1.2),b=mix(.3+.7*pow(f,2.2)*smoothstep(1.,.96,f),.85,uF),e=1.-vW*vW;vec3 c=vM<1.?mix(uM,uL,clamp((1.-vM)/.16,0.,1.)):mix(uM,uH,clamp((vM-1.)/.16,0.,1.));gl_FragColor=vec4(c,b*e*vE*uA);}`});FL=new T.Mesh(g,mk(0));helix(mk(1));FL.frustumCulled=false;FL.renderOrder=6;boat.add(FL)}else{FL.geometry.dispose();FL.geometry=g}}
// the swirls shed by the two blade tips: two threads of a left-handed screw, turning with the propeller and fading out behind it
function helix(mat){const N=420,L=1.5,pos=[],dir=[],dat=[],ix=[];let k=0;for(const b of[0,1]){const P=i=>{const X=i/N*L,q=1+X/Math.sqrt(X*X+.036),R=.186*Math.sqrt((1+MOT.a)/(1+MOT.a*q)),t=X/(MOT.v*(1+MOT.a*1.75)),a=b*Math.PI+2*Math.PI*MOT.n*t;return[-X,R*Math.cos(a),R*Math.sin(a)]};
  for(let i=0;i<=N;i++,k++){const a=P(Math.max(0,i-1)),c=P(i+1),p=P(i),e=Math.min(1,i/3)*(1-i/N)**1.3;for(const s of[-1,1]){pos.push(...p);dir.push(c[0]-a[0],c[1]-a[1],c[2]-a[2]);dat.push(s,0,1,e)}if(i)ix.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1)}}
 const g=new T.BufferGeometry();for(const[n,v,z]of[['position',pos,3],['dir',dir,3],['dat',dat,4]])g.setAttribute(n,new T.Float32BufferAttribute(v,z));g.setIndex(ix);FP=new T.Mesh(g,mat);FP.position.set(MOT.x,MOT.y,0);FP.frustumCulled=false;FP.renderOrder=7;boat.add(FP)}
// called on every frame; a new flow is worked out a few lines at a time, so the picture keeps moving
function flowStep(dt,on,v){const show=on&&cam.position.y<elev(cam.position.x,cam.position.z)*.6-.05,mo=!(S.main||S.jib||S.fly);if(mo)v=MOT.v;flS=(flS+v*dt*(mo?MOT.slow:.6))%1.2;
 // the blades open when the engine drives, and fold when sailing
 {const o=on&&mo?1:0;if(PR.o!==o){PR.o+=Math.sign(o-PR.o)*Math.min(Math.abs(o-PR.o),dt*1.6);propSet(PR.o)}if(PR.o>.98){PR.a=(PR.a-2*Math.PI*MOT.n*MOT.slow*dt)%(2*Math.PI)}else PR.a*=Math.max(0,1-dt*4);PR.g.rotation.x=PR.a}
 
 if(show){const key=[lee,heel,Math.round(twaNow()),!!(S.main||S.jib||S.fly),Math.round(v*3)].join();if(key!==flKey){flKey=key;flV=v;flowStart(key)}
  if(FJ){const t0=performance.now();do FJ.L.push(flowLine(FJ,FJ.sd[FJ.i++]));while(FJ.i<FJ.sd.length&&performance.now()-t0<6);if(FJ.i>=FJ.sd.length){flowMesh(FJ);FJ=null}}}
 const box=$('flk');if(box.hidden===show){box.hidden=!show}if(show)$('flw').textContent=mo?'Motoring at 5.5 kn, slow motion':`Leeway about ${leeway(twaNow()).toFixed(0)}°`;
 flA+=((show&&FL?1:0)-flA)*Math.min(1,dt*6);if(!FL)return;FL.visible=flA>.01;const u=FL.material.uniforms,w=FP.material.uniforms;u.uA.value=flA;u.uS.value=flS;ren.getDrawingBufferSize(u.uR.value);u.uD.value=ren.getPixelRatio()*.5;
 const c=dark?['#4d86ff','#d3dae3','#ff8440']:['#1746d1','#66717c','#e2430c'];['uL','uM','uH'].forEach((k,i)=>u[k].value.set(c[i]));
 flQ+=((show&&mo?.15:1)-flQ)*Math.min(1,dt*2);FP.visible=FL.visible&&mo&&PR.o>.98&&!FJ;FP.rotation.x=PR.a;for(const k in w)if(k!=='uF'&&k!=='uS')w[k].value=u[k].value}
// ---------- navigation lights, on in dark mode: tricolour under sail, deck lights with no sails up ----------
// the photos show the deck lights on the pushpit: red to port, green to starboard, white on the starboard side facing aft
const NLC=['#e01010','#00b84a','#fff0d0'];let NL=null;
function lampsInit(){const mt=[4.8,15.31,0],dk=[[9.5,1.3,-(beam(9.55)+.02)],[9.5,1.3,beam(9.55)+.02],[10.22,1.22,.96]];
 const lamp=(p,r,h,col,rx,rz,name)=>{const o=add(G.rig,new T.CylinderGeometry(r,r,h,20),M(col,.25,0,{emissive:col,emissiveIntensity:0}),name);o.position.copy(V(...p));o.rotation.set(rx,0,rz);return o};
 const base=add(G.rig,new T.CylinderGeometry(.04,.045,.035,20),M('#1b1c20',.5),'Tricolour base');base.position.copy(V(4.8,15.245,0));
 const tri=NLC.map((c,i)=>{const o=add(G.rig,new T.CylinderGeometry(.036,.036,.09,16,1,false,[Math.PI/2,-Math.PI*.125,-Math.PI*.875][i],[Math.PI*.625,Math.PI*.625,Math.PI*.75][i]),M(c,.25,0,{emissive:c,emissiveIntensity:0,side:T.DoubleSide}),'Tricolour');o.position.copy(V(...mt));return o});
 const cap=add(G.rig,new T.CylinderGeometry(.03,.04,.02,20),M('#1b1c20',.5),'Tricolour cap');cap.position.copy(V(4.8,15.365,0));
 const deck=[lamp(dk[0],.045,.05,NLC[0],Math.PI/2,0,'Port light'),lamp(dk[1],.045,.05,NLC[1],Math.PI/2,0,'Starboard light'),lamp(dk[2],.045,.05,NLC[2],0,Math.PI/2,'Stern light')];
 const glow=tex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.09,'rgba(255,255,255,.95)');g.addColorStop(.2,'rgba(255,255,255,.4)');g.addColorStop(.5,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');x.clearRect(0,0,w,w);x.fillStyle=g;x.fillRect(0,0,w,w)});
 NL={mt:V(...mt),dk:dk.map(p=>V(...p)),tri,deck,st:'',q:new T.Vector3(),sp:NLC.map(c=>{const o=new T.Sprite(new T.SpriteMaterial({map:glow,color:c,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}));o.renderOrder=20;o.visible=false;boat.add(o);return o}),pl:NLC.map(c=>{const o=new T.PointLight(c,0,4,2);o.visible=false;boat.add(o);return o})}}
// each light shows only over its own arc: 112.5 degrees from dead ahead to each side, and 135 degrees astern
function lamps(){if(!NL)return;const st=!dark||!G.sails.visible?'':S.main||S.jib||S.fly?'tri':'deck';
 if(st!==NL.st){NL.st=st;NL.tri.forEach(o=>o.material.emissiveIntensity=st==='tri'?.9:0);NL.deck.forEach(o=>o.material.emissiveIntensity=st==='deck'?.9:0);NL.sp.forEach(o=>o.visible=!!st);NL.pl.forEach((o,i)=>{o.visible=!!st;if(st==='tri'){o.position.copy(NL.mt).add(new T.Vector3([.12,.12,-.2][i],0,[-.2,.2,0][i]));o.intensity=.9}else if(st){o.position.copy(NL.dk[i]).add(new T.Vector3([0,0,-.15][i],0,[-.15,.15,0][i]));o.intensity=1.1}})}
 if(!st)return;const c=boat.worldToLocal(NL.q.copy(cam.position)),up=x=>Math.max(0,Math.min(1,x));NL.sp.forEach((o,i)=>{const p=st==='tri'?NL.mt:NL.dk[i],dx=c.x-p.x,dz=c.z-p.z,dy=c.y-p.y,d=Math.hypot(dx,dy,dz),a=Math.atan2(dz,dx)*180/Math.PI,m=st==='deck'?11:2,k=i===2?up((Math.abs(a)-110)/5):i===1?up((a+m)/4)*up((115-a)/5):up((m-a)/4)*up((115+a)/5);
  o.material.opacity=k;o.position.set(p.x+dx/d*.22,p.y+dy/d*.22,p.z+dz/d*.22);o.scale.setScalar((st==='tri'?.5:.4)+d*.04)})}
// light mode: a daylight sky, blue overhead and near white at the horizon, where the water fades into it
let dome=null,pick0=null;
function daylight(){if(!dome){const g=new T.SphereGeometry(90,48,40),p=g.attributes.position,c=[],lo=new T.Color('#e6f1fa'),hi=new T.Color('#6caee2'),q=new T.Color();for(let i=0;i<p.count;i++){const u=Math.max(0,p.getY(i)/90);q.copy(lo).lerp(hi,Math.min(1,Math.pow(u*1.7,.8)));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));dome=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false,depthTest:false}));dome.renderOrder=-100;dome.frustumCulled=false;dome.onBeforeRender=(r,sc,cm)=>{dome.position.copy(cm.position);dome.updateMatrixWorld();dome.modelViewMatrix.multiplyMatrices(cm.matrixWorldInverse,dome.matrixWorld)};scene.add(dome)}dome.visible=!dark}
function theme(){const t=pick0||document.documentElement.dataset.theme;dark=t==='dark'||t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches;const sky=new T.Color(dark?'#15161d':'#e6f1fa');scene.background=sky;scene.fog=new T.Fog(sky,34,74);daylight();water.material.color.set(dark?'#26303f':'#5f88a8');hemi.intensity=dark?.5:.72;sun.intensity=dark?.85:.95;const b=$('theme');if(b){b.title=dark?'Light mode':'Dark mode';b.setAttribute('aria-label',b.title);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${dark?'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>':'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.200 10.200z"/>'}</svg>`};if(WG&&mode==='sail')wedge(ideal(tws))}
const root=document.documentElement,keep=()=>{if(pick0&&root.dataset.theme!==pick0)root.dataset.theme=pick0};try{pick0=localStorage.getItem('tenet-theme')}catch(e){}if(pick0!=='light'&&pick0!=='dark')pick0=null;keep();$('theme').onclick=()=>{pick0=dark?'light':'dark';try{localStorage.setItem('tenet-theme',pick0)}catch(e){}keep();theme()};
new MutationObserver(()=>{keep();theme()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
// ---------- camera, modes, labels ----------
// ---------- wiring: locations confirmed by the owner on 30 December 2026 ----------
const AREA={eng:['Engine bay',[4.2,3.4,4.6,-1.3,.1,0]],nav:['Nav station',[1.6,2.4,-2.6,-.3,.75,1.2]],sal:['Saloon',[3.6,3,4.4,1.3,0,.4]],port:['Port aft cabin',[-1.2,3.2,-5.2,-2.4,.5,-.7]],stb:['Starboard aft cabin',[-1.2,3.2,5.2,-3.1,.5,.8]],aft:['Cockpit and lazarette',[-9.4,3.6,-3.8,-3.9,.6,0]],mast:['Mast and bow',[21,9.5,33,.6,6.7,0]]};
const KIND={charge:['Charging','#2f9e4f'],supply:['12 V supply','#d23b32'],data:['nke and data','#2a7fd4'],ant:['VHF antenna','#8b52d6'],shore:['230 V shore','#ee8a1c']};
const HUE={p:'#d9776f',c:'#58b974',n:'#5c9fe0',r:'#a57be0',k:'#7c8296',l:'#e3b341',s:'#ee9b40'};
// name, area, s, y, z, length, height, width, hue, note
const COMP=[['Service battery','eng',6.32,-.1,-.19,.34,.23,.21,'p','Lithium, 140 Ah. Just behind the engine battery, in the same blue box with a lid. Feeds the switchboard through the main switch, and the heater and autopilot directly.'],
['Engine battery','eng',6.05,-.13,-.19,.155,.135,.105,'p','Lithium, 10 Ah. In the blue box, in front of the service battery. Feeds the starter. Charges from the alternator only when the batteries are joined.'],
['Alternator','eng',6.64,.12,-.2,.16,.16,.16,'c','On the port side of the Volvo D1-20. Wired to the service battery.'],
['Bilge pump','eng',5.78,-.27,0,.13,.12,.12,'l','In front of the stairs on the centreline, below the floorboards.'],
['Switchboard and meters','nav',5.2,.92,1.27,.24,.36,.03,'p','Outboard of the chart table. The autopilot breaker is behind it.'],
['VHF, ICOM 25 W','nav',5.52,.83,1.28,.17,.07,.05,'r','On the panel aft of the switchboard.'],
['Multigraphic II','nav',5.52,.98,1.28,.13,.13,.04,'n','Above the VHF.'],
['12 V converter','nav',5.72,1.0,1.36,.09,.06,.05,'n','Behind the panel. 3 A, feeds the whole Topline bus.'],
['nke junction boxes','nav',5.86,.9,1.36,.16,.1,.04,'n','Behind the panel, on the removable board. Every Topline cable meets here.'],
['nke Wi-Fi box','nav',5.72,.88,1.36,.09,.09,.04,'n','Behind the panel. Sends nke and AIS data to the PC by USB.'],
['AIS, em-trak B951','nav',5.88,.73,1.36,.17,.09,.05,'r','Behind the panel. Data goes to the Topline bus.'],
['Antenna splitter','nav',5.68,.73,1.36,.13,.07,.05,'r','Behind the panel. Shares the masthead antenna between VHF and AIS.'],
['PC and router','nav',5.42,.42,.95,.26,.06,.24,'k','Inside the starboard chart table.'],
['Chart table screen','nav',5.03,.95,.98,.03,.26,.4,'k','17 inch, on an arm.'],
['Alarm buzzer','nav',4.965,1.02,1.2,.03,.08,.08,'l','On the partial bulkhead behind the screen.'],
['Speed sensor','sal',3.72,-.27,.1,.06,.12,.06,'n','Through the hull ahead of the keel.'],
['Keel camera','sal',3.72,-.25,.28,.06,.1,.06,'l','Next to the speed sensor.'],
['nke compass','sal',3.86,.02,.72,.05,.09,.13,'n','Under the starboard berth, forward section, on the rear bulkhead.'],
['Wind interface','sal',3.02,.05,.62,.04,.1,.13,'n','Same compartment as the compass, on the forward bulkhead.'],
['Pentry screen','sal',5.03,.95,-.98,.03,.26,.4,'k','17 inch, on an arm. Forward end of the pentry.'],
['Freshwater pump','sal',5.5,.08,-.85,.18,.11,.11,'l','Under the pentry sink, port.'],
['Main battery switch','port',6.62,.32,-.36,.09,.09,.05,'p','By the stairs. Between the service battery and the switchboard.'],
['Separate / joined switch','port',6.8,.32,-.36,.09,.09,.05,'p','Beside the main switch. Joins or separates the two batteries.'],
['Solar panel socket','port',7.75,.54,-.3,.05,.05,.04,'c','Close to the centreline, high up, almost at roof level.'],
['Solar regulator','port',7.75,.38,-.32,.12,.1,.05,'c','Victron, close to the centreline. Sits between the solar socket and the service battery.'],
['nke pad','port',8.1,.42,-.3,.12,.12,.04,'n','Close to the centreline. Wired to the Topline bus.'],
['Heater air outlet','port',9.24,.5,-.72,.03,.12,.12,'l','On the aft bulkhead.'],
['Shore charger','stb',7.72,.4,.33,.2,.16,.08,'c','Close to the centreline. Charges both batteries.'],
['230 V box with RCD','stb',7.99,.4,.33,.14,.16,.08,'s','Close to the centreline, between the shore socket and the charger.'],
['EFOY 150 BT fuel cell','stb',8.42,.36,.4,.44,.28,.2,'c','On its shelf, close to the centreline. The 20 A fuse is beside the shore charger.'],
['Gyropilot 2','stb',9.0,.72,1.02,.2,.16,.07,'n','Power comes straight from the service battery through its own breaker.'],
['Remote receiver','stb',8.82,.72,1.02,.08,.09,.04,'n','Beside the Gyropilot. Receives the two wireless remotes.'],
['nke barometer','stb',8.82,.86,1.02,.08,.08,.04,'n','Wired to the Topline bus.'],
['Heater air intake','stb',9.24,.5,.72,.03,.12,.12,'l','On the aft bulkhead, mirroring the outlet on the port side.'],
['Multigraphics, two','aft',7.1,1.36,.6,.03,.16,.21,'n','Cockpit bulkhead, either side of the companionway.'],
['Shore power socket','aft',9.02,.84,.94,.09,.09,.05,'s','Marinco, cockpit starboard side.'],
['Cockpit speaker','aft',8.55,.84,-.93,.1,.1,.04,'r','Port side. Switched by "HP" on the panel.'],
['Heater unit','aft',9.43,.36,-.75,.13,.13,.32,'l','Eberspächer, in the lazarette, port side, mounted to the bulkhead. Fed straight from the service battery.'],
['Autopilot drive','aft',9.72,.42,.35,.08,.08,.36,'n','Below the aft cockpit floor by the rudder link bar.'],
['Rudder angle sensor','aft',9.57,.42,.35,.07,.07,.07,'n','Just in front of the autopilot drive.'],
['nke GPS','aft',10.1,1.66,1.42,.08,.05,.08,'n','On the starboard pushpit.'],
['Multidisplays, two','mast',4.24,2.1,0,.05,.32,.18,'n','Aft face of the mast.'],
['Carbowind HR','mast',3.08,16.05,0,.1,.12,.1,'n','Masthead wind sensor.'],
['VHF antenna and tricolour','mast',5.02,15.27,0,.08,.1,.08,'r','Masthead.'],
['Starlink Mini','mast',2.62,1.27,0,.3,.03,.26,'k','Removable, under the bow hatch. Its cable runs along the starboard side above the hidden shelf.'],
['Steaming light','mast',4.09+(6.25-1.6)*.0555-.092,6.25,0,.02,.4,.03,'l','LED strip, about 40 cm, facing forward just above the lower spreaders.'],
['LED strip, starboard','sal',3.95,.86,1.19,1.7,.02,.03,'l','Above the hidden shelf, beside the Starlink cable. Fed from the switchboard.',.14],['LED strip, port','sal',3.95,.86,-1.19,1.7,.02,.03,'l','Above the hidden shelf. Its cable crosses from the switchboard under the roof.',-.14]];
COMP[42][2]=4.09+(15.2-1.6)*.0555-.26;
const WM={},WR={};let WA=null,WS=-1;
function wiring(){const top=[4.85,15.2,0],mb=[4.1,1.6,0],pb=[4.09,-.3,0],uf=[3.8,-.29,.2],bk=[3.6,0,.78],b2=[4.8,.02,.98],F=[5.9,-.28,.1],E=[6.4,-.2,.16],N0=[5.35,-.18,.55],N1=[5.35,.02,1.1],N2=[5.3,.5,1.28],SB=[5.2,.78,1.3],JB=[5.86,.86,1.38],mast=[top,[4.55,9.8,0],[4.3,5.4,0],mb,pb,uf];
 const R=[['supply',[[6.34,.02,-.2],[6.46,.16,-.29],[6.62,.32,-.35]]],['supply',[[6.62,.3,-.33],[6.4,-.14,-.12],F,N0,N1,N2,SB]],['supply',[[6.05,-.06,-.19],[6.12,.09,-.23],[6.5,.12,-.31],[6.8,.32,-.35]]],
 ['supply',[SB,[5.0,.2,1.15],b2,bk,uf,pb,mb,[4.3,5.4,0],[4.55,9.8,0],top]],['supply',[uf,[3.72,-.24,.28]]],['supply',[SB,[5.0,.88,1.32],[4.75,.9,1.27],[3.95,.9,1.17],[3.15,.9,1.03],[2.93,.98,.92],[2.78,1.16,.45],[2.62,1.26,.06]]],
 ['supply',[SB,N2,N1,N0,F,E,[7.3,-.06,.45],[7.55,.3,.8],[8.7,.45,.98],[9,.68,1.0]]],['supply',[[9,.66,1],[9.3,.44,.8],[9.72,.44,.45]]],
 ['supply',[[6.42,.02,-.22],[6.9,-.12,-.4],[7.5,.25,-.75],[9.2,.3,-.85],[9.43,.36,-.78]]],['supply',[F,[5.78,-.27,.03]]],['supply',[SB,[5.02,.85,1.35],[4.8,.86,1.31]]],['supply',[SB,[5.08,1.0,1.26],[4.98,1.3,.86],[4.92,1.56,.4],[4.9,1.62,0],[4.92,1.56,-.4],[4.96,1.3,-.86],[4.9,1.0,-1.22],[4.8,.86,-1.31]]],['supply',[[5.5,.05,-.82],[5.72,-.18,-.5],[6.1,-.24,-.2],E]],
 ['charge',[[7.7,.33,.32],[7.5,.12,.28],[7.1,-.12,.26],[6.66,-.12,.2],[6.5,.05,.0],[6.36,.03,-.16]]],['charge',[[6.5,.05,.0],[6.25,.08,-.08],[6.06,-.05,-.18]]],['charge',[[8.24,.24,.33],[7.95,.21,.31],[7.7,.2,.31],[7.5,.12,.28]]],['charge',[[7.75,.54,-.3],[7.75,.42,-.32]]],['charge',[[7.75,.34,-.32],[7.4,.1,-.35],[6.9,-.08,-.35],[6.55,.02,-.27],[6.38,.02,-.19]]],['charge',[[6.62,.1,-.2],[6.5,.09,-.2],[6.36,.02,-.19]]],
 ['shore',[[9.02,.84,.97],[9.2,.72,.95],[9.25,.52,.8],[9.25,.42,.5],[9.22,.4,.26],[9.0,.42,.2],[8.5,.44,.2],[8.18,.44,.24],[8.02,.42,.31]]],['shore',[[7.95,.42,.33],[7.76,.42,.33]]],
 ['data',[[4.62,15.3,0],...mast,bk,b2,[5.0,.25,1.18],[5.35,.6,1.36],JB]],['data',[[4.22,1.98,0],[4.13,1.68,0],mb]],['data',[bk,[3.05,.06,.64]]],['data',[bk,[3.82,.03,.72]]],['data',[uf,[3.72,-.22,.1]]],
 ['data',[JB,[5.5,.45,1.3],N1,N0,F,E,[7.3,-.06,.5],[7.55,.32,.84],[8.7,.48,1.0],[8.95,.7,1.0]]],['data',[[8.7,.48,1.0],[8.82,.84,1.02]]],['data',[[8.95,.68,1],[9.3,.46,.72],[9.46,.43,.45],[9.57,.42,.36]]],['data',[[9.1,.6,1.1],[9.6,.8,1.32],[10.08,1,1.42],[10.1,1.62,1.42]]],
 ['data',[E,[6.95,-.1,-.36],[7.5,.14,-.36],[7.95,.32,-.33],[8.1,.42,-.3]]],['data',[[7.07,1.36,-.6],[6.98,1.53,-.55],[6.9,1.62,-.25],[6.88,1.63,.25],[6.85,1.52,.62],[6.65,1.24,.93],[6.35,1.03,1.24],[6.05,.93,1.36],JB]],['data',[[7.07,1.36,.6],[6.95,1.5,.6],[6.85,1.52,.62]]],['data',[[8.55,.8,-.96],[8.95,.55,-1.12],[9.4,.2,-.8],[9.42,.17,0],[9.32,.17,.3],[8.95,.08,.14],[8.2,-.1,.08],[7.3,-.2,.1],E,F,N0,N1,[5.45,.45,1.3],[5.52,.8,1.31]]],
 ['ant',[[5.0,15.25,0],...mast,bk,b2,[5.0,.25,1.2],[5.3,.55,1.36],[5.68,.72,1.38]]]];
 const off={supply:[0,0],charge:[.0,-.035],data:[.035,.012],ant:[.03,.05],shore:[.02,0]};
 for(const k in KIND){WM[k]=M(KIND[k][1],.5,0,{emissive:KIND[k][1],emissiveIntensity:.3,transparent:true});WR[k]=new T.Group();G.wire.add(WR[k])}
 for(const[k,q,guess]of R){const o=off[k],pt=q.map(([s,y,z])=>{const u=y>1.55?0:1;let yy=y+o[0]*u;const w=Math.abs(z);if(yy<.4&&w<beam(s)*.94)yy=Math.max(yy,hullY(s,w)+.035);return V(s,yy,z+o[1]*u+(u?0:o[1]*.6))}),c=new T.CatmullRomCurve3(pt,false,'catmullrom',.25),L=c.getLength();
  const seg=(a,b)=>{const n=Math.max(2,Math.ceil((b-a)*L*9)),sub=new T.CatmullRomCurve3(range(a,b,n).map(u=>c.getPointAt(Math.min(1,u))));const m=new T.Mesh(new T.TubeGeometry(sub,n*2,k==='supply'?.013:.011,8),WM[k]);m.renderOrder=10;WR[k].add(m)};
  if(guess){const n=Math.max(2,Math.round(L/.13));for(let i=0;i<n;i++)seg(i/n,(i+.55)/n)}else seg(0,1)}
 COMP.forEach((c,i)=>{const[n,,s,y,z,l,h,w,u]=c,m=()=>M(HUE[u],.45,0,{emissive:HUE[u],emissiveIntensity:.12,transparent:true}),mat=m();c.m=[];for(const zz of n.startsWith('Multigraphics')?[z,-z]:[z]){const o=new T.Mesh(new T.BoxGeometry(l,h,w),mat);o.position.copy(V(s,y,zz));if(c[10])o.rotation.y=c[10];o.userData.c=i;o.renderOrder=11;G.wire.add(o);c.m.push(o)}});
 battBox(G.wire);G.wire.visible=false;
 $('wk').innerHTML=Object.entries(KIND).map(([k,v])=>`<button id="wk-${k}" aria-pressed="true"><i style="background:${v[1]}"></i>${v[0]}</button>`).join('');for(const k in KIND)$('wk-'+k).onclick=e=>{WR[k].visible=!WR[k].visible;$('wk-'+k).setAttribute('aria-pressed',WR[k].visible)};
$('wl').onclick=e=>{const g=e.target.closest('summary'),b=e.target.closest('button');if(g){e.preventDefault();const k=g.dataset.g;pick(k===WA?null:k,-1,1)}else if(b){const i=+b.dataset.c;pick(COMP[i][1],i===WS?-1:i,COMP[i][1]!==WA)}};
 // tap a part in the picture
 let dn=null;const el=ren.domElement,ray=new T.Raycaster();el.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);el.addEventListener('pointerup',e=>{if(mode!=='wire'||!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const b=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=ray.intersectObjects(COMP.flatMap(c=>c.m))[0];if(h){const i=h.object.userData.c;pick(COMP[i][1],i,false)}})}
// a list folded into groups, with the chosen group open
function groups(id,html){const o=$(id),f=o.contains(document.activeElement)&&document.activeElement.id;o.innerHTML=html;if(f&&$(f))$(f).focus({preventScroll:true})}
function pick(a,i,move){WA=a;WS=i;
 COMP.forEach((c,j)=>{const m=c.m[0].material;m.emissiveIntensity=j===i?.75:.12;m.opacity=a&&c[1]!==a?.3:1});
 groups('wl',Object.entries(AREA).map(([k,v])=>`<details${k===a?' open':''}><summary id="wg-${k}" data-g="${k}">${v[0]}<span class="v">${COMP.filter(c=>c[1]===k).length}</span></summary>`+COMP.map((c,j)=>c[1]===k?`<button id="wc${j}" data-c="${j}" aria-pressed="${j===i}">${c[0]}<small>${c[9]}</small></button>`:'').join('')+'</details>').join(''));if(i>=0&&!move)$('wc'+i).scrollIntoView({block:'nearest'});
 if(PW.on){PW.sig='';powLook()}else labels();if(move)go(a?AREA[a][1]:HOME.wire)}
// ---------- power: battery level hour by hour from the loads that are on and the charging that is available ----------
// watts are typical figures, not measured on Tenet, and can be edited on the page. Battery: 140 Ah lithium at 12.8 V
const CAP=140,VB=12.8,EFW=75,PN=576,DAYS=14; // EFOY 150: 75 W and 0.9 l of methanol per kWh. 5-minute steps, 48 h shown
const LOAD=[['pilot','Autopilot','About 20 W in flat water, 60 W in big seas',35,'1',/^(Gyropilot|Autopilot drive)/],
['pc','PC and screen','Chart table',35,'1',/^(PC and|Chart table)/],
['star','Starlink Mini','20 to 40 W while in use',30,'.25',/^Starlink/],
['inst','nke instruments','Displays, sensors, converter',12,'1',/^(Multi|nke|12 V|Wind int|Speed|Carbo|Remote|Rudder)/],
['ais','AIS and VHF','Listening, now and then sending',8,'1',/^(AIS|VHF, |Antenna spl)/],
['nav','Navigation lights','LED tricolour',4,'n',/^VHF antenna/],
['cab','Cabin and charging','Lights, phones, tablets, tracker',8,'1',/^(LED|Switchboard)/],
['heat','Heater','8 W on low, 34 W on full',12,'0',/^Heater unit/]];
const WHEN={1:'Always','.5':'Half the time','.25':'A quarter',n:'At night',0:'Off'};
// sunrise, sunset (summer time, about 60 N) and usable sun hours a day
const SUN={jun:['June',3.9,22.8,5.5],aug:['August',5.6,21.1,4.2],oct:['October',8,18.2,1.2]};
const PW={on:false,t:0,play:false,efoy:true,eng:true,sol:false,amp:50,pan:100,lo:30,hi:90,sea:'aug',w:Object.fromEntries(LOAD.map(l=>[l[0],l[3]])),d:Object.fromEntries(LOAD.map(l=>[l[0],l[4]])),run:null,acc:0,sig:''};
const dark24=h=>{const q=SUN[PW.sea];return h<q[1]||h>q[2]};
const loadAt=(id,i)=>{const h=(12+i/12)%24,d=PW.d[id];return d==='n'?(dark24(h)?PW.w[id]:0):(i%12)<12*+d?PW.w[id]:0};
function powRun(){const q=SUN[PW.sea],L=q[2]-q[1],N=DAYS*288,soc=[],ef=[],en=[],sl=[],use=[];let c=PW.hi,E=false,M=false,sumW=0,flat=-1;const es=Math.min(PW.hi-10,PW.lo+20),st=[];let run=0,runs=[];
 for(let i=0;i<N;i++){let w=0;for(const l of LOAD)w+=loadAt(l[0],i);const h=(12+i/12)%24,sun=PW.sol&&h>q[1]&&h<q[2]?PW.pan*q[3]/L*Math.pow(Math.sin(Math.PI*(h-q[1])/L),1.2):0;
  if(PW.efoy){if(c<=es)E=true;if(c>=PW.hi)E=false}else E=false;if(PW.eng){if(c<=PW.lo&&!M){M=true;st.push(i);run=0}if(M&&c>=PW.hi){M=false;runs.push(run)}}else M=false;if(M)run++;
  soc.push(c);ef.push(E);en.push(M);sl.push(sun);use.push(w);sumW+=w;c+=((sun+(E?EFW:0)-w)/VB+(M?PW.amp:0))/12/CAP*100;c=Math.min(100,c);if(c<=0){c=0;if(flat<0)flat=i+1}}
 const avg=sumW/N,gaps=st.slice(1).map((v,i)=>v-st[i]),m=a=>a.reduce((x,y)=>x+y,0)/a.length;
 PW.run={soc,ef,en,sl,use,avg,flat,every:gaps.length?m(gaps)/12:0,starts:st,dur:runs.length?m(runs)/12:0,efh:ef.filter(Boolean).length/DAYS/12,solWh:sl.reduce((a,b)=>a+b,0)/12/DAYS,stuck:st.length>0&&!runs.length}}
const hm=h=>{const m=h>6?Math.round(h*2)*30:Math.round(h*12)*5,H=Math.floor(m/60);return(H?H+' h':'')+(m%60?(H?' ':'')+m%60+' min':H?'':'0 h')};
function powText(){const R=PW.run,A=R.avg/VB,el=(i,t)=>$(i).textContent=t,by=PW.efoy&&PW.sol?'The EFOY and the sun':PW.efoy?'The EFOY':'The sun';let b,n;
 if(R.avg===0){b='Nothing is on';n='Switch something on below.'}
 else if(PW.eng&&R.stuck){b='The engine can’t keep up';n='The loads use as much as it charges. Raise the charging current or turn something off.'}
 else if(R.every){b=`Every ${hm(R.every)}`;n=`Run the engine for about ${hm(R.dur)} each time. First start after ${hm(R.starts[0]/12)}.`}
 else if(R.starts.length){b=`Once, after ${hm(R.starts[0]/12)}`;n=`Run the engine for about ${hm(R.dur)}. No second start is needed within two weeks.`}
 else if(R.flat>0){b=`Flat after ${hm(R.flat/12)}`;n=PW.efoy||PW.sol?`${by} can’t keep up on ${PW.efoy&&PW.sol?'their':'its'} own.`:'No charging is switched on.'}
 else{b='No engine needed';n=`${by} cover${PW.efoy&&PW.sol?'':'s'} what you use.`}
 el('pwb',b);el('pwn',n);$('pwi').innerHTML=[['Average use',`${Math.round(R.avg)} W`],['In a day',`${Math.round(A*24)} Ah`],[`Battery alone, ${PW.hi} to ${PW.lo}%`,A?hm((PW.hi-PW.lo)/100*CAP/A):'–'],...(PW.efoy?[['EFOY runs',`${R.efh.toFixed(1)} h a day`],['Methanol',`${(R.efh*EFW/1000*.9).toFixed(1)} l a day`]]:[]),...(PW.sol?[['From the sun',`${Math.round(R.solWh/VB)} Ah a day`]]:[])].map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('');
 el('chv',[PW.efoy&&'EFOY',PW.eng&&'engine',PW.sol&&'solar'].filter(Boolean).join(', ')||'none');el('pwlov',PW.lo+'%');el('pwhiv',PW.hi+'%');for(const k of['efoy','eng','sol'])$('pw-'+k).setAttribute('aria-pressed',PW[k]);$('pwampr').hidden=!PW.eng;$('pwpanr').hidden=!PW.sol}
function powChart(){const R=PW.run,X=i=>28+i/PN*284,Y=c=>8+(100-c)*1.0;let o='';let a=-1;for(let i=0;i<=PN;i++){const d=i<PN&&dark24((12+i/12)%24);if(d&&a<0)a=i;if(!d&&a>=0){o+=`<rect x="${X(a).toFixed(1)}" y="8" width="${(X(i)-X(a)).toFixed(1)}" height="100" class="nt"/>`;a=-1}}
 for(const y of[0,50,100])o+=`<path d="M28 ${Y(y)}h284" class="gr"/><text x="24" y="${Y(y)+4}" text-anchor="end">${y}</text>`;
 let p='';for(let i=0;i<PN;i+=2)p+=`${i?'L':'M'}${X(i).toFixed(1)} ${Y(R.soc[i]).toFixed(1)}`;o+=`<path d="M28 ${Y(PW.lo)}h284" class="th"/><path d="${p}" class="ln"/>`;
 for(const[k,y,c]of[['ef',113,'ef'],['en',119,'en']]){let u=-1;for(let i=0;i<=PN;i++){const v=i<PN&&R[k][i];if(v&&u<0)u=i;if(!v&&u>=0){o+=`<rect x="${X(u).toFixed(1)}" y="${y}" width="${Math.max(1.5,X(i)-X(u)).toFixed(1)}" height="4" rx="1" class="${c}"/>`;u=-1}}}
 for(const h of[0,12,24,36,48])o+=`<text x="${X(h*12)}" y="138" text-anchor="${h?h===48?'end':'middle':'start'}">${h%24?'midnight':'noon'}</text>`;
 $('pwc').innerHTML=`<svg viewBox="0 0 316 142" role="img" aria-label="Battery level over 48 hours, with the times when the EFOY and the engine charge">${o}<g id="pwx"><path d="M0 8v116" class="cu"/><circle r="4" class="cd"/></g></svg>`}
function powAt(){const R=PW.run,i=Math.min(PN-1,Math.floor(PW.t)),h=(12+i/12)%24,ch=(R.ef[i]?EFW:0)+R.sl[i]+(R.en[i]?PW.amp*VB:0);$('pwt').value=i;const g=$('pwx');g.firstChild.setAttribute('transform',`translate(${28+i/PN*284} 0)`);g.lastChild.setAttribute('transform',`translate(${28+i/PN*284} ${8+100-R.soc[i]})`);
 $('pwnow').innerHTML=`<b>${Math.round(R.soc[i])}%</b> Day ${1+Math.floor((12+i/12)/24)}, ${String(Math.floor(h)).padStart(2,'0')}:${String(Math.round(h%1*60)).padStart(2,'0')}<br>Using ${Math.round(R.use[i])} W${ch>1?`, charging ${Math.round(ch)} W`:', not charging'}`;powLook()}
// the parts that draw or make power now light up, and so do their cables
function powLook(){if(!PW.on||!PW.run||mode!=='wire')return;const R=PW.run,i=Math.min(PN-1,Math.floor(PW.t)),on=LOAD.filter(l=>loadAt(l[0],i)>0),src=[[/^EFOY/,R.ef[i]],[/^Alternator/,R.en[i]],[/^Solar/,R.sl[i]>1],[/^Service battery|^Main battery/,true]];
 COMP.forEach(c=>{const m=c.m[0].material,a=on.some(l=>l[5].test(c[0])),b=src.some(q=>q[1]&&q[0].test(c[0]));m.emissiveIntensity=a||b?.6:.05;m.opacity=a||b?1:.16});
 const vis=[R.ef[i],false,R.ef[i],R.sl[i]>1,R.sl[i]>1,R.en[i]];WR.charge.children.forEach((o,k)=>o.visible=vis[k]);WR.shore.children.forEach(o=>o.visible=false);WM.supply.opacity=on.length?.8:.15;WM.data.opacity=WM.ant.opacity=.1;
 const sig=[Math.round(R.soc[i]),on.map(l=>l[0]),src.map(q=>+q[1]),Math.round(R.sl[i]/5)].join();if(sig!==PW.sig){PW.sig=sig;labels()}}
function powLabels(put,slim){const R=PW.run,i=Math.min(PN-1,Math.floor(PW.t)),at=n=>COMP.find(c=>c[0].startsWith(n)),L=(n,t,s)=>{const c=at(n);put(V(c[2],c[3]+c[6]/2,c[4]),t,s,[0,-22])};
 L('Service battery',`Battery ${Math.round(R.soc[i])}%`,null);document.querySelector('#labels').lastChild.className='on';if(R.ef[i])L('EFOY','EFOY',`+${EFW} W`);if(R.en[i])L('Alternator','Engine charging',`+${Math.round(PW.amp*VB)} W`);if(R.sl[i]>1)L('Solar reg','Solar',`+${Math.round(R.sl[i])} W`);
 for(const[id,n,p]of[['pilot','Autopilot','Gyropilot'],['pc','PC and screen','PC and'],['star','Starlink','Starlink'],['heat','Heater','Heater unit'],...(slim?[]:[['inst','Instruments','nke junction']])]){const w=loadAt(id,i);if(w)L(p,n,`${w} W`)}}
function powSet(on){PW.on=on;PW.play=false;$('pwplay').textContent='Play';$('w-find').setAttribute('aria-pressed',!on);$('w-pow').setAttribute('aria-pressed',on);$('wfind').hidden=on;$('wpow').hidden=!on;PW.sig='';if(on){powAll();go(HOME.wire)}else{for(const k in WR)WR[k].children.forEach(o=>o.visible=true);for(const k in WM){WM[k].opacity=1;WM[k].emissiveIntensity=.3}pick(null,-1,1)}}
function powAll(){powRun();powText();powChart();powAt()}
function powTick(dt){if(!PW.on||mode!=='wire'){PW.play=false;return}if(!still)WM.charge.emissiveIntensity=.45+.35*Math.sin(performance.now()/260);if(PW.play){PW.t+=dt*24;if(PW.t>=PN){PW.t=PN-1;PW.play=false}$('pwplay').textContent=PW.play?'Pause':'Play';PW.acc+=dt;if(PW.acc>.08||!PW.play){PW.acc=0;powAt()}}}
function powPanel(){$('pwl').innerHTML=LOAD.map(l=>`<div><span>${l[1]}<small>${l[2]}</small></span><label class="w"><input type="number" id="pww-${l[0]}" min="0" max="300" value="${l[3]}" aria-label="${l[1]}, watts">W</label><select id="pwd-${l[0]}" aria-label="${l[1]}, when on">${['1','.5','.25','n','0'].map(k=>`<option value="${k}"${k===l[4]?' selected':''}>${WHEN[k]}</option>`).join('')}</select></div>`).join('');
 for(const l of LOAD){$('pww-'+l[0]).oninput=e=>{PW.w[l[0]]=Math.max(0,Math.min(300,+e.target.value||0));powAll()};$('pwd-'+l[0]).onchange=e=>{PW.d[l[0]]=e.target.value;powAll()}}
 for(const k of['efoy','eng','sol'])$('pw-'+k).onclick=()=>{PW[k]=!PW[k];powAll()};$('pwamp').oninput=e=>{PW.amp=Math.max(5,Math.min(115,+e.target.value||5));powAll()};$('pwpan').oninput=e=>{PW.pan=Math.max(0,Math.min(600,+e.target.value||0));powAll()};
 $('pwlo').oninput=e=>{PW.lo=+e.target.value;if(PW.hi<PW.lo+20)$('pwhi').value=PW.hi=PW.lo+20;powAll()};$('pwhi').oninput=e=>{PW.hi=+e.target.value;if(PW.lo>PW.hi-20)$('pwlo').value=PW.lo=PW.hi-20;powAll()};$('pwsea').innerHTML=Object.entries(SUN).map(([k,v])=>`<option value="${k}"${k===PW.sea?' selected':''}>${v[0]}</option>`).join('');$('pwsea').onchange=e=>{PW.sea=e.target.value;powAll()};
 $('pwc').onclick=e=>{const b=$('pwc').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*316;PW.play=false;$('pwplay').textContent='Play';PW.t=Math.max(0,Math.min(PN-1,(x-28)/284*PN));powAt()};$('pwt').oninput=e=>{PW.play=false;$('pwplay').textContent='Play';PW.t=+e.target.value;powAt()};$('pwplay').onclick=()=>{PW.play=!PW.play;if(PW.play&&PW.t>=PN-2)PW.t=0;$('pwplay').textContent=PW.play?'Pause':'Play'};$('w-find').onclick=()=>powSet(false);$('w-pow').onclick=()=>powSet(true)}
// ---------- safety equipment: from the owner's safety chart, locations confirmed 30 December 2026 ----------
const NEED={mob:['Man overboard','#e8b400',[-10.2,4.3,-5.4,-3.9,.9,0]],clip:['Clip on','#e2572b',[-7.6,6.4,-6.4,-.6,.9,0]],fire:['Fire and first aid','#d23b32',[-2.6,3.3,3.6,-1.5,.75,-.35]],flood:['Water in the boat','#2a7fd4',[-6.4,8.6,8.6,-1.35,.1,.15]],leave:['Abandon ship','#ee7a1c',[-9.6,4.0,-5.0,-3.2,.7,-.3]],call:['Call and see','#8b52d6',[4.3,4.6,-4.3,.55,.45,.55]],gear:['Gear and tools','#66718c',[1.6,11.6,-7.4,-.75,.1,.0]]};
let NA=null,NS=-1;
// name, need, place, note, s, y, z, model, label height
const SAFE=()=>{const P=ITEMS[5][3],Q=ITEMS[6][3];return[
['Jonbuoy, danbuoy and horseshoe','mob','Stern rail, port corner','Glo Lite 2-in-1, inflatable, in its white case. Has a light, whistle and flag.',10.23,1.27,-1.2,'jon'],
['Baltic Lifesaver, inflatable ring','mob','Cockpit side wall, starboard','Yellow, rugby-ball shaped case. Inflates by itself in the water.',8.9,.85,.885,'baltic'],
['Rescue sling','mob','Port pushpit','For getting the person back on board.',9.88,1.36,-1.53,'sling'],
['Throwline','mob','Starboard pushpit','',10.12,1.32,1.12,'throw'],
['Rescue knife','mob','Under the tiller','',8.82,1.045,0,'knife'],
['Personal AIS and PLB beacons','mob','In the life vests','The vests hang in the port rear cabin.',6.98,1.24,-.8,'beacon'],
['Deck jackstays','clip','Both sides, along the coachroof','Permanent. Dyneema with reflective yarns.',4.7,0,0,'jack'],
['Cockpit jackstay','clip','Cockpit floor','Wichard. Two legs from one point forward, spreading aft.',8.1,.66,0,'ajack'],
['Life vests and safety lines','clip','Port rear cabin','Spinlock Vito, on the 50 cm dyneema line on the inside of the coachroof. Each vest carries its AIS or PLB beacon.',6.83,1.33,-.86,'vests'],
['Climbing harness','clip','Starboard rear cabin','On top of the ballast tank.',6.62,Q+.09,1.24,'harness'],
['Fire extinguisher, port','fire','Port side of the stairs','',6.28,.42,-.5,'ext'],
['Fire extinguisher, starboard','fire','Starboard side of the stairs','',6.28,.42,.5,'ext'],
['Fire blanket','fire','Port rear cabin','On top of the ballast tank.',6.5,P+.035,-1.22,'blanket'],
['First-aid kit','fire','Port rear cabin','On top of the ballast tank.',6.84,P+.1,-1.22,'aid'],
['Main battery switch','fire','Port rear cabin, by the stairs','Turn off to isolate the batteries.',6.62,.32,-.36,'sw'],
['Manual bilge pump','flood','Cockpit, port side, aft','No loose handle to find: it is built into the lid. Its hose is coiled on the rear cabin side.',9.35,.86,-1.02,'pump'],
['Electric bilge pump','flood','In front of the stairs','Centreline, below the floorboards.',5.78,-.27,0,'epump'],
['High-flow electric pump','flood','Starboard rear cabin, next to the EFOY','A valve switches it between a 7 m hose you aim by hand and the ballast transfer pipe.',8.42,.34,.68,'hpump'],
['Buckets and sponge','flood','Lazarette, starboard, by the stern','About 1 m to starboard of the centreline.',9.98,.42,1.0,'buckets'],
['Plug, log and depth sensors','flood','Ahead of the keel, below the floorboards','Tied beside the fittings.',3.6,hullY(3.6,.08)+.1,.08,'plug2'],
['Plug, sink','flood','Below the pentry sink','Tied beside the through-hull.',5.4,hullY(5.4,.86)+.1,-.86,'plug'],
['Plug, ballast intake','flood','Below the bottom step of the stairs','Tied beside the scoop.',5.98,hullY(5.98,.2)+.1,.2,'plug'],
['Plug, toilet','flood','Next to the toilet, just aft of the starboard ballast','Tied beside the through-hull.',7.42,hullY(7.42,.98)+.1,.98,'plug'],
['Plug, toilet rinse water','flood','Starboard rear cabin, below the shore charger','Tied beside the intake.',7.72,hullY(7.72,.33)+.1,.33,'plug'],
['EPIRB','leave','Aft of the pentry, port','ACR, mounted on the bulkhead.',6.26,.95,-.92,'epirb'],
['Liferaft','leave','Lazarette, centre',RAFTS[RAFT],9.86,.34,0,'raft'],
['Grab bag','leave','Port rear cabin','On top of the ballast tank. Holds the handheld VHF.',7.13,P+.14,-1.2,'grab'],
['Flares','call','In the tool bag','Just forward of the mast.',3.27,.1,-.05,'flares'],
['VHF','call','Nav station','ICOM 25 W, on the panel aft of the switchboard.',5.52,.83,1.28,'vhf'],
['AIS','call','Nav station','em-trak B951, behind the panel.',5.88,.73,1.36,'ais'],
['YB tracker','call','Nav station','',5.3,.7,1.18,'yb'],
['Binoculars','call','Nav station','',5.24,.6,1.02,'bino'],
['Search light','call','Nav station','',5.55,.6,1.0,'torch'],
['Anchor, port','gear','Under the port saloon berth, forward end','',3.45,.06,-.66,'anchor'],
['Sea anchor','gear','Under the port saloon berth, forward end','With the port anchor.',3.78,.06,-.72,'drogue'],
['Anchor, starboard','gear','Under the starboard saloon berth, aft end','',4.75,.06,.82,'anchor'],
['Tool bag','gear','Centreline, just forward of the mast','Flares, emergency navigation lights, backup VHF antenna, radar reflector, bolt cutters, foghorn, hand compass, day shapes and engine spares.',3.35,-.05,0,'tools'],
['Emergency tiller','gear','Lazarette floor, forward of the liferaft','Tied down, lying sideways.',9.55,.13,0,'etiller'],
['Boat hook','gear','Lazarette, next to the emergency tiller','',9.43,.12,0,'hook'],
['Storm jib','gear','Bow cabin','In its blue North Sails bag.',2.0,.44,0,'sbag'],
['Storm beds','gear','Both saloon berths','Lee cloths.',3.95,.42,0,'beds'],
['Coiled lines','gear','Starboard rear cabin','Hanging from the 50 cm dyneema line on the inside of the coachroof.',6.83,1.33,.86,'ropes']]};
let SF=[],HB=()=>0;
// the two liferafts share one place; the one chosen is drawn and listed
let RM={8:[],4:[]};
function raftSet(n){RAFT=n;const c=SF.find(c=>c[0]==='Liferaft');c[3]=RAFTS[n];for(const k in RM)for(const o of RM[k])o.visible=+k===n}
function safety(){SF=SAFE();const g0=G.safe;
 SF.forEach((c,i)=>{const[,need,,,s,y,z,kind]=c,g=new T.Group();g.position.copy(V(s,y,z));g.name=c[0];g0.add(g);c.m=[];const ms={},mt=(col,r=.55)=>ms[col]||(ms[col]=(c.m.push(M(col,r,0,{side:T.DoubleSide,transparent:true})),c.m[c.m.length-1])),
  put=(geo,col,x=0,yy=0,zz=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,mt(col));o.position.set(x,yy,zz);o.rotation.set(rx,ry,rz);o.userData.f=i;o.renderOrder=11;g.add(o);return o},
  B=(l,h,w,col,...a)=>put(new T.BoxGeometry(l,h,w),col,...a),Cy=(r,R,h,col,...a)=>put(new T.CylinderGeometry(r,R,h,24),col,...a),To=(R,r,col,arc,...a)=>put(new T.TorusGeometry(R,r,12,36,arc),col,...a),
  Ln=(pts,r,col)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.2),pts.length*8,r,8),col),H=Math.PI/2;
  const K={
  jon(){const sh=new T.Shape([[-.045,-.29],[.045,-.29],[.066,-.2],[.068,.18],[.05,.29],[-.05,.29],[-.068,.18],[-.066,-.2]].map(p=>new T.Vector2(...p))),hole=new T.Path([[-.03,.215],[.03,.215],[.024,.262],[-.024,.262]].map(p=>new T.Vector2(...p)));sh.holes.push(hole);
   put(new T.ExtrudeGeometry(sh,{depth:.075,bevelEnabled:true,bevelThickness:.017,bevelSize:.012,bevelSegments:4}),'#f7f7f5',.03,0,0,0,-H);B(.006,.44,.026,'#17181b',-.065,-.05,0);B(.012,.028,.034,'#d8241f',-.067,.15,0);B(.01,.045,.026,'#d8241f',-.02,-.335,0)},
  baltic(){const o=put(new T.SphereGeometry(1,28,18),'#f4d313');o.scale.set(.155,.0625,.0625);for(const x of[-.055,.055])put(new T.TorusGeometry(.0615,.008,10,30),'#17181b',x,0,0,0,H);B(.24,.07,.012,'#30343c',0,0,.062)},
  sling(){B(.31,.43,.17,'#f4f4f5');To(.11,.03,'#f0c419',4.4,0,0,-.1,0,0,-.6)},
  throw(){Cy(.055,.06,.6,'#f0c419');To(.045,.009,'#f7e27a',6.3,0,.33,0,0,H)},
  knife(){B(.13,.035,.03,'#d23b32',.05);B(.1,.026,.012,'#dfe3e8',-.06)},
  jack(){for(const sd of[-1,1]){const p=range(2.45,7.0,16).map(q=>{const w=HB(q)+.075;return[4.7-q,seatY(q,w*sd)+.022,w*sd]});Ln(p,.014,'#e2572b');for(const e of[p[0],p[p.length-1]])put(new T.SphereGeometry(.026,14,10),'#c4c8ce',...e)}},
  ajack(){const a=[.72,.025,0],y2=-.012,b=sd=>[-.86,y2,.58*sd];for(const sd of[-1,1]){Ln([a,[-.07,.006,.29*sd],b(sd)],.015,'#e2572b');put(new T.SphereGeometry(.026,14,10),'#c4c8ce',...b(sd))}put(new T.SphereGeometry(.026,14,10),'#c4c8ce',...a)},
  vests(){Ln([[-.25,.17,0],[.25,.17,0]],.007,'#8f9bb5');for(const x of[-.15,.035]){for(const w of[-1,1]){const o=put(new T.CapsuleGeometry(.04,.15,8,18),'#23252b',x+.048*w,-.03,0,0,0,.07*w);o.scale.z=.6;const k=put(new T.CapsuleGeometry(.0405,.03,6,18),'#e64a7b',x+.0525*w,-.075,0,0,0,.07*w);k.scale.set(1.01,.55,.64)}
   const n=To(.052,.026,'#23252b',Math.PI,x,.075,0);n.scale.set(1,1.25,.75);To(.082,.011,'#5b606d',6.3,x,-.15,-.0,H).scale.y=.55;B(.045,.03,.10,'#c4c8ce',x,-.15,0).scale.z=.95;To(.017,.006,'#f0d21c',6.3,x,-.115,.05);To(.017,.006,'#f0d21c',6.3,x,-.115,-.05);Ln([[x,-.15,.04],[x+.01,-.24,.0],[x,-.15,-.04]],.007,'#5b606d')}for(const x of[.15,.2])Ln([[x,.17,.01],[x-.015,-.02,.015],[x+.01,-.2,.01]],.01,'#e8b400')},
  harness(){B(.3,.06,.1,'#c9d64a',0,.05,0);for(const x of[-.09,.09])To(.075,.018,'#30343c',6.3,x,-.02,0,H*.75);To(.02,.007,'#dfe3e8',6.3,0,.05,.06)},
  ext(){Cy(.055,.055,.3,'#d8241f');put(new T.SphereGeometry(.055,20,14),'#d8241f',0,.15,0);Cy(.018,.02,.05,'#17181b',0,.215,0);B(.1,.02,.025,'#17181b',.02,.245,0);Ln([[.02,.21,0],[.075,.15,0],[.07,-.02,0]],.009,'#17181b');Cy(.056,.056,.09,'#f3f3f4',0,.02,0)},
  blanket(){B(.2,.06,.26,'#d8241f');B(.13,.064,.13,'#fff')},
  aid(){B(.27,.19,.2,'#d8241f');B(.03,.196,.11,'#fff');B(.1,.196,.032,'#fff');To(.035,.008,'#17181b',3.2,0,.095,0)},
  sw(){B(.09,.09,.05,'#d8241f');Cy(.03,.03,.03,'#f3f3f4',0,0,.035,H);B(.012,.055,.02,'#17181b',0,0,.055)},
  pump(){Cy(.075,.075,.05,'#3b6fd1',0,0,.02,H);Cy(.05,.05,.03,'#17181b',0,0,.055,H);Cy(.011,.011,.26,'#c4c8ce',.03,.13,.06,0,0,-.2)},
  epump(){Cy(.055,.06,.12,'#2a7fd4');Cy(.057,.057,.02,'#17181b',0,-.05,0);Cy(.014,.014,.07,'#17181b',.07,.0,0,0,0,H)},
  hpump(){Cy(.075,.075,.2,'#2a7fd4',0,0,0,0,0,H);Cy(.08,.08,.05,'#17181b',.1,0,0,0,0,H);B(.05,.06,.05,'#e8b400',.17,0,0);To(.13,.018,'#8fb7e8',6.3,-.02,-.06,-.17,H);To(.13,.018,'#8fb7e8',6.3,-.02,-.025,-.17,H)},
  buckets(){Cy(.13,.095,.23,'#2a7fd4');Cy(.132,.12,.05,'#1f66b0',0,.115,0);Cy(.118,.118,.004,'#123c6b',0,.142,0);Ln([[0,.13,-.13],[-.09,.02,-.0],[0,.13,.13]],.006,'#c4c8ce');B(.13,.05,.08,'#f0c419',.03,.165,0,0,.4)},
  raft(){RM={8:[],4:[]};RM[8].push(put(new T.CapsuleGeometry(.17,.42,8,24),'#aebfe3',0,0,0,H));for(const w of[-.15,.15])RM[8].push(To(.174,.014,'#17181b',6.3,0,0,w));RM[8].push(Ln([[0,.17,-.15],[0,.23,0],[0,.17,.15]],.012,'#17181b'));
   // 74 x 46 x 27 cm valise with soft corners
   const q=new T.Shape(),a=.15,b=.055,e=.07;q.moveTo(-a,-b-e);q.lineTo(a,-b-e);q.quadraticCurveTo(a+e,-b-e,a+e,-b);q.lineTo(a+e,b);q.quadraticCurveTo(a+e,b+e,a,b+e);q.lineTo(-a,b+e);q.quadraticCurveTo(-a-e,b+e,-a-e,b);q.lineTo(-a-e,-b);q.quadraticCurveTo(-a-e,-b-e,-a,-b-e);
   const geo=new T.ExtrudeGeometry(q,{depth:.66,bevelEnabled:true,bevelThickness:.04,bevelSize:.01,bevelSegments:5,curveSegments:8});geo.translate(0,-.035,-.33);RM[4].push(put(geo,'#aebfe3'));for(const w of[-.19,.19])for(const g of[B(.472,.276,.035,'#17181b',0,-.035,w)])RM[4].push(g);RM[4].push(Ln([[0,.1,-.17],[0,.165,-.06],[0,.165,.06],[0,.1,.17]],.012,'#17181b'))},
  grab(){Cy(.1,.1,.26,'#f39a1c');To(.075,.02,'#d97c08',6.3,0,.13,0,H);Ln([[.09,.1,0],[.15,0,0],[.09,-.1,0]],.01,'#17181b')},
  vhf(){B(.17,.08,.05,'#22242b');B(.08,.045,.006,'#9fd4c4',-.02,.008,-.027);Cy(.014,.014,.012,'#d23b32',.065,.01,-.028,H)},
  ais(){B(.17,.09,.05,'#8b52d6')},
  bino(){for(const w of[-.035,.035]){Cy(.022,.034,.13,'#22242b',0,0,w,0,0,H);Cy(.031,.031,.004,'#7fa0d8',-.067,0,w,0,0,H)}B(.05,.02,.05,'#22242b')},
  torch(){Cy(.02,.02,.17,'#22242b',.03,0,0,0,0,H);Cy(.036,.022,.05,'#22242b',-.08,0,0,0,0,H);Cy(.033,.033,.005,'#fff3b0',-.107,0,0,0,0,H)},
  anchor(){Cy(.012,.012,.42,'#2f55b0',.03,.03,0,0,0,H);for(const sd of[-1,1]){const h=new T.Shape([[0,0],[-.24,.02],[-.02,.12]].map(p=>new T.Vector2(...p)));const o=put(new T.ShapeGeometry(h),'#2f55b0',.22,-.0,.015*sd,sd>0?H:-H)}Cy(.012,.012,.3,'#2f55b0',.22,0,0,H)},
  drogue(){put(new T.ConeGeometry(.11,.28,24,1,true),'#e2402f',0,0,0,0,0,H);To(.11,.008,'#17181b',6.3,.14,0,0,0,H)},
  tools(){B(.42,.17,.22,'#2b2e36');for(const x of[-.2,.2])B(.03,.176,.226,'#f0a81c',x);Ln([[-.12,.08,0],[0,.16,0],[.12,.08,0]],.011,'#17181b');Cy(.012,.012,.3,'#2a7fd4',0,.1,.05,0,0,H)},
  beacon(){for(const x of[-.12,.04]){B(.035,.075,.025,'#f7e94a',x);Cy(.004,.004,.09,'#17181b',x+.01,.08,0)}},
  epirb(){Cy(.05,.055,.15,'#f2e530');put(new T.SphereGeometry(.05,20,12,0,7,0,1.6),'#fff',0,.075,0);Cy(.005,.005,.17,'#17181b',.025,.17,0);B(.02,.2,.13,'#f3f3f4',-.06,.0,0)},
  flares(){[['#d8241f',-.06],['#ee7a1c',0],['#d8241f',.06]].forEach(([c,x])=>{Cy(.018,.018,.2,c,x,.02,0);Cy(.019,.019,.03,'#f3f3f4',x,.11,0)})},
  plug(){Cy(.04,.015,.16,'#e0a552');Cy(.028,.032,.05,'#17181b',.09,-.06,0);Ln([[0,.05,0],[.06,.04,.02],[.09,-.03,0]],.005,'#e2572b')},plug2(){for(const w of[-.09,.09]){Cy(.04,.015,.16,'#e0a552',0,0,w);Cy(.028,.032,.05,'#17181b',.09,-.06,w);Ln([[0,.05,w],[.06,.04,w+.02],[.09,-.03,w]],.005,'#e2572b')}},
  yb(){B(.12,.05,.09,'#f0a81c');B(.07,.052,.045,'#17181b')},
  etiller(){Cy(.02,.02,1.1,'#d5dae2',0,0,0,H);Cy(.032,.032,.12,'#17181b',0,0,.55,H);for(const w of[-.3,.3])To(.03,.009,'#e2572b',6.3,0,0,w)},
  hook(){Cy(.013,.013,1.5,'#8f9bb5',0,0,0,H);To(.045,.011,'#17181b',3.6,-.03,0,-.77,0,H)},
  sbag(){const pf=[[0,-.36],[.07,-.358],[.112,-.335],[.13,-.29],[.136,-.2],[.14,-.05],[.137,.1],[.126,.2],[.098,.265],[.05,.3],[.03,.318],[.04,.34],[.068,.375],[.06,.38],[0,.33]].map(p=>new T.Vector2(...p)),q=new T.SplineCurve(pf).getPoints(90),geo=new T.LatheGeometry(q,64),P=geo.attributes.position,uv=geo.attributes.uv;
   // soft cloth: lies flat underneath, sags in the middle, with folds that run into the drawstring
   for(let k=0;k<P.count;k++){const y=P.getY(k),a=Math.atan2(P.getX(k),P.getZ(k)),R=Math.hypot(P.getX(k),P.getZ(k)),n=Math.max(0,Math.min(1,(y-.12)/.18)),f=1+n*.11*Math.sin(a*11)+.022*Math.sin(a*3+y*17)+.016*Math.sin(a*5-y*31);let u=R*Math.sin(a)*f*(.86-.05*Math.cos(y*9)),w=R*Math.cos(a)*f*1.16;u=u<-.085?-.085+(u+.085)*.15:u;P.setX(k,u);P.setZ(k,w);uv.setY(k,(y+.36)/.74)}geo.computeVertexNormals();
   const t=tex(1024,1024,(x,W,h)=>{x.fillStyle='#0d3f9c';x.fillRect(0,0,W,h);x.strokeStyle='rgba(5,20,60,.55)';x.lineWidth=5;for(const v of[.09,.8]){x.beginPath();x.moveTo(0,(1-v)*h);x.lineTo(W,(1-v)*h);x.stroke()}
    x.fillStyle='#14161b';for(const v of[.26,.66])x.fillRect(0,(1-v)*h-16,W,32);x.fillStyle='#e9ecf2';x.fillRect(0,(1-.9)*h-9,W,18);
    x.textAlign='center';x.textBaseline='middle';x.font='700 54px '+FONT;for(const[u,a]of[[.075,1],[.425,-1]]){x.save();x.translate(u*W,(1-.46)*h);x.rotate(a*Math.PI/2);x.fillStyle='#f3f4f6';x.fillRect(-172,-44,344,88);x.fillStyle='#0d3f9c';x.fillText('STORM JIB',0,3);x.restore()}});
   const m=M('#ffffff',.85,0,{map:t,side:T.DoubleSide,transparent:true});c.m.push(m);m.userData.glow='#0d3f9c';const o=new T.Mesh(geo,m);o.rotation.z=H;o.userData.f=i;o.renderOrder=11;g.add(o);
   Ln([[.167,.105,0],[.12,.165,.02],[-.07,.165,.02],[-.128,.115,0]],.009,'#17181b')},
  beds(){for(const sd of[-1,1]){B(1.5,.36,.012,'#8d96ad',0,0,.57*sd);for(const x of[-.7,.7])Ln([[x,.18,.57*sd],[x*.98,.62,.68*sd]],.007,'#66718c')}},
  ropes(){Ln([[-.25,.17,0],[.25,.17,0]],.007,'#8f9bb5');
   // each coil: long loops gathered by wraps, an eye over the line, 50 cm from the line to the bottom
   [['#2a7fd4',-.18],['#f3f3f4',-.06],['#c23b4e',.06],['#3aa86b',.18]].forEach(([c,x],q)=>{const loop=(p,r)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)),true,'catmullrom',.5),90,r,8,true),c);
    for(let i=0;i<7;i++){const k=(i-3)/3,w=.043-.006*Math.abs(k),z=.024*k,d=-.322+.012*Math.abs(k)+.004*((i+q)%2);loop([[x+.008,.10,z*.35],[x+w*.75,.02,z*.8],[x+w,-.12,z],[x+w*.92,-.25,z],[x,d,z],[x-w*.92,-.25,z],[x-w,-.12,z],[x-w*.75,.02,z*.8],[x-.008,.10,z*.35]],.0062)}
    for(let i=0;i<6;i++){const o=To(.0235,.0063,c,6.3,x,.045+i*.0115,0,H);o.scale.y=.95}
    loop([[x+.009,.10,.0],[x+.016,.15,.004],[x,.184,.0],[x-.016,.15,-.004],[x-.009,.10,0]],.006)})}};K[kind]();
  c.lp=kind==='jack'?V(4.2,seatY(4.2,HB(4.2)+.075)+.03,-(HB(4.2)+.075)):kind==='beds'?V(3.95,.6,-.57):V(s,y+({vests:.17,ropes:.17,ext:.24,jon:.32,baltic:.09,sling:.2,throw:.3,buckets:.16,raft:.17,grab:.14,pump:.22,epirb:.26,flares:.13,sbag:.13}[kind]||.06),z)});
 // context: the tiller, which the glass deck would hide
 {const m=M('#565b68',.6);const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(9.95,.66,0),V(9.6,.78,0),V(9.15,1.02,0),V(8.7,1.14,0),V(8.3,1.17,0)],false,'catmullrom',.5),40,.024,10),m);G.safe.add(t)}
 G.safe.visible=false;
$('nl').onclick=e=>{const g=e.target.closest('summary'),b=e.target.closest('button');if(g){e.preventDefault();const k=g.dataset.g;pickS(k===NA?null:k,-1,1)}else if(b&&b.dataset.r){raftSet(+b.dataset.r);const o=RAFT===8?'raft4':'raft',w=RAFT===8?'raft':'raft4';if(KGO.has(o)){KGO.delete(o);KGO.add(w);for(const k of[o,w])$('kgl').querySelector(`[value=${k}]`).checked=k===w;kgLook()}pickS(NA,NS,false)}else if(b){const i=+b.dataset.f;pickS(SF[i][1],i===NS?-1:i,SF[i][1]!==NA)}};
 let dn=null;const el=ren.domElement,ray=new T.Raycaster();el.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);el.addEventListener('pointerup',e=>{if(mode!=='safe'||!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const b=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=ray.intersectObjects(G.safe.children,true).find(q=>q.object.userData.f!=null&&(!NA||SF[q.object.userData.f][1]===NA))||ray.intersectObjects(G.safe.children,true).find(q=>q.object.userData.f!=null);if(h){const i=h.object.userData.f;pickS(SF[i][1],i,false)}})}
function pickS(a,i,move){NA=a;NS=i;
 SF.forEach((c,j)=>c.m.forEach(m=>{const off=a&&c[1]!==a||i>=0&&j!==i;m.opacity=a&&c[1]!==a?.1:off?.45:1;m.depthWrite=m.opacity===1;m.emissive.set(m.userData.glow||m.color);m.emissiveIntensity=j===i?.45:.12}));
 groups('nl',Object.entries(NEED).map(([k,v])=>`<details${k===a?' open':''}><summary id="ng-${k}" data-g="${k}"><i style="background:${v[1]}"></i><span>${v[0]}</span><span class="v">${SF.filter(c=>c[1]===k).length}</span></summary>`+SF.map((c,j)=>c[1]===k?`<button id="nf${j}" data-f="${j}" aria-pressed="${j===i}">${c[0]}<small>${c[2]}${c[3]?'. '+c[3]:''}</small></button>${c[0]==='Liferaft'?`<div class="row" role="group" aria-label="Which liferaft" style="margin:2px 0 10px">${[[8,'8 persons'],[4,'Plastimo, 4 persons']].map(q=>`<button id="rf${q[0]}" data-r="${q[0]}" aria-pressed="${RAFT===q[0]}">${q[1]}</button>`).join('')}</div>`:''}`:'').join('')+'</details>').join(''));if(i>=0&&!move)$('nf'+i).scrollIntoView({block:'nearest'});
 labels();if(move)go(a?NEED[a][2]:HOME.safe)}
// ---------- plumbing and fuel: places given by the owner on 31 December 2026 ----------
let DY,FLR; // deck and cockpit floor heights, set when the deck is built
// the overflow hose of each ballast tank comes up through the deck behind the stanchion: clear, ribbed, with an open end
function overflow(g){const cl=M('#cfe0f2',.25,0,{transparent:true,opacity:.62,depthWrite:false}),rb=M('#8fa9c8',.4),bk=M('#1b1c20',.6);for(const sd of[-1,1]){const z=(beam(7.6)-.1)*sd,y=DY(7.6,Math.abs(z)),c=new T.CatmullRomCurve3([[7.6,0],[7.6,.17],[7.625,.28],[7.7,.345],[7.79,.35],[7.89,.305],[7.98,.21]].map(([s,h])=>V(s,y+h,z)),false,'catmullrom',.5);
 add(g,new T.TubeGeometry(c,50,.025,16),cl,'Overflow hose');for(let i=1;i<44;i++){const u=i/44,o=add(g,new T.TorusGeometry(.0253,.0022,6,18),rb,'Overflow hose rib');o.position.copy(c.getPointAt(u));o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),c.getTangentAt(u))}
 const f=add(g,new T.CylinderGeometry(.05,.052,.012,24),bk,'Overflow deck fitting');f.position.copy(V(7.6,y+.006,z));const k=add(g,new T.CylinderGeometry(.029,.031,.05,20),bk,'Overflow collar');k.position.copy(V(7.6,y+.035,z))}}
const fillAt=()=>{const z=beam(4.88)-.2;return[4.88,DY(4.88,z),-z]};
const PSUB={bal:['Ballast',[2.6,3.3,-5.6,-1.45,.3,0]],wat:['Water',[3.6,3.6,5.4,-.9,.2,0]],bil:['Bilge',[1.8,4.6,-6.2,-2.1,.3,0]],fuel:['Fuel',[-6.6,3.3,5.2,-2.8,.3,-.1]]};
const PCOL={bal:'#2a7fd4',wat:'#1f9aa8',was:'#8a6a4a',bil:'#8b52d6',fuel:'#e0a21c',air:'#8b93a6',hot:'#d23b32'};
// name, part, s, y, z, note, label offset
const PC=()=>{const f=fillAt(),dk=(s,z)=>DY(s,z),oz=beam(7.6)-.1;return[
['Scoop','bal',5.98,-.42,.06,'Below the bottom step of the stairs. Push it down to use it, and turn it so the opening faces forward to fill or aft to empty.',[-70,60]],
['Ballast pump','bal',6.06,-.16,.2,'Starboard front corner of the engine bay. Pushes water into the thick hose.',[-60,-96]],
['Thick hose between the tanks','bal',7.38,-.13,0,'About 25 cm across. Crosses behind the engine.',[16,96]],
['Gate, port','bal',7.33,.16,-.6,'Lifts up inside the thick hose.',[60,40]],
['Gate, starboard','bal',7.33,.16,.6,'Lifts up inside the thick hose.',[96,-34]],
['Gate loops','bal',7.33,1.05,-.6,'Just outside the companionway, one on each side. Pull the loop up and its rod lifts the gate.',[30,-70]],
['Overflow hose, port','bal',7.72,dk(7.6,oz)+.34,-oz,'Clear ribbed hose on the side deck, just behind the stanchion. Water runs out here when the tank is full.',[84,-34]],
['Overflow hose, starboard','bal',7.72,dk(7.6,oz)+.34,oz,'The same on the starboard side.',[70,-64]],
['Deck filler','wat',f[0],f[1],f[2],'On the side deck, right above the aft corner of the tank, close to the hull.',[-20,-60]],
['Fresh water tank','wat',4.5,-.06,-.85,'80 L, under the port saloon berth.',[-60,70]],
['Freshwater pump','wat',5.5,.08,-.85,'Under the pentry sink.',[70,60]],
['Sink and tap','wat',5.32,.74,-.95,'In the pentry, port side.',[60,-56]],
['Sink drain','wat',5.4,-.2,-.8,'Through-hull below the pentry sink.',[-10,84]],
['Toilet','wat',7.66,.3,.95,'Just aft of the starboard ballast tank.',[80,-56]],
['Toilet rinse intake','wat',7.72,-.22,.33,'Through-hull below the shore charger.',[96,62]],
['Toilet outlet','wat',7.42,-.12,.98,'Through-hull next to the toilet.',[-40,88]],
['Electric bilge pump','bil',5.78,-.24,0,'In front of the stairs, on the centreline below the floorboards.',[-60,64]],
['High-flow electric pump','bil',8.42,.34,.68,'Starboard rear cabin, next to the EFOY. A valve switches it between a 7 m hose you aim by hand and the ballast hose.',[70,-70]],
['Manual bilge pump','bil',9.35,.86,-1.02,'Cockpit, port side aft. The handle is built into the lid.',[40,-64]],
['Manual pump hose','bil',9.08,.6,-1.04,'A coil on the rear cabin side of the manual pump.',[-70,70]],
['Fuel filler','fuel',7.93,FLR(7.93)+.02,0,'In the cockpit floor, right above the tank.',[-60,-110]],
['Fuel tank','fuel',7.91,.16,.12,'35 L, on the centreline.',[-120,64]],
['Tank vent','fuel',7.76,.84,.475,'A hose rises from the tank and opens into the cockpit next to the starboard portlight.',[-90,-40]],
['T-piece','fuel',7.52,.03,0,'Splits the fuel between the engine and the heater.',[40,104]],
['Heater fuel line','fuel',8.7,.06,0,'A narrow line that runs aft along the centreline.',[-30,90]],
['Heater','fuel',9.43,.36,-.75,'Port side of the lazarette, on the bulkhead.',[-60,-60]],
['Engine','fuel',6.9,.2,0,'Volvo Penta D1-20.',[70,-80]],
['Cooling water','fuel',7.092,-.53,0,'Drawn in through the small openings near the front edge of the saildrive leg.',[90,40]]]};
let PP=[],PSU='bal',PI=-1,BST='shut',PLV={p:0,s:0},PG={},PT=0;const BMODE={shut:['All shut','Gates down, scoop up. The water stays where it is.'],fp:['Fill port','Push the scoop down with the opening facing forward. Pull up the port loop to open its gate, then start the pump. When water runs out of the overflow hose the tank is full: stop the pump, then close the gate, or do both at the same time.'],fs:['Fill starboard','Push the scoop down with the opening facing forward. Pull up the starboard loop to open its gate, then start the pump. When water runs out of the overflow hose the tank is full: stop the pump, then close the gate, or do both at the same time.'],mv:['Move across','Just before a tack, open both gates. The water runs down through the thick hose to the lower tank, usually in 5 to 6 seconds. Close both gates, then tack.'],em:['Empty','With the pump off, push the scoop down with the opening facing aft, and open the gate of the full tank. Gravity helps the water run out through the scoop. Take out what is left with the high-flow bilge pump, with its valve set to the ballast hose.']};
function plumbing(){overflow(G.gear);{const[s,y,z]=fillAt(),o=add(G.gear,new T.CylinderGeometry(.038,.04,.01,28),mSteel,'Fresh water filler');o.position.copy(V(s,y+.008,z))}
 PP=PC();const g0=G.plumb,fl=FLR(7.93);for(const k in PSUB){PG[k]=new T.Group();g0.add(PG[k])}overflow(PG.bal);PG.bal.traverse(o=>{if(o.material)o.renderOrder=12});
 const mat={},mt=(c,o=1)=>mat[c+o]||(mat[c+o]=M(PCOL[c]||c,.45,0,{emissive:PCOL[c]||c,emissiveIntensity:.18,transparent:true,opacity:o,depthWrite:o===1})),
 pts=(q,r)=>q.map(([s,y,z])=>{const w=Math.abs(z);if(w<beam(s)*.94&&y<.3&&r)y=Math.max(y,hullY(s,w)+r+.02);return V(s,y,z)}),
 pipe=(k,q,r,c,free)=>{const v=new T.CatmullRomCurve3(pts(q,free?0:r),false,'catmullrom',.35),o=add(PG[k],new T.TubeGeometry(v,q.length*14,r,14),typeof c==='string'?mt(c):c,'Pipe');o.renderOrder=10;return v},
 bx=(k,s,y,z,l,h,w,c)=>{const o=box(PG[k],s,y,z,l,h,w,mt(c),'Part');o.renderOrder=11;return o},cy=(k,s,y,z,r,R,h,c,rx=0,rz=0)=>{const o=add(PG[k],new T.CylinderGeometry(r,R,h,24),mt(c),'Part');o.position.copy(V(s,y,z));o.rotation.set(rx,0,rz);o.renderOrder=11;return o},H=Math.PI/2,
 thru=(k,s,z,c)=>cy(k,s,hullY(s,Math.abs(z))+.03,z,.03,.04,.09,c);
 // ballast
 const hz=[1.0,.8,.6,.3,0].map(z=>[7.38-.2*Math.max(0,(z-.45)/.55)**1.4,hullY(7.38,z)+.16,z]),hs=[...hz.map(q=>[q[0],q[1],-q[2]]),...hz.slice(0,-1).reverse()];
 PT={};PT.hose=pipe('bal',hs,.125,mt('bal',.34));for(let i=1;i<34;i++){const u=i/34,o=add(PG.bal,new T.TorusGeometry(.126,.004,6,34),mt('bal',.8),'Hose rib');o.position.copy(PT.hose.getPointAt(u));o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),PT.hose.getTangentAt(u));o.renderOrder=11}
 PT.gate={};for(const[k,sd,u]of[['p',-1,0],['s',1,1]]){let b=0,d=9;for(let i=0;i<=200;i++){const p=PT.hose.getPointAt(i/200),e=Math.abs(p.z-.6*sd);if(e<d){d=e;b=i/200}}const p=PT.hose.getPointAt(b),n=PT.hose.getTangentAt(b),ang=Math.atan2(-n.z,n.x),fr=add(PG.bal,new T.BoxGeometry(.05,.62,.32),mt('#5b606d',.3),'Gate housing');fr.position.copy(p).add(new T.Vector3(0,.17,0));fr.rotation.y=ang;fr.renderOrder=11;
  const q=new T.Group();q.position.copy(p);q.userData.y=p.y;PG.bal.add(q);const m=(geo,c,y,z=0)=>{const o=new T.Mesh(geo,mt(c));o.position.set(0,y,z);o.rotation.y=ang;o.renderOrder=12;q.add(o);return o};m(new T.BoxGeometry(.018,.27,.27),'#e8692e',0);const top=1.0-p.y;m(new T.CylinderGeometry(.008,.008,top-.13,10),'#c4c8ce',.13+(top-.13)/2);const lp=m(new T.TorusGeometry(.035,.007,10,28),'#e2572b',top+.035);lp.rotation.y=0;PT.gate[k]=q;
  for(const c of PP)if(c[0].startsWith('Gate, '+(sd<0?'port':'star'))){c[2]=5.2-p.x;c[3]=p.y+.2;c[4]=p.z}if(sd<0)for(const c of PP)if(c[0]==='Gate loops'){c[2]=5.2-p.x;c[3]=1.04;c[4]=p.z}}
 const yb=hullY(5.98,.06);cy('bal',5.98,yb+.14,.06,.034,.034,.3,'bal');cy('bal',5.98,yb+.02,.06,.055,.06,.05,'#23252b');const sc=PT.scoop=new T.Group();sc.position.copy(V(5.98,yb,.06));sc.userData.y=yb;PG.bal.add(sc);
 {const c=new T.CatmullRomCurve3([[0,.26,0],[0,-.02,0],[.015,-.07,0],[.07,-.085,0]].map(v=>new T.Vector3(...v)),false,'catmullrom',.4),o=new T.Mesh(new T.TubeGeometry(c,30,.026,16),mt('#17181b'));o.renderOrder=12;sc.add(o);const r=new T.Mesh(new T.TorusGeometry(.027,.005,8,24),mt('#e8692e'));r.position.set(.072,-.085,0);r.rotation.y=H;r.renderOrder=12;sc.add(r);const h=new T.Mesh(new T.CylinderGeometry(.01,.01,.14,12),mt('#e8692e'));h.rotation.x=H;h.position.y=.27;h.renderOrder=12;sc.add(h)}
 PT.feed=pipe('bal',[[5.98,yb+.2,.08],[6.0,yb+.23,.16],[6.06,-.14,.2]],.022,'bal',1);PT.out=pipe('bal',[[6.06,-.14,.22],[6.2,-.1,.26],[6.7,-.1,.27],[7.1,-.12,.27],[7.3,-.1,.24]],.022,'bal');cy('bal',6.06,-.16,.2,.06,.065,.15,'#23252b');cy('bal',6.06,-.065,.2,.045,.06,.05,'bal');
 PT.ov={};for(const[k,sd]of[['p',-1],['s',1]]){const z=(beam(7.6)-.1),y=DY(7.6,z);PT.ov[k]=pipe('bal',[[7.22,ITEMS[5][3]-.02,1.38*sd],[7.3,ITEMS[5][3]+.1,1.41*sd],[7.52,y-.12,(z-.01)*sd],[7.6,y,z*sd]],.025,'bal',1);PT.ov[k+'o']=new T.CatmullRomCurve3([[7.6,0],[7.6,.17],[7.625,.28],[7.7,.345],[7.79,.35],[7.89,.305],[7.98,.21],[8.05,.06],[8.08,0]].map(([s,h])=>V(s,y+h,z*sd)),false,'catmullrom',.5)}
 // fresh water and toilet
 const F=fillAt();pipe('wat',[F,[4.88,.8,F[2]+.03],[4.88,.3,-1.08],[4.86,-.02,-1.0]],.02,'wat',1);cy('wat',F[0],F[1]+.012,F[2],.038,.04,.014,'#c4c8ce');cy('wat',5.5,.08,-.85,.05,.05,.16,'#23252b',0,H);
 pipe('wat',[[4.95,-.16,-.8],[5.15,-.1,-.8],[5.35,.05,-.84],[5.42,.08,-.85]],.011,'wat');pipe('wat',[[5.58,.08,-.85],[5.62,.2,-.98],[5.5,.5,-1.12],[5.36,.66,-1.12],[5.36,.7,-1.1]],.011,'wat',1);pipe('wat',[[5.36,.68,-1.1],[5.36,.86,-1.1],[5.35,.9,-1.05],[5.35,.86,-.99]],.011,'#c4c8ce',1);
 {const o=add(PG.wat,new T.SphereGeometry(.15,28,14,0,7,H,H),mt('#c4c8ce',.8),'Sink');o.scale.set(1,.8,.85);o.position.copy(V(5.32,.7,-.93));o.renderOrder=11}pipe('wat',[[5.32,.58,-.93],[5.33,.3,-.92],[5.4,.05,-.86],[5.4,-.18,-.86]],.018,'was');thru('wat',5.4,-.86,'was');
 {const by=hullY(7.68,.95)+.03,o=add(PG.wat,new T.CylinderGeometry(.15,.1,.26,28),mt('#f3f3f4'),'Toilet');o.position.copy(V(7.68,by+.15,.95));o.scale.z=.85;const r=add(PG.wat,new T.TorusGeometry(.135,.022,12,36),mt('#23252b'),'Toilet seat');r.rotation.x=H;r.scale.y=.85;r.position.copy(V(7.68,by+.29,.95));cy('wat',7.68,by+.17,.76,.04,.04,.24,'#c4c8ce');for(const c of PP)if(c[0]==='Toilet')c[3]=by+.32;
  pipe('wat',[[7.72,hullY(7.72,.33)+.06,.33],[7.73,.02,.45],[7.72,.1,.66],[7.68,by+.14,.76]],.012,'wat');pipe('wat',[[7.6,by+.08,.95],[7.48,by+.13,.97],[7.42,by+.05,.98]],.022,'was')}thru('wat',7.72,.33,'wat');thru('wat',7.42,.98,'was');
 // bilge
 cy('bil',5.78,-.27,0,.055,.06,.12,'bil');cy('bil',5.78,-.32,0,.057,.057,.02,'#17181b');cy('bil',8.42,.34,.68,.075,.075,.2,'bil',0,H);cy('bil',8.3,.34,.68,.03,.03,.08,'#e8b400',H);pipe('bil',[[8.3,.34,.68],[8.05,.2,.6],[7.75,.02,.5],[7.5,-.06,.42],[7.4,-.08,.38]],.022,'bil');cy('bil',9.35,.86,-1.02,.075,.075,.05,'bil',H);cy('bil',9.32,.99,-.96,.011,.011,.26,'#c4c8ce',0,-.2);
 {const q=[];for(let i=0;i<=100;i++){const a=i/100*Math.PI*8+Math.PI/2;q.push([9.05+.05*i/100+.008*Math.sin(a*3),.6+.15*Math.sin(a),-1.04+.15*Math.cos(a)])}pipe('bil',[...q,[9.14,.79,-1.03],[9.24,.86,-1.02],[9.33,.86,-1.02]],.017,mt('bil',.9),1)}{const v=pipe('bil',hs,.125,mt('bal',.16))}{const q=[];for(let i=0;i<=80;i++){const a=i/80*Math.PI*6;q.push([8.68+.13*Math.cos(a),.26+.02*i/27,.7+.13*Math.sin(a)])}pipe('bil',[[8.52,.34,.68],...q],.016,mt('bil',.85),1)}
 // fuel, heater and cooling water
 bx('fuel',7.91,.16,0,.45,.22,.4,'fuel').material=mt('fuel',.55);pipe('fuel',[[7.93,fl,0],[7.92,.27,0]],.024,'fuel',1);cy('fuel',7.93,fl+.012,0,.04,.042,.014,'#23252b');pipe('fuel',[[7.76,.27,.14],[7.74,.45,.3],[7.76,.72,.44],[7.76,.82,.46],[7.76,.84,.478]],.01,'air',1);cy('fuel',7.76,.84,.482,.017,.017,.01,'#23252b',H);
 pipe('fuel',[[7.69,.08,0],[7.52,.03,0],[7.35,.03,.05],[7.2,.08,.08]],.009,'fuel');pipe('fuel',[[7.52,.03,0],[7.62,-.02,0],[8.0,-.04,0],[8.7,.04,0],[9.15,.12,-.02],[9.32,.26,-.4],[9.43,.3,-.72]],.006,'fuel');bx('fuel',7.52,.03,0,.035,.03,.03,'#c89a3a');bx('fuel',9.43,.36,-.75,.13,.13,.32,'#5b606d');
 PT.cool=pipe('fuel',[[7.1,-.6,0],[7.08,-.3,0],[7.0,-.1,.02],[6.9,.02,.03]],.014,'wat',1);
 // moving water
 PT.dots=Array.from({length:70},()=>{const o=new T.Mesh(new T.SphereGeometry(.016,10,8),PT.dm||(PT.dm=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthTest:false})));o.renderOrder=30;o.visible=false;PG.bal.add(o);return o});PT.t=0;
 $('pseg').innerHTML=Object.entries(PSUB).map(([k,v])=>`<button id="ps-${k}">${v[0]}</button>`).join('');for(const k in PSUB)$('ps-'+k).onclick=()=>pickP(k,-1,1);
 $('bmode').innerHTML=Object.entries(BMODE).map(([k,v])=>`<button id="bm-${k}">${v[0]}</button>`).join('');for(const k in BMODE)$('bm-'+k).onclick=()=>{const L=PLV,a=L.p>=L.s;if(k==='em'&&Math.max(L.p,L.s)<.05)L.p=1;if(k==='mv'){if(Math.max(L.p,L.s)<.05)L.p=1;PT.from=L.p>=L.s?'p':'s'}if(k==='em')PT.from=L.p>=L.s?'p':'s';BST=k;plumbLook()};
 $('plist').onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.p;pickP(PSU,i===PI?-1:i,false)}};
 let dn=null;const el=ren.domElement;el.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);el.addEventListener('pointerup',e=>{if(mode!=='plumb'||!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const b=el.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=-1,d=34;PP.forEach((c,i)=>{if(c[1]!==PSU)return;const q=boat.localToWorld(V(c[2],c[3],c[4])).project(cam),r=Math.hypot((q.x+1)/2*b.width-x,(1-q.y)/2*b.height-y);if(r<d){d=r;best=i}});if(best>=0)pickP(PSU,best,false)});
 G.plumb.visible=false;plumbLook()}
function plumbLook(){for(const k in BMODE)$('bm-'+k).setAttribute('aria-pressed',BST===k);$('btext').textContent=BMODE[BST][1];$('bnow').textContent=BMODE[BST][0].toLowerCase()}
function pickP(k,i,move){PSU=k;PI=i;for(const q in PSUB){PG[q].visible=q===k;$('ps-'+q).setAttribute('aria-pressed',q===k)}$('pbal').hidden=k!=='bal';$('pnote').textContent={bal:'',wat:'Hose routes are assumed. No holding tank is drawn.',bil:'Where the pumps empty overboard is not drawn yet.',fuel:'The fuel filter and the exhaust are not drawn yet.'}[k];$('pnote').hidden=k==='bal';
 $('plist').innerHTML=PP.map((c,j)=>c[1]===k?`<button id="pp${j}" data-p="${j}" aria-pressed="${j===i}">${c[0]}<small>${c[5]}</small></button>`:'').join('');G.inside.traverse(o=>{if(o.material&&/^(Water ballast|Fresh water|Fuel tank|Engine$)/.test(o.name)){const f=/^Water/.test(o.name)?(k==='bal'||k==='bil'?.16:.05):/^Fresh/.test(o.name)?(k==='wat'?.85:.05):/^Fuel/.test(o.name)?0:k==='fuel'||k==='bal'?.4:.1;o.visible=f>0;o.renderOrder=/^Fresh/.test(o.name)?9:0;o.material.opacity=f}else if(/^Battery box/.test(o.name))o.visible=false});
 if(i>=0&&!move)$('pp'+i).scrollIntoView({block:'nearest'});labels();if(move)go(PSUB[k][1])}
// water moves along the pipes that are open, and the tanks fill or empty
function plumbTick(dt){if(mode!=='plumb'||PSU!=='bal'||!PT.dots)return;const L=PLV,q=Math.min(1,dt*5),fill=BST==='fp'?'p':BST==='fs'?'s':'',o=k=>BST==='mv'||fill===k||BST==='em'&&PT.from===k?1:0;
 for(const k of['p','s']){const g=PT.gate[k],y=g.userData.y+.27*o(k);g.position.y+=(y-g.position.y)*q}const dn=fill||BST==='em';PT.scoop.position.y+=(PT.scoop.userData.y+(dn?0:.13)-PT.scoop.position.y)*q;const a=BST==='em'?Math.PI:0;PT.scoop.rotation.y+=(a-PT.scoop.rotation.y)*q;
 const r=[];const half=(k,rev)=>u=>{const h=PT.hose,e=k==='p'?0:1,v=.5+(e-.5)*(rev?1-u:u);return h.getPointAt(v)};
 if(fill){if(L[fill]<1)L[fill]=Math.min(1,L[fill]+dt/9);else r.push([u=>PT.ov[fill].getPointAt(u),10],[u=>PT.ov[fill+'o'].getPointAt(u),14]);r.push([u=>PT.feed.getPointAt(u),6],[u=>PT.out.getPointAt(u),18],[half(fill),12])}
 if(BST==='mv'){const f=PT.from,t=f==='p'?'s':'p',d=Math.min(dt/6,L[f]);L[f]-=d;L[t]=Math.min(1,L[t]+d);if(L[f]>.01)r.push([u=>PT.hose.getPointAt(f==='p'?u:1-u),26])}
 if(BST==='em'){const f=PT.from;L[f]=Math.max(0,L[f]-dt/9);if(L[f]>.01)r.push([half(f,1),12],[u=>PT.out.getPointAt(1-u),18],[u=>PT.feed.getPointAt(1-u),6])}
 G.inside.traverse(m=>{if(/^Water ballast/.test(m.name)&&m.material)m.material.opacity=.14+.62*L[/port/.test(m.name)?'p':'s']});PT.t=(PT.t+(still?0:dt*.55))%1;let n=0;for(const[f,c]of r)for(let i=0;i<c&&n<PT.dots.length;i++){const d=PT.dots[n++];d.visible=true;d.position.copy(f(((i+PT.t*4)/c)%1))}for(;n<PT.dots.length;n++)PT.dots[n].visible=false;
 const tx=k=>L[k]<.02?'empty':L[k]>.98?'full':Math.round(L[k]*300)+' L',s=`Port ${tx('p')}, starboard ${tx('s')}`;if($('blev').textContent!==s)$('blev').textContent=s}
// ---------- crew: hydrostatics of the modelled hull, solved live ----------
let seatY=()=>1;
const LEGS={beat:'Beat',reach:'Reach',down:'Downwind'},WIND={light:['Light',6],medium:['Medium',14],heavy:['Heavy',22]};
// heel with both in the cockpit (assumed), sails set, and advice
const COND={light:{beat:[6,'J2B',''],reach:[4,'','C65A'],down:[1,'','A2B']},medium:{beat:[20,'J2B',''],reach:[15,'','A3A'],down:[5,'','A2B']},heavy:{beat:[24,'J3A',''],reach:[20,'J2B','JTA'],down:[8,'','A5A']}};
// seconds per mile: rm = per kg·m of righting moment (low, high), m = per kg carried, w = extra wave drag at 0.35° bow-down
// rm and m come from comparing the June 2025 fully crewed and double-handed ORC certificates;
// the top of the beat range is held to what the added righting moment can physically give
const COEF={light:{beat:{rm:[0,0],m:.035,w:7.3,v:4.88},reach:{rm:[0,0],m:.008,w:1.7,v:6.19},down:{rm:[0,0],m:.03,w:9.2,v:4.74}},medium:{beat:{rm:[.018,.04],m:.0115},reach:{rm:[.01,.018],m:.0115},down:{rm:[0,0],m:.0115}},heavy:{beat:{rm:[.029,.045],m:.02},reach:{rm:[.012,.018],m:.02},down:{rm:[0,0],m:.032}}};
const TIP={light:{beat:'Both to leeward near the companionway. Heel does more than trim.',reach:'Both to leeward. In flat water, one by the shrouds is worth trying.',down:'Both near the companionway, a little to leeward. Keep the trimmer on the sheet.'},medium:{beat:'Both on the windward rail with the windward tank full.',reach:'Both on the rail, tank full if she is overpowered.',down:'Tank empty. Stay in the cockpit and keep the weight low.'},heavy:{beat:'Both on the rail, tank full. Move aft a little if she slams.',reach:'Both on the rail well aft, tank full, bow kept up.',down:'Both well aft for bow height and rudder grip.'}};
const best={light:{beat:[7.8,'lee',7.2,'lee'],reach:[8.3,'lee',4.9,'lee'],down:[8.4,'lee',7.4,'lee']},medium:{beat:[7.9,'rail',6.6,'rail','wind'],reach:[8.6,'rail',7.6,'rail','wind'],down:[8.6,'mid',7.7,'lee']},heavy:{beat:[8.4,'rail',7.4,'rail','wind'],reach:[9.3,'rail',8.5,'rail','wind'],down:[9.4,'mid',8.7,'rail']}};
const REF=[[8.6,'mid'],[7.9,'mid']];
// full crew: how many stay in the cockpit, where the rest sit, and how far aft the last of them is
const FTIP={light:{beat:'Everyone to leeward and forward of the cockpit, sitting still. Only the helm stays in the cockpit.',reach:'Weight to leeward. Helm and trimmer in the cockpit.',down:'Weight to leeward, close together near the companionway.'},medium:{beat:'Helm and trimmer in the cockpit, the rest on the windward rail.',reach:'The rest on the rail, a little further aft than on a beat.',down:'Stay in or near the cockpit, balancing her level.'},heavy:{beat:'Everyone but the helm on the rail. Move aft a little if she slams.',reach:'Everyone but the helm on the rail, well aft.',down:'Everyone well aft for bow height and rudder grip.'}};
const FBEST={light:{beat:[1,'lee',7.6],reach:[2,'lee',7.8],down:[2,'lee',8]},medium:{beat:[2,'rail',7.5],reach:[2,'rail',8],down:[3,'lee',8]},heavy:{beat:[1,'rail',8],reach:[1,'rail',8.8],down:[2,'rail',9.2]}};
const seats=([m,side,s0],d=0)=>range(0,C.n-1,C.n-1).map(i=>i<m?{s:m>3?9.1-i*1.75/(m-1):8.8-i*.75,side:'mid',kg:C.kg}:{s:Math.max(.5,Math.min(9.4,s0-(i-m)*.5+d)),side,kg:C.kg});
const FSC=[['All in the cockpit',()=>[C.n,'mid',0]],['All to leeward',()=>[1,'lee',7.6]],['All on the rail',()=>[1,'rail',8]],['Two forward',()=>0],['Suggested',()=>FBEST[C.w][C.l]]];
function fullSeats(){const v=FSC[C.k][1]();if(v)C.p=seats(v,C.at);else{C.p=seats([C.n-2,'mid',0]);C.p[C.n-2]={s:.9,side:'mid',kg:C.kg};C.p[C.n-1]={s:3.2,side:'mid',kg:C.kg}}}
// sails and loose gear moved as one stack below deck: place, metres aft of the bow, metres to windward, height
const GA={home:['Usual places',3.5,0,.3],bow:['Bow',1.75,0,.5],high:['High side',4.4,1,.55],aft:['Aft',8.4,0,.62]};
const GTIP={home:'The spare sails lie forward and the loose gear around the middle of the cabin.',bow:'Lowers the bow and lifts the stern. A little less hull in the water, but the estimate shows no clear gain in light wind.',high:'Works like an extra person on the rail. Best on a beat or a reach with wind. Everything has to move across at each tack.',aft:'Keeps the bow up and the rudders deep. Mainly for running and fast reaching in a breeze, when a low bow would dig in.'};
let GK={at:'home',gear:60};
const sailKg=()=>{const w={J2:11,J3:9,JT:9,C6:12,A1:8,A2:8,A3:6,A5:7},c=COND[C.w][C.l];return KGS.reduce((a,q)=>a+q[1],0)-17-(w[c[1].slice(0,2)]||0)-(w[c[2].slice(0,2)]||0)};
// home: sails at 2.75 m and loose gear at 4.6 m from the bow, both on the centreline
const stackOf=()=>{if(GK.at==='home')return null;const a=sailKg(),g=GK.gear,q=GA[GK.at];return{kg:a+g,arm:q[2],loads:[[a+g,q[1]],[-a,2.75],[-g,4.6]]}};
function stackPanel(){$('gwhere').innerHTML=Object.entries(GA).map(([k,q])=>`<button id="gs-${k}">${q[0]}</button>`).join('');for(const k in GA)$('gs-'+k).onclick=()=>{GK.at=k;crewUpdate()};$('ggear').oninput=e=>{GK.gear=+e.target.value;crewUpdate()};}
function stackLook(now){const q=GA[GK.at],on=GK.at!=='home';
 for(const k in GA)$('gs-'+k).setAttribute('aria-pressed',GK.at===k);$('gstv').textContent=q[0].toLowerCase();$('gtip').textContent=GTIP[GK.at];const a=sailKg();$('ggv').textContent=`${GK.gear} kg`;$('gkg').textContent=`${a+GK.gear} kg: about ${a} kg of sails that are not set, and ${GK.gear} kg of loose gear.`;$('geff').hidden=!on;if(!on)return;
 const o=solve(C.p,C.b,true),[pa,pb]=perMile(now,o.dry,now.kgm-o.kgm,0).map(Math.round),F=(x,y)=>x===y?x:`${x} to ${y}`,sp=C.w!=='light'&&Math.abs(now.kgm-o.kgm)<5?'not estimated':!pa&&!pb?'about even':pa>=0?F(pa,pb)+' s/mile slower':pb<=0?F(-pb||0,-pa)+' s/mile faster':`${-pa} faster to ${pb} s/mile slower`,d=(v,u,up,dn,n=1,min=.05)=>Math.abs(v)<min?'no change':`${Math.abs(v).toFixed(n)}${u} ${v>0?up:dn}`;
 $('geff').innerHTML=[['Speed',sp],['Bow height',d((now.bow-o.bow)*100,' cm','higher','lower',0,.5)],['Trim',d((now.trim-o.trim)*57.3,'°','bow down','bow up',2,.01)],['Heel, same sails',d(Math.abs(now.heel)-Math.abs(o.heel),'°','more','less',1)],['Wetted hull',d(now.wet-o.wet,' m²','more','less',1)],['Righting',d(now.kgm-o.kgm,' kg·m','more','less',0,.5)]].map(q=>`<dt>${q[0]}</dt><dd>${q[1]}</dd>`).join('')}
let C={w:'light',l:'beat',p:[{s:8.6,side:'mid',kg:85},{s:.9,side:'mid',kg:85}],b:'none',x5:false,full:false,n:6,kg:83,k:0,at:0},pose={heel:0,trim:0,sink:0},saved=null,HY;
// z to windward is positive
const armOf=q=>q.side==='rail'?beam(q.s)-.13:q.side==='lee'?-(q.s>7.07&&q.s<7.9?.66:Math.max(.12,Math.min(1.2,beam(q.s)-.3))):0;
function hydro(sink,trim,h){if(!HY){const n=100,d=(LOA-.004)/n;HY={d,q:range(.002+d/2,LOA-.002-d/2,n-1).map(s=>{const a=section(s);return[s,[...a,...a.slice(0,-1).reverse().map(p=>[-p[0],p[1]])]]})}}
 const c=Math.cos(rad(h)),k=Math.sin(rad(h));let Vv=0,Mx=0,W=0;for(const[s,q]of HY.q){const e=sink-trim*(s-5.6);let a=0,g=0,z0=q[0][0]*c+q[0][1]*k,y0=-q[0][0]*k+q[0][1]*c-e;for(let i=1;i<q.length;i++){const z1=q[i][0]*c+q[i][1]*k,y1=-q[i][0]*k+q[i][1]*c-e;let A=z0,B=y0,D=z1,E=y1;if(B<0||E<0){if(B>0||E>0){const f=B/(B-E),z=A+f*(D-A);if(B>0){A=z;B=0}else{D=z;E=0}}a-=(B+E)/2*(A-D);g+=Math.hypot(D-A,E-B)}z0=z1;y0=y1}a=Math.abs(a);Vv+=a*HY.d;Mx+=a*s*HY.d;W+=g*HY.d}return[Vv,Mx/Vv,W]}
let L0;
function float(load,h){L0=L0||hydro(0,0,0);const m0=L0[0]*1024+150,m=m0+load.reduce((a,b)=>a+b[0],0),x=(m0*L0[1]+load.reduce((a,b)=>a+b[0]*b[1],0))/m;let s=.02,t=0;for(let i=0;i<9;i++){const f=(a,b)=>{const q=hydro(a,b,h);return[q[0]*1005/m-1,q[1]-x]},A=f(s,t),B=f(s+.002,t),D=f(s,t+.0005),a=(B[0]-A[0])/.002,b=(D[0]-A[0])/.0005,c=(B[1]-A[1])/.002,d=(D[1]-A[1])/.0005,e=a*d-b*c;s-=(A[0]*d-b*A[1])/e;t-=(a*A[1]-A[0]*c)/e}return{sink:s,trim:t,wet:hydro(s,t,h)[2]}}
const hullRM=h=>112.2*57.3*Math.sin(rad(h))*(1-.35*(h/60)**2);
function solve(ps,b,home){const c=COND[C.w][C.l],G0=home?null:stackOf(),kgm=ps.reduce((a,q)=>a+q.kg*armOf(q),0)+(G0?G0.kg*G0.arm:0)+(b==='wind'?399:b==='lee'?-399:0),HM=hullRM(c[0]);let lo=-15,hi=48;for(let i=0;i<40;i++){const m=(lo+hi)/2;hullRM(m)+kgm*Math.cos(rad(m))<HM?lo=m:hi=m}
 const crew=[...ps.map(q=>[q.kg,q.s]),...(G0?G0.loads:[])],h=lo,f=float(b==='none'?crew:[...crew,[300,6.83]],Math.abs(h)),dry=b==='none'?f:float(crew,Math.abs(h));return{...f,heel:h,kgm,dry,mass:b==='none'?0:300,bow:sheer(0)-f.sink-5.6*f.trim}}
function person(col,name){const g=new T.Group(),j=M(col,.7),p=M('#23252c',.8),k=M('#e0b496',.7),a=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o};
 a(new T.CapsuleGeometry(.15,.3,6,14),j,0,.36,0,.85,1,1.15);a(new T.SphereGeometry(.105,18,14),k,.02,.76,0);a(new T.SphereGeometry(.112,18,14,0,7,0,1.5),p,.01,.78,0);
 for(const z of[-.1,.1]){for(const[A,B,m,R]of[[[0,.1,z],[.4,.14,z*1.3],p,.068],[[.4,.14,z*1.3],[.46,-.24,z*1.3],p,.058],[[0,.55,z*1.9],[.2,.32,z*2.3],j,.05],[[.2,.32,z*2.3],[.38,.3,z*1.5],j,.043]]){const o=new T.Mesh(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(...A),new T.Vector3(...B)),1,R,10),m);o.castShadow=true;g.add(o);a(new T.SphereGeometry(R,10,8),m,...B)}}
 g.name=name;G.crew.add(g);return g}
const FIG=[];
// seconds a mile against another state, as a low and a high figure
function perMile(now,dry,dM,load){const k=COEF[C.w][C.l];let a,b;if(C.w==='light'){const f=3600/k.v*.22*(now.dry.wet-dry.wet)/dry.wet,w=k.w*(now.dry.trim-dry.trim)*57.3/.35;a=f+load;b=f+w+load}else{a=load-k.rm[0]*dM;b=load-k.rm[1]*dM}return a>b?[b,a]:[a,b]}
function crewUpdate(){crewUpdate0();if(mode==='crew')cog()}
function crewUpdate0(){const now=solve(C.p,C.b),ref=solve(C.full?seats([C.n,'mid',0]):REF.map((q,i)=>({s:q[0],side:q[1],kg:C.p[i].kg})),'none',true),k=COEF[C.w][C.l];pose=now;stackLook(now);FIG.forEach((f,i)=>f.visible=i<C.p.length);
 C.p.forEach((q,i)=>{const z=(armOf(q)+(q.side==='mid'&&q.s>7.07?(C.full?(i%2?-.5:.5):i?-.24:.24):0))*-lee,f=FIG[i],out=q.side==='rail';f.position.copy(V(q.s,seatY(q.s,z)+.02,z));f.rotation.y=out||q.side==='lee'&&!(q.s>7.07&&q.s<7.9)?(z>0?-Math.PI/2:Math.PI/2):q.side==='lee'?(z>0?Math.PI/2:-Math.PI/2):q.s>7.07?0:0});
 let[a,b]=perMile(now,ref.dry,now.kgm-ref.kgm,k.m*now.mass);const A=Math.round(a),B=Math.round(b),F=(x,y)=>x===y?`${x}`:`${x} to ${y}`;let big,sub;if(A===0&&B===0)[big,sub]=['About even',''];else if(A>=0)[big,sub]=[F(A,B),'s/mile slower'];else if(B<=0)[big,sub]=[F(-B,-A),'s/mile faster'];else[big,sub]=['Unclear',`${-A} s/mile faster to ${B} slower`];
 $('cbig').textContent=big+' ';const sm=document.createElement('small');sm.textContent=sub;$('cbig').append(sm);
 const deg=v=>Math.abs(v)<.05?'level':`${Math.abs(v).toFixed(1)}°`,tr=v=>{const d=v*57.3;return Math.abs(d)<.02?'level':`${Math.abs(d).toFixed(2)}° bow ${d>0?'down':'up'}`},he=h=>deg(h)+(h<-.05?' to windward':'');
 const rows=[['Heel, same sails',he(now.heel),he(ref.heel)],['Trim',tr(now.trim),tr(ref.trim)],['Bow above water',now.bow.toFixed(2)+' m',ref.bow.toFixed(2)+' m'],['Wetted hull',now.wet.toFixed(1)+' m²',ref.wet.toFixed(1)+' m²'],['Crew, ballast and gear righting',Math.round(now.kgm)+' kg·m',Math.round(ref.kgm)+' kg·m']];
 $('cinfo').innerHTML=rows.map(q=>`<dt>${q[0]}<small>${q[2]} in cockpit</small></dt><dd>${q[1]}</dd>`).join('');$('ctip').textContent=(C.full?FTIP:TIP)[C.w][C.l];$('cndv').textContent=`${WIND[C.w][0]}, ${LEGS[C.l].toLowerCase()}`;$('cballv').textContent={none:'empty',wind:'windward',lee:'leeward'}[C.b];$('cpv').textContent=`${C.p.length} people, ${Math.round(C.p.reduce((a,q)=>a+q.kg,0))} kg`;$('ch').textContent=C.full?'Where should everyone sit?':'Where should the two of you sit?';$('cref').textContent=`Rough estimate, compared with ${C.full?'everyone':'both'} in the cockpit, empty tanks and the gear in its usual places`;
 $('c2').setAttribute('aria-pressed',!C.full);$('c6').setAttribute('aria-pressed',C.full);for(const[a,b]of[['cscene','fscene'],['cpeople','fpeople']]){$(a).hidden=C.full;$(b).hidden=!C.full}if(C.full){$('fnv').textContent=C.n;$('fat').disabled=C.k===0||C.k===3;$('fatv').textContent=C.at?`${Math.abs(C.at).toFixed(1)} m ${C.at>0?'aft':'forward'}`:'as suggested';FSC.forEach((q,i)=>$('fq'+i).setAttribute('aria-pressed',C.k===i))}
 for(const x of Object.keys(WIND))$('cw-'+x).setAttribute('aria-pressed',C.w===x);for(const x of Object.keys(LEGS))$('cl-'+x).setAttribute('aria-pressed',C.l===x);for(const x of['none','wind','lee'])$('cb-'+x).setAttribute('aria-pressed',C.b===x);$('cx5').setAttribute('aria-pressed',C.x5);
 if(!C.full)C.p.forEach((q,i)=>{$('cs'+i).value=10-q.s;$('cv'+i).textContent=q.s<1.6?'at the bow':q.s<3.6?'on the foredeck':q.s<5.3?'by the shrouds':q.s<7.07?'by the coachroof':q.s<8.2?'by the companionway':'aft in the cockpit';$('ck'+i).value=q.kg;for(const x of['lee','mid','rail'])$('cd'+i+x).setAttribute('aria-pressed',q.side===x)})}
function crewSails(){const c=COND[C.w][C.l];S={main:'M2',jib:c[1],fly:c[2]};setSails()}
function crewPanel(){FIG.push(person('#c8322d','Skipper'),person('#e3a81c','Co-skipper'),...['#2f6fb5','#2f9e4f','#e8692e','#8b52d6','#1f8a94','#d94f86'].map((c,i)=>person(c,'Crew '+(i+3))));const two=C.p;
 const b=(id,t)=>`<button id="${id}">${t}</button>`;$('cwind').innerHTML=Object.entries(WIND).map(([k,v])=>b('cw-'+k,`${v[0]}, ${v[1]} kn`)).join('');$('cleg').innerHTML=Object.entries(LEGS).map(([k,v])=>b('cl-'+k,v)).join('');
 stackPanel();const SC={'Both in cockpit':[8.6,'mid',7.9,'mid'],'One at the bow':[8.6,'mid',.9,'mid'],'One by the shrouds':[8.6,'mid',4.7,'lee'],'Both to leeward':[7.8,'lee',7.2,'lee'],'Both on the rail':[7.9,'rail',6.9,'rail'],'Suggested':0};
 $('cscene').innerHTML=Object.keys(SC).map((k,i)=>b('cq'+i,k)).join('');Object.values(SC).forEach((v,i)=>$('cq'+i).onclick=()=>{const q=v||best[C.w][C.l];C.p[0].s=q[0];C.p[0].side=q[1];C.p[1].s=q[2];C.p[1].side=q[3];if(!v)C.b=q[4]||'none';crewUpdate()});
 $('cpeople').innerHTML=['Skipper, red','Co-skipper, yellow'].map((n,i)=>`<label for="cs${i}">${n}: <span id="cv${i}"></span></label><input type="range" id="cs${i}" min="0.5" max="9.3" step="0.1" aria-label="${n}, stern to bow"><div class="rl"><span>Stern</span><span>Bow</span></div><div class="row" style="margin-top:6px">${b('cd'+i+'lee','Leeward')}${b('cd'+i+'mid','Middle')}${b('cd'+i+'rail','Rail')}<input type="number" id="ck${i}" min="40" max="150" aria-label="${n}, weight in kg"><span class="kg">kg</span></div>`).join('');
 $('cball').innerHTML=b('cb-none','Empty')+b('cb-wind','Windward')+b('cb-lee','Leeward');
 for(const k in WIND)$('cw-'+k).onclick=()=>{C.w=k;crewSails();if(C.full)fullSeats();crewUpdate()};for(const k in LEGS)$('cl-'+k).onclick=()=>{C.l=k;crewSails();if(C.full)fullSeats();crewUpdate()};for(const k of['none','wind','lee'])$('cb-'+k).onclick=()=>{C.b=k;crewUpdate()};
 C.p.forEach((q,i)=>{$('cs'+i).oninput=e=>{q.s=+(10-e.target.value).toFixed(1);crewUpdate()};$('ck'+i).onchange=e=>{q.kg=Math.max(40,Math.min(150,+e.target.value||85));crewUpdate()};for(const x of['lee','mid','rail'])$('cd'+i+x).onclick=()=>{q.side=x;crewUpdate()}});$('cx5').onclick=()=>{C.x5=!C.x5;crewUpdate()};
 $('fscene').innerHTML=FSC.map((q,i)=>b('fq'+i,q[0])).join('');const full=()=>{fullSeats();crewUpdate();labels()};FSC.forEach((q,i)=>$('fq'+i).onclick=()=>{C.k=i;C.at=0;$('fat').value=0;if(i===4)C.b='none';full()});
 $('fpeople').innerHTML='<label for="fn">People: <span id="fnv"></span></label><input type="range" id="fn" min="4" max="8" value="6"><label for="fkg">Average weight</label><span class="row"><input type="number" id="fkg" min="40" max="150" value="83"><span class="kg">kg</span></span><label for="fat">Slide the group: <span id="fatv"></span></label><input type="range" id="fat" min="-2" max="1" step="0.1" value="0"><div class="rl"><span>Forward</span><span>Aft</span></div>';
 $('fn').oninput=e=>{C.n=+e.target.value;full()};$('fkg').onchange=e=>{C.kg=e.target.value=Math.max(40,Math.min(150,+e.target.value||83));full()};$('fat').oninput=e=>{C.at=+e.target.value;full()};
 $('c2').onclick=()=>{C.full=false;C.p=two;C.b='none';crewUpdate();labels()};$('c6').onclick=()=>{C.full=true;C.k=4;C.at=0;$('fat').value=0;C.b='none';full()};G.crew.visible=false}
let fly=null;const VIEW={Port:[0,6.4,-39,0,6.4,0],Bow:[39,7,-.01,0,6.4,0],Stern:[-39,7.5,-.01,0,6.4,0],Top:[-.01,34,0,-.2,0,0],Quarter:[21,9.5,-33,-.1,6.7,0],Underwater:[2.4,-3,-10.5,-2.1,-.8,0],Propeller:[-5,-1.6,-3.1,-2.8,-.85,0],Masthead:[2.6,16.2,-2.6,.12,15.72,0],Deck:[-8.4,5.4,-7,-1.6,1.1,0]};
const HOME={sail:VIEW.Quarter,size:[11,7,-39,-.3,6.3,0],inside:[4.2,6.6,-9.4,-.9,.1,0],crew:[-10.5,5.6,14.5,-.1,1.9,0],wire:[3.4,6.4,9.8,-1.5,.3,0],safe:[-8.2,9.4,-8.6,-1.1,.35,0]};
function go(v,now){const far=v[5]===0&&Math.hypot(v[0]-v[3],v[2])>20,a=stage.clientWidth<600?Math.max(.9,cam.aspect):cam.aspect,k=Math.max(far?(a<.62?1.0:1):1,mode==='inside'||mode==='wire'&&!WA||mode==='safe'&&!NA||!far?Math.max(1,1.25/a):Math.max(1,.62/a)),t=new T.Vector3(v[3],v[4],v[5]),p=new T.Vector3(v[0],v[1],v[2]).sub(t).multiplyScalar(k).add(t);if((v===VIEW.Masthead||v===VIEW.Deck)&&mode==='sail')for(const q of[t,p])q.applyAxisAngle(new T.Vector3(1,0,0),lee*rad(heel));if(now||still){cam.position.copy(p);ctl.target.copy(t);ctl.update()}else fly={a:cam.position.clone(),b:p,c:ctl.target.clone(),d:t,t:0}}
let LAB=[];
function labels(){const b=$('labels');b.replaceChildren();LAB=[];const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='lead';const ln=document.createElementNS('http://www.w3.org/2000/svg','path');sv.append(ln);b.append(sv);const put=(p,t,s,off)=>{const d=document.createElement('div');d.textContent=t;if(s){const m=document.createElement('small');m.textContent=s;d.append(m)}b.append(d);LAB.push([p,d,off||[0,0]])};
 const slim=stage.clientWidth<560;if(mode==='sail'&&!slim&&showW&&WG&&WG.userData.lab)put(...WG.userData.lab);if(CG&&CG.visible&&!slim)put({cg:1},'Centre of gravity',mode==='crew'?'boat, crew and ballast':null,mode==='size'?[96,34]:[92,30]);if(mode==='size'&&WV)kgLabels(put,slim);else if(mode==='size')DIM.filter((d,i)=>!slim||i<5).forEach((d,i)=>put(...d,i?null:[-104,26]));
 if(mode==='inside')ITEMS.forEach(([n,q,s,y,z,,h],i)=>put(V(s,y+h/2,z),slim?n.replace('Water ballast','Ballast'):n,slim?null:q,[[-60,56],[-150,-60],[-60,-150],[40,-172],[120,-84],[60,70],[150,-40]][i].map(v=>slim?v*.62:v)));
 if(mode==='crew')(C.full?['Helm']:['Skipper','Co-skipper']).forEach((n,i)=>LAB.length<9&&put({crew:i},n,null,i?[34,-34]:[-34,-34]));if(mode==='wire'&&PW.on){if(PW.run)powLabels(put,slim)}else if(mode==='wire'){if(!WA)for(const[k,v]of Object.entries(AREA)){const q=COMP.filter(c=>c[1]===k&&c[3]<3),a=i=>q.reduce((s,c)=>s+c[i],0)/q.length;put(V(a(2),a(3)+.35,a(4)*1.15),v[0],null,[0,-24])}else COMP.map((c,i)=>[c,i]).sort((a,z)=>z[0][3]-a[0][3]).forEach(([c,i])=>{if(c[1]===WA)put(V(c[2],c[3]+c[6]/2,c[4]),c[0],null,[0,-20]);if(c[1]===WA&&i===WS)b.lastChild.className='on'})}if(mode==='plumb')PP.forEach((c,i)=>{if(c[1]===PSU){put(V(c[2],c[3],c[4]),c[0],null,c[6].map(v=>slim?v*.7:v));if(i===PI)b.lastChild.className='on'}});if(mode==='safe'){if(!NA)for(const[k,v]of Object.entries(NEED)){const q=SF.filter(c=>c[1]===k),t=q[{mob:0,clip:0,fire:1,flood:2,leave:1,call:1,gear:0}[k]].lp;put(t.clone(),v[0],null,[0,-34])}else SF.map((c,i)=>[c,i]).sort((a,z)=>z[0].lp.y-a[0].lp.y).forEach(([c,i])=>{if(c[1]===NA){put(c.lp,c[0],slim||NA==='gear'||NA==='flood'?null:c[2],[0,-28]);if(i===NS)b.lastChild.className='on'}})}}
// ---------- on a phone the panel is a drawer with three stops: closed, half and tall ----------
const panel=document.querySelector('aside'),app=$('app'),small=matchMedia('(max-width:820px)');let snap=1,drag=null;
const stops=()=>[$('head').offsetHeight,Math.round(app.clientHeight*.46),Math.round(app.clientHeight*.86)];
function drawer(n){snap=n;const on=small.matches;if(on)app.style.setProperty('--dh',stops()[n]+'px');panel.classList.toggle('closed',on&&n===0);$('grab').setAttribute('aria-expanded',n>0);$('grab').setAttribute('aria-label',n?'Close the panel':'Open the panel');if(on&&n===0)panel.scrollTop=0}
// beside the picture (tablets and up) the panel can be tucked away with the button at the top; the choice is remembered
function sideSet(open,save){app.classList.toggle('mini',!open);const b=$('side');b.setAttribute('aria-expanded',open);b.title=open?'Hide the panel':'Show the panel';b.setAttribute('aria-label',b.title);if(save)try{localStorage.setItem('tenet-side',open?'1':'0')}catch(e){}}
function sideInit(){let o=true;try{o=localStorage.getItem('tenet-side')!=='0'}catch(e){}sideSet(o);$('side').onclick=()=>sideSet(app.classList.contains('mini'),true)}
function drawerInit(){sideInit();const H=$('head');let block=false;
 H.addEventListener('pointerdown',e=>{if(!small.matches||e.button)return;drag={y:e.clientY,x:e.clientX,h:panel.offsetHeight,on:false,v:0,ly:e.clientY,lt:e.timeStamp,id:e.pointerId};block=false});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dy=drag.y-e.clientY;if(!drag.on){if(Math.abs(dy)<6||Math.abs(e.clientX-drag.x)>Math.abs(dy))return;drag.on=true;app.classList.add('drag');panel.classList.remove('closed');H.setPointerCapture(e.pointerId)}
  const s=stops(),dt=e.timeStamp-drag.lt;if(dt>0){drag.v=.6*drag.v+.4*(drag.ly-e.clientY)/dt;drag.ly=e.clientY;drag.lt=e.timeStamp}app.style.setProperty('--dh',Math.max(s[0],Math.min(s[2],drag.h+dy))+'px')});
 const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.on)return;block=true;setTimeout(()=>block=false,60);app.classList.remove('drag');const s=stops(),h=panel.offsetHeight,p=h+(e.type==='pointercancel'?0:d.v*180);let n=0;s.forEach((q,i)=>{if(Math.abs(q-p)<Math.abs(s[n]-p))n=i});drawer(n);labels()};
 addEventListener('pointerup',end);addEventListener('pointercancel',end);H.addEventListener('click',e=>{if(block){e.stopPropagation();e.preventDefault()}},true);
 $('grab').onclick=()=>drawer(snap?0:1);$('grab').onkeydown=e=>{const n=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;if(n){e.preventDefault();drawer(Math.max(0,Math.min(2,snap+n)))}};
 const fit=()=>{if(!drag)drawer(snap)};addEventListener('resize',fit);small.addEventListener('change',fit);if(document.fonts)document.fonts.ready.then(fit);fit()}
// folded sections stay as they were left
function accInit(){let o={};try{o=JSON.parse(localStorage.getItem('tenet-open'))||{}}catch(e){}
 for(const d of document.querySelectorAll('details[id]')){if(d.id in o)d.open=o[d.id];d.addEventListener('toggle',()=>{o[d.id]=d.open;try{localStorage.setItem('tenet-open',JSON.stringify(o))}catch(e){}})}}
// the tab row scrolls sideways when it doesn't fit: a fade shows there is more, and the chosen tab is kept in view
function tabFit(move){const t=$('tabs'),b=move&&t.querySelector('[aria-selected=true]'),e=t.scrollWidth-t.clientWidth;if(b&&e>1){const x=b.offsetLeft-t.offsetLeft-(t.clientWidth-b.offsetWidth)/2;t.scrollTo({left:x,behavior:still?'auto':'smooth'})}t.classList.toggle('l',t.scrollLeft>4);t.classList.toggle('r',e-t.scrollLeft>4)}
function setMode(m,now){if(m==='crew'&&mode!=='crew')saved={...S};const back=mode==='crew'&&m!=='crew';mode=m;if(m==='crew'){crewSails();crewUpdate()}else if(back&&saved){S=saved;setSails()}G.crew.visible=m==='crew';for(const b of document.querySelectorAll('#tabs button'))b.setAttribute('aria-selected',b.dataset.t===(m==='size'?'inside':m));tabFit(true);for(const k of['sail','size','inside','wire','plumb','safe','crew'])$('p-'+k).hidden=k!==m;
 const sf=m==='safe',pl=m==='plumb',wi=m==='wire'||sf||pl,wt=m==='size'&&WV,x=m==='inside'||wi||wt;for(const g of[G.hull,G.deck])g.traverse(o=>{if(o.material){o.material.transparent=x;o.material.opacity=sf||pl?(g===G.deck?.17:.07):wi?.035:x?.05:1;o.material.depthWrite=!x;o.material.needsUpdate=true;o.castShadow=!x&&o.material!==mDeck}});
 G.inside.visible=x;G.dims.visible=m==='size'&&!wt;kgLook();G.sails.visible=!x;G.rig.visible=!x||wi&&!sf&&!pl;if(wt)G.rig.visible=G.sails.visible=true;for(const o of G.sails.children)o.visible=!wt||/^(Boom|Vang)/.test(o.name);G.wire.visible=wi&&!sf&&!pl;G.plumb.visible=pl;G.safe.visible=sf;G.rig.traverse(o=>{if(o.material){o.material.transparent=wi;o.material.opacity=wi?.22:1;o.material.depthWrite=!wi;o.material.needsUpdate=true}});G.inside.traverse(o=>{if(/tank|ballast|Inspection|battery|^Engine$/i.test(o.name)&&o.material){const f=wi?(/battery/.test(o.name)?0:sf&&/ballast/.test(o.name)?.3:.13):1;o.visible=f>0;o.material.transparent=f<1;o.material.opacity=f;o.material.depthWrite=f===1;o.material.needsUpdate=true}});G.inside.traverse(o=>{if(/^Battery box/.test(o.name))o.visible=true});if(sf)pickS(NA,NS,false);else if(pl)pickP(PSU,PI,false);else if(wi)pick(WA,WS,false);G.gear.visible=!x||sf;for(const o of G.gear.children)if(o.name==='Rescue sling'||o.name==='Throwline')o.visible=!sf;water.visible=m==='sail'||m==='crew';dialsShow();windView();go(pl?PSUB[PSU][1]:wt?[6.2,6.2,-17,-.2,1.5,0]:HOME[m],now)}
function init(){drawerInit();build();crewPanel();wiring();powPanel();lampsInit();seaText();accInit();safety();plumbing();windPanel();kgInit();brandInit();raftSet(RAFT);$('wait').remove();
 const opt=(o,none)=>`<option value="">${none}</option>`+Object.entries(o).map(([k,q])=>`<option value="${k}">${q.n}, ${q.a.toFixed(1)} m²</option>`).join('');$('s-main').innerHTML=opt(MAIN,'Down');$('s-jib').innerHTML=opt(JIB,'None');$('s-fly').innerHTML=opt(FLY,'None');
 $('views').innerHTML=Object.keys(VIEW).map(k=>`<button id="v-${k}" data-v="${k}">${k}</button>`).join('');
 $('dims').innerHTML=[['Length overall','10.313 m'],['Maximum beam','3.232 m'],['Draft','1.991 m'],['Displacement','3,978 kg'],['Height above water','about 15.2 m'],['Mainsail P × E','12.380 × 4.370 m'],['Foretriangle I × J','12.785 × 3.920 m'],['Spinnaker hoist ISP','14.090 m'],['Bowsprit tack to mast','5.450 m'],['Freeboard forward','1.202 m'],['Freeboard aft','0.910 m'],['Righting moment','112.2 kg·m'],['Limit of positive stability','115.8°'],['Stability index','116.0']].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
 $('items').innerHTML=ITEMS.filter(i=>!/starboard/.test(i[0])).map(i=>`<dt>${i[0].replace(', port','')}${/ballast/.test(i[0])?', 2 × 300 L':', '+i[1].split(',').slice(0,2).join(',')}</dt><dd>${i[2].toFixed(2)} m</dd>`).join('');

 for(const k of['main','jib','fly'])$('s-'+k).onchange=e=>{S[k]=e.target.value;if(k==='fly'&&S.fly==='JTA'&&!S.jib)S.jib='J2B';if(k==='jib'&&S.jib==='STO')S.main='M2R2';setSails();setWind(tws,true);hold()};
 $('heel').oninput=e=>{heel=+e.target.value;windView()};$('tack').onclick=$('ctack').onclick=()=>{lee=-lee;setSails();if(mode==='crew')crewUpdate();else windView()};const menu=o=>{$('views').hidden=!o;$('vb').setAttribute('aria-expanded',o)};$('vb').onclick=()=>menu($('views').hidden);$('views').onclick=e=>{const v=VIEW[e.target.dataset.v];if(v){go(v);menu(false);$('vb').focus({preventScroll:true})}};addEventListener('pointerdown',e=>{if(!e.target.closest('#tools'))menu(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('views').hidden){menu(false);$('vb').focus()}});
 $('tabs').onscroll=()=>tabFit();new ResizeObserver(()=>tabFit(true)).observe($('tabs'));$('tabs').addEventListener('wheel',e=>{const t=$('tabs');if(e.deltaY&&!e.shiftKey&&t.scrollWidth>t.clientWidth){t.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 $('tabs').onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;const a=[...$('tabs').children],b=a[(a.indexOf(document.activeElement)+d+a.length)%a.length];e.preventDefault();b.focus({preventScroll:true});b.click()};
 $('tabs').onclick=e=>{if(e.target.dataset.t){setMode(e.target.dataset.t==='inside'?insub:e.target.dataset.t);panel.scrollTop=0;if(!snap)drawer(1)}};
ctl.addEventListener('start',()=>fly=null);
 theme();const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;ren.setSize(w,h);cam.aspect=w/h;frame()};const ro=new ResizeObserver(()=>{if(!stage.clientHeight)return;size();ren.render(scene,cam);if(!drag)labels()});ro.observe(stage);size();setSails();waves(0);setMode('sail',true);setWind(tws,true);boat.rotation.x=lee*rad(heel);
 let hx=boat.rotation.x,pz=0,py=0;const ck=new T.Clock(),q=new T.Vector3();(function loop(){requestAnimationFrame(loop);const dt=Math.min(.05,ck.getDelta()),t=ck.elapsedTime;if(fly){fly.t=Math.min(1,fly.t+dt*1.4);const k=fly.t<.5?2*fly.t**2:1-(-2*fly.t+2)**2/2;cam.position.lerpVectors(fly.a,fly.b,k);ctl.target.lerpVectors(fly.c,fly.d,k);if(fly.t===1)fly=null}
  const cr=mode==='crew',want=mode==='sail'?lee*rad(heel):cr?lee*rad(pose.heel):0,ease=still?1:Math.min(1,dt*3.5),wz=cr?-pose.trim*(C.x5?5:1):0,wy=cr?-pose.sink:0;pz+=(wz-pz)*ease;py+=(wy-py)*ease;hx+=(want-hx)*ease;boat.rotation.x=hx;const sea=simStep(dt);if(sea){boat.position.y=sea[0];boat.rotation.z=sea[1];boat.rotation.x+=sea[2]}else if(water.visible&&!still){waves(t);const u=cr?.15:1;boat.position.y=py+.02*u*Math.sin(t*1.1);boat.rotation.z=pz+.006*u*Math.sin(t*.9)}else{boat.position.y=py;boat.rotation.z=pz}
  ctl.update();ren.render(scene,cam);powTick(dt);plumbTick(dt);lamps();const w=stage.clientWidth,h=stage.clientHeight;const used=[],wt=mode==='size'&&WV,near=mode==='wire'&&WA||mode==='safe'||mode==='plumb'||wt;let path='';for(const[p,d,o]of LAB){if(p.w)q.copy(p.w);else{p.crew!=null?q.copy(FIG[p.crew].position).setY(FIG[p.crew].position.y+.95):p.cg?q.copy(CG.position):q.copy(p);boat.localToWorld(q)}q.project(cam);d.style.visibility=q.z<1?'visible':'hidden';const dw=d.offsetWidth,dh=d.offsetHeight,px=Math.max(dw/2+4,Math.min(w-dw/2-4,(q.x+1)/2*w+o[0]));let py2=(1-q.y)/2*h+o[1];if(mode==='sail')py2=Math.min(h-86,py2);if(mode==='wire'||mode==='safe'||mode==='plumb'||wt){py2=Math.max(20,Math.min(h-20,py2));for(let n=0,hit=1;hit&&n<24;n++){hit=0;for(const u of used)if(Math.abs(u[0]-px)<(u[2]+dw)/2+3&&Math.abs(u[1]-py2)<(u[3]+dh)/2+2){py2=u[1]-(u[3]+dh)/2-3;hit=1}}used.push([px,py2,dw,dh]);if(near&&q.z<1)path+=`M${px.toFixed(1)} ${(py2+dh/2).toFixed(1)}L${((q.x+1)/2*w).toFixed(1)} ${((1-q.y)/2*h).toFixed(1)}`}d.style.transform=`translate(-50%,-50%) translate(${px.toFixed(1)}px,${py2.toFixed(1)}px)`}const lp=document.querySelector('#lead path');if(lp)lp.setAttribute('d',path);})()}
window.TENET={wind:(s,w)=>{S=s;setSails();setWind(w,true)},pick,pickS,G,boat,scene,setMode,go:v=>go(v,true)};
(document.fonts?Promise.race([Promise.all([document.fonts.load('700 40px Rubik'),document.fonts.load('500 40px Rubik')]),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).catch(()=>{}).then(init);
}

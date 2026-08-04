import {useEffect,useMemo,useRef,useState} from 'react';
type Result={id:string;videoId:string;time:string;score:number;source:string;sprite:number};
const RAW=[
['01','L01_V023','02:07.3',96,'Text + OCR',0],['02','L01_V044','00:38.7',92,'OCR',1],
['03','L03_V008','11:24.1',89,'Text',2],['04','L02_V091','05:42.6',86,'Object',3],
['05','L01_V088','05:41.0',83,'Text + OCR',4],['06','L05_V017','08:19.4',79,'Object',5],
['07','L04_V112','01:12.9',76,'Text',6],['08','L02_V034','14:09.2',73,'Text',7],
['09','L08_V006','03:46.8',69,'ASR',8],['10','L07_V055','12:50.3',66,'Text',9],
['11','L04_V029','09:22.5',63,'Object',10],['12','L09_V103','06:11.0',59,'Text',11],
['13','L06_V072','04:31.6',55,'Text',12],['14','L10_V014','07:05.4',51,'Object',13],
['15','L11_V061','10:47.8',47,'Text',14],['16','L03_V099','13:02.2',44,'Text',15]];
const RESULTS:Result[]=RAW.map(x=>({id:String(x[0]),videoId:String(x[1]),time:String(x[2]),score:Number(x[3]),source:String(x[4]),sprite:Number(x[5])}));
const ALL_RESULTS:Result[]=Array.from({length:64},(_,index)=>{const base=RESULTS[index%RESULTS.length],batch=Math.floor(index/RESULTS.length);return {...base,id:`${base.id}-${batch}`,videoId:batch?`${base.videoId.slice(0,-3)}${String(Number(base.videoId.slice(-3))+batch*11).padStart(3,'0')}`:base.videoId,score:Math.max(24,base.score-batch*6)}});
const STAGE_RESULT_SETS:Record<'previous'|'current'|'next',Result[]>={
 previous:ALL_RESULTS.slice(8).concat(ALL_RESULTS.slice(0,8)),
 current:ALL_RESULTS,
 next:ALL_RESULTS.slice(16).concat(ALL_RESULTS.slice(0,16))};
function SparkIcon(){return <svg viewBox='0 0 24 24'><path d='M12 3 13.7 8.3 19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z'/></svg>}
function CheckIcon(){return <svg viewBox='0 0 24 24'><path d='m6 12.5 3.5 3.5L18 7.5'/></svg>}
function Frame({index}:{index:number}){const col=index%4,row=Math.floor(index/4)%4;return <div className='result-image' style={{backgroundPosition:`${col*33.333}% ${row*33.333}%`}}/>}

function shiftTime(value:string,delta:number){const [m,s]=value.split(':');const total=Math.max(0,Number(m)*60+Number(s)+delta);return `${String(Math.floor(total/60)).padStart(2,'0')}:${(total%60).toFixed(1).padStart(4,'0')}`}
function ShotViewer({result,chosen,onClose,onToggle,onChangeShot}:{result:Result;chosen:boolean;onClose:()=>void;onToggle:()=>void;onChangeShot:(delta:number)=>void}){
 const [focused,setFocused]=useState(9),[sent,setSent]=useState<number[]>(chosen?[9]:[]),[view,setView]=useState<'frames'|'video'>('frames'),[playing,setPlaying]=useState(false);
 const frames=useMemo(()=>Array.from({length:24},(_,i)=>({sprite:(result.sprite+i-9+16)%16,time:shiftTime(result.time,(i-9)*.6),number:340+i})),[result]);
 const submitFrame=(index:number)=>{setSent(current=>current.includes(index)?current:[...current,index]);onToggle();window.setTimeout(()=>setSent(current=>current.filter(item=>item!==index)),1500)};
 useEffect(()=>{setFocused(9);setSent(chosen?[9]:[]);setPlaying(false)},[result.id]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{const cols=window.innerWidth>=1800?6:window.innerWidth>=1180?5:window.innerWidth>=840?4:2;if(e.key==='Escape'||e.key==='Backspace')onClose();else if(e.key==='ArrowLeft'){e.preventDefault();setFocused(x=>Math.max(0,x-1))}else if(e.key==='ArrowRight'){e.preventDefault();setFocused(x=>Math.min(frames.length-1,x+1))}else if(e.key==='ArrowUp'){e.preventDefault();setFocused(x=>Math.max(0,x-cols))}else if(e.key==='ArrowDown'){e.preventDefault();setFocused(x=>Math.min(frames.length-1,x+cols))}else if(e.key==='Enter'){e.preventDefault();submitFrame(focused)}else if(e.key==='[')onChangeShot(-1);else if(e.key===']')onChangeShot(1);else if(e.key.toLowerCase()==='v')setView(x=>x==='frames'?'video':'frames');else if(e.key.toLowerCase()==='p'||e.key===' '){e.preventDefault();if(view==='frames'){setView('video');setPlaying(true)}else setPlaying(x=>!x)}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[focused,frames.length,onClose,onChangeShot,view]);
 useEffect(()=>{document.getElementById(`shot-frame-${focused}`)?.scrollIntoView({block:'nearest',inline:'nearest'})},[focused]);
 useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>setFocused(x=>x===frames.length-1?0:x+1),650);return()=>window.clearInterval(timer)},[playing,frames.length]);
 return <section className='shot-page'>
  <header className='shot-page-head'><button className='back-results' onClick={onClose}>← Quay lại <kbd>Esc</kbd></button><div className='shot-heading'><small>INSPECT SHOT</small><div><h2>Các frame trong cùng shot</h2><p>{frames.length} frame · sắp xếp theo thứ tự thời gian</p></div></div><div className='shot-head-actions'><button onClick={()=>onChangeShot(-1)}>← Shot trước <kbd>[</kbd></button><button className='view-shot' onClick={()=>setView(x=>x==='frames'?'video':'frames')}>{view==='frames'?'▶ Xem video shot':'▦ Xem tất cả frame'} <kbd>V</kbd></button><button onClick={()=>onChangeShot(1)}>Shot sau <kbd>]</kbd> →</button></div></header>
  <div className='shot-shortcut-hint'><span><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> di chuyển</span><span><kbd>Enter</kbd> submit nhanh</span><span><kbd>P</kbd> play shot</span><span><kbd>[</kbd><kbd>]</kbd> đổi shot</span></div>
  {view==='video'?<div className='shot-video-view'><div className='shot-main'><Frame index={frames[focused].sprite}/><button className='video-play' onClick={()=>setPlaying(x=>!x)}>{playing?'Ⅱ':'▶'}</button><div className='video-progress'><i style={{width:`${(focused+1)/frames.length*100}%`}}/></div></div><div className='video-filmstrip'>{frames.map((frame,index)=><button id={`shot-frame-${index}`} key={frame.number} className={focused===index?'active':''} onClick={()=>setFocused(index)} aria-label={'Chọn frame '+(index+1)}><Frame index={frame.sprite}/></button>)}</div></div>:<div className='result-grid shot-result-grid'>{frames.map((frame,index)=>{
   const submitted=sent.includes(index);
   return <article id={`shot-frame-${index}`} key={frame.number} className={`result-card shot-frame ${focused===index?'focused':''} ${submitted?'submitted':''}`} tabIndex={0} aria-label={'Frame '+(index+1)+' trong shot'} onClick={()=>setFocused(index)} onKeyDown={e=>{if(e.key==='Enter')submitFrame(index)}}>
    <Frame index={frame.sprite}/>
    <button className='select-button quick-submit' onClick={e=>{e.stopPropagation();submitFrame(index)}}>{submitted?<CheckIcon/>:<span>⚡</span>}<b>{submitted?'Đã gửi':'Submit'}</b></button>
   </article>
  })}</div>}
 </section>
}

type ActorKey='people'|'pose'|'car'|'bicycle'|'tree'|'cloud'|'building'|'road'|'sign';
type PoseConfig={x:number;y:number;scale:number;rotation:number;leftArm:number;rightArm:number;leftElbow:number;rightElbow:number;leftLeg:number;rightLeg:number;leftKnee:number;rightKnee:number;color:string};
type HistoryType='current'|'previous'|'next'|'filter'|'add'|'image';
type SearchEntry={id:string;type:HistoryType;text:string};
type UploadedImage={id:string;name:string;url:string};
type StageKey='previous'|'current'|'next';
type StageFilters={ocr:string;asr:string;obj:string;open:boolean};
type StageField={text:string;filters:StageFilters};
const STAGE_ORDER:StageKey[]=['previous','current','next'];
const STAGE_META:Record<StageKey,{label:string;symbol:string;hint:string;placeholder:string}>={
 previous:{label:'Previous Query',symbol:'←',hint:'cảnh ngay trước đó',placeholder:'Mô tả cảnh trước...'},
 current:{label:'Current Query',symbol:'●',hint:'cảnh cần tìm',placeholder:'Mô tả khoảnh khắc cần tìm...'},
 next:{label:'Next Query',symbol:'→',hint:'cảnh ngay sau đó',placeholder:'Mô tả cảnh sau...'}};
const emptyStageFilters=():StageFilters=>({ocr:'',asr:'',obj:'',open:false});
const ACTORS:{key:ActorKey;label:string;symbol:string}[]=[{key:'people',label:'Người',symbol:'●'},{key:'pose',label:'Pose người',symbol:'⚉'},{key:'car',label:'Ô tô',symbol:'▰'},{key:'bicycle',label:'Xe đạp',symbol:'○○'},{key:'tree',label:'Cây',symbol:'♣'},{key:'cloud',label:'Mây',symbol:'☁'},{key:'building',label:'Tòa nhà',symbol:'▦'},{key:'road',label:'Đường',symbol:'⌁'},{key:'sign',label:'Biển / chữ',symbol:'Aa'}];
const BASIC_COLORS=[{name:'Đỏ',value:'#e53935'},{name:'Cam',value:'#f28c28'},{name:'Vàng',value:'#f2c94c'},{name:'Xanh lá',value:'#27ae60'},{name:'Xanh dương',value:'#2468e8'},{name:'Tím',value:'#8e5bd9'},{name:'Đen',value:'#202b3c'}];
const DEFAULT_POSE:PoseConfig={x:450,y:285,scale:1,rotation:0,leftArm:-18,rightArm:18,leftElbow:-8,rightElbow:8,leftLeg:-8,rightLeg:8,leftKnee:4,rightKnee:-4,color:'#e53935'};
const POSE_PRESETS:{label:string;pose:Partial<PoseConfig>}[]=[
 {label:'Đứng',pose:{rotation:0,leftArm:-10,rightArm:10,leftElbow:0,rightElbow:0,leftLeg:-7,rightLeg:7,leftKnee:0,rightKnee:0}},
 {label:'Đi bộ',pose:{rotation:-3,leftArm:36,rightArm:-34,leftElbow:12,rightElbow:-10,leftLeg:-24,rightLeg:28,leftKnee:22,rightKnee:-8}},
 {label:'Chạy',pose:{rotation:-12,leftArm:62,rightArm:-48,leftElbow:-55,rightElbow:58,leftLeg:-42,rightLeg:52,leftKnee:66,rightKnee:-58}},
 {label:'Ngồi',pose:{rotation:0,leftArm:-18,rightArm:18,leftElbow:15,rightElbow:-15,leftLeg:-72,rightLeg:72,leftKnee:88,rightKnee:-88}},
 {label:'Giơ tay',pose:{rotation:0,leftArm:-160,rightArm:160,leftElbow:8,rightElbow:-8,leftLeg:-8,rightLeg:8,leftKnee:0,rightKnee:0}}
];
function drawPose(ctx:CanvasRenderingContext2D,pose:PoseConfig){const point=(x:number,y:number,length:number,angle:number)=>{const rad=angle*Math.PI/180;return{x:x+Math.sin(rad)*length,y:y+Math.cos(rad)*length}};ctx.save();ctx.translate(pose.x,pose.y);ctx.rotate(pose.rotation*Math.PI/180);ctx.scale(pose.scale,pose.scale);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=8;ctx.strokeStyle=pose.color;ctx.fillStyle='#fff';const joint=(x:number,y:number,r=7)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke()};const segment=(a:{x:number;y:number},b:{x:number;y:number})=>{ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()};const neck={x:0,y:-65},hip={x:0,y:0},leftShoulder={x:-23,y:-58},rightShoulder={x:23,y:-58},leftHip={x:-14,y:0},rightHip={x:14,y:0};ctx.beginPath();ctx.arc(0,-92,17,0,Math.PI*2);ctx.fill();ctx.stroke();segment(neck,hip);segment(leftShoulder,rightShoulder);segment(leftHip,rightHip);const leftElbow=point(leftShoulder.x,leftShoulder.y,48,pose.leftArm),leftWrist=point(leftElbow.x,leftElbow.y,43,pose.leftArm+pose.leftElbow),rightElbow=point(rightShoulder.x,rightShoulder.y,48,pose.rightArm),rightWrist=point(rightElbow.x,rightElbow.y,43,pose.rightArm+pose.rightElbow),leftKnee=point(leftHip.x,leftHip.y,58,pose.leftLeg),leftAnkle=point(leftKnee.x,leftKnee.y,57,pose.leftLeg+pose.leftKnee),rightKnee=point(rightHip.x,rightHip.y,58,pose.rightLeg),rightAnkle=point(rightKnee.x,rightKnee.y,57,pose.rightLeg+pose.rightKnee);[[leftShoulder,leftElbow],[leftElbow,leftWrist],[rightShoulder,rightElbow],[rightElbow,rightWrist],[leftHip,leftKnee],[leftKnee,leftAnkle],[rightHip,rightKnee],[rightKnee,rightAnkle]].forEach(([a,b])=>segment(a,b));[neck,leftShoulder,rightShoulder,leftElbow,rightElbow,leftWrist,rightWrist,leftHip,rightHip,leftKnee,rightKnee,leftAnkle,rightAnkle].forEach(item=>joint(item.x,item.y));ctx.restore()}
const POSE_ANCHORS={leftShoulder:{x:-23,y:-58},rightShoulder:{x:23,y:-58},leftHip:{x:-14,y:0},rightHip:{x:14,y:0}};
const dirVec=(angle:number)=>({x:Math.sin(angle*Math.PI/180),y:Math.cos(angle*Math.PI/180)});
const addVec=(p:{x:number;y:number},d:{x:number;y:number},len:number)=>({x:p.x+d.x*len,y:p.y+d.y*len});
const angleBetween=(from:{x:number;y:number},to:{x:number;y:number})=>Math.atan2(to.x-from.x,to.y-from.y)*180/Math.PI;
const clampAngle=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
const ROTATE_HANDLE_LOCAL={x:0,y:-135};
const ROTATE_HANDLE_BASE_ANGLE=angleBetween({x:0,y:0},ROTATE_HANDLE_LOCAL);
const SCALE_HANDLE_LOCAL={x:75,y:-90};
const SCALE_HANDLE_BASE_DIST=Math.hypot(SCALE_HANDLE_LOCAL.x,SCALE_HANDLE_LOCAL.y);
function stampActor(ctx:CanvasRenderingContext2D,key:ActorKey,x:number,y:number){ctx.save();ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#26364c';ctx.fillStyle='#5d8fe7';
 if(key==='people'){ctx.beginPath();ctx.arc(x,y-30,14,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(x,y-14);ctx.lineTo(x,y+25);ctx.moveTo(x-25,y+3);ctx.lineTo(x+25,y+3);ctx.moveTo(x,y+25);ctx.lineTo(x-20,y+55);ctx.moveTo(x,y+25);ctx.lineTo(x+20,y+55);ctx.stroke()}
 if(key==='car'){ctx.fillRect(x-48,y-20,96,38);ctx.beginPath();ctx.moveTo(x-30,y-20);ctx.lineTo(x-16,y-43);ctx.lineTo(x+25,y-43);ctx.lineTo(x+40,y-20);ctx.stroke();ctx.fillStyle='#26364c';ctx.beginPath();ctx.arc(x-30,y+22,12,0,Math.PI*2);ctx.arc(x+30,y+22,12,0,Math.PI*2);ctx.fill()}
 if(key==='bicycle'){ctx.beginPath();ctx.arc(x-32,y+15,23,0,Math.PI*2);ctx.arc(x+32,y+15,23,0,Math.PI*2);ctx.moveTo(x-32,y+15);ctx.lineTo(x,y-15);ctx.lineTo(x+16,y+15);ctx.lineTo(x-32,y+15);ctx.moveTo(x,y-15);ctx.lineTo(x+32,y+15);ctx.stroke()}
 if(key==='tree'){ctx.fillStyle='#8b633f';ctx.fillRect(x-9,y,18,50);ctx.fillStyle='#36a967';for(const p of [[0,-28],[-24,-8],[24,-8]]){ctx.beginPath();ctx.arc(x+p[0],y+p[1],30,0,Math.PI*2);ctx.fill()}}
 if(key==='cloud'){ctx.fillStyle='#90b7ed';for(const p of [[-30,5],[0,-10],[30,5],[0,12]]){ctx.beginPath();ctx.arc(x+p[0],y+p[1],28,0,Math.PI*2);ctx.fill()}}
 if(key==='building'){ctx.fillStyle='#6f86a6';ctx.fillRect(x-42,y-55,84,110);ctx.fillStyle='#dceaff';for(let r=0;r<3;r++)for(let c=0;c<3;c++)ctx.fillRect(x-27+c*22,y-38+r*28,10,14)}
 if(key==='road'){ctx.fillStyle='#59677b';ctx.beginPath();ctx.moveTo(x-25,y-60);ctx.lineTo(x+25,y-60);ctx.lineTo(x+70,y+60);ctx.lineTo(x-70,y+60);ctx.closePath();ctx.fill();ctx.strokeStyle='#fff';ctx.setLineDash([15,14]);ctx.beginPath();ctx.moveTo(x,y-52);ctx.lineTo(x,y+55);ctx.stroke()}
 if(key==='sign'){ctx.fillStyle='#fff';ctx.strokeRect(x-52,y-40,104,65);ctx.fillRect(x-52,y-40,104,65);ctx.fillStyle='#2468e8';ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.fillText('TEXT',x,y);ctx.strokeStyle='#26364c';ctx.beginPath();ctx.moveTo(x,y+25);ctx.lineTo(x,y+62);ctx.stroke()}ctx.restore()}

function SketchModal({onClose,onAttach}:{onClose:()=>void;onAttach:(image:string,actors:ActorKey[])=>void}){
 const canvasRef=useRef<HTMLCanvasElement>(null),poseCanvasRef=useRef<HTMLCanvasElement>(null),drawing=useRef(false),last=useRef({x:0,y:0});
 const [color,setColor]=useState('#2468e8'),[width,setWidth]=useState(12),[history,setHistory]=useState<{image:string;actors:ActorKey[];pose:PoseConfig|null}[]>([]);
 const [tool,setTool]=useState<'draw'|'eraser'|ActorKey>('draw'),[actors,setActors]=useState<ActorKey[]>([]);
 const [pose,setPose]=useState<PoseConfig|null>(null);
 useEffect(()=>{const canvas=canvasRef.current!,ctx=canvas.getContext('2d')!;ctx.fillStyle='#f7f9fc';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='#dbe4ef';ctx.lineWidth=1;for(let x=0;x<canvas.width;x+=90){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,canvas.height);ctx.stroke()}for(let y=0;y<canvas.height;y+=90){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(canvas.width,y);ctx.stroke()}},[]);
 useEffect(()=>{const canvas=poseCanvasRef.current;if(!canvas)return;const ctx=canvas.getContext('2d')!;ctx.clearRect(0,0,canvas.width,canvas.height);if(pose)drawPose(ctx,pose)},[pose]);
 const point=(e:React.PointerEvent<HTMLCanvasElement>)=>{const canvas=canvasRef.current!,box=canvas.getBoundingClientRect();return{x:(e.clientX-box.left)*canvas.width/box.width,y:(e.clientY-box.top)*canvas.height/box.height}};
 const saveHistory=()=>{const canvas=canvasRef.current!;setHistory(h=>[...h.slice(-9),{image:canvas.toDataURL(),actors,pose}])};
 const down=(e:React.PointerEvent<HTMLCanvasElement>)=>{const canvas=canvasRef.current!,p=point(e);saveHistory();if(tool==='pose'){setPose(current=>({...DEFAULT_POSE,...(current||{}),x:p.x,y:p.y,color:current?.color||color}));setActors(a=>a.includes('pose')?a:[...a,'pose']);return}if(tool!=='draw'&&tool!=='eraser'){stampActor(canvas.getContext('2d')!,tool,p.x,p.y);setActors(a=>a.includes(tool)?a:[...a,tool]);return}drawing.current=true;last.current=p;canvas.setPointerCapture(e.pointerId)};
 const move=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(!drawing.current)return;const p=point(e),ctx=canvasRef.current!.getContext('2d')!;ctx.strokeStyle=tool==='eraser'?'#f7f9fc':color;ctx.lineWidth=tool==='eraser'?width*2:width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(last.current.x,last.current.y);ctx.lineTo(p.x,p.y);ctx.stroke();last.current=p};
 const undo=()=>{const state=history.at(-1);if(!state)return;const img=new Image();img.onload=()=>canvasRef.current!.getContext('2d')!.drawImage(img,0,0);img.src=state.image;setActors(state.actors);setPose(state.pose);setHistory(h=>h.slice(0,-1))};
 const clear=()=>{const canvas=canvasRef.current!,ctx=canvas.getContext('2d')!;saveHistory();ctx.fillStyle='#f7f9fc';ctx.fillRect(0,0,canvas.width,canvas.height);setActors([]);setPose(null)};
 const updatePose=(values:Partial<PoseConfig>)=>setPose(current=>({...DEFAULT_POSE,...(current||{}),...values}));
 useEffect(()=>{
  if(!pose)return;
  const key=(e:KeyboardEvent)=>{
   const t=e.target as HTMLElement;
   if(t.tagName==='INPUT'||t.tagName==='TEXTAREA')return;
   if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();setPose(null);setActors(items=>items.filter(item=>item!=='pose'))}
  };
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[pose]);
 const canvasPoint=(clientX:number,clientY:number)=>{const canvas=poseCanvasRef.current!,box=canvas.getBoundingClientRect();return{x:(clientX-box.left)*canvas.width/box.width,y:(clientY-box.top)*canvas.height/box.height}};
 const canvasToLocal=(px:number,py:number)=>{if(!pose)return{x:0,y:0};const theta=pose.rotation*Math.PI/180,cos=Math.cos(theta),sin=Math.sin(theta),dx=px-pose.x,dy=py-pose.y;return{x:(dx*cos+dy*sin)/pose.scale,y:(-dx*sin+dy*cos)/pose.scale}};
 const localToScreen=(local:{x:number;y:number})=>{if(!pose)return{x:0,y:0};const theta=pose.rotation*Math.PI/180,cos=Math.cos(theta),sin=Math.sin(theta);return{x:pose.x+pose.scale*(local.x*cos-local.y*sin),y:pose.y+pose.scale*(local.x*sin+local.y*cos)}};
 const jointLocals=useMemo(()=>{
  if(!pose)return null;
  const leftElbow=addVec(POSE_ANCHORS.leftShoulder,dirVec(pose.leftArm),48),leftWrist=addVec(leftElbow,dirVec(pose.leftArm+pose.leftElbow),43);
  const rightElbow=addVec(POSE_ANCHORS.rightShoulder,dirVec(pose.rightArm),48),rightWrist=addVec(rightElbow,dirVec(pose.rightArm+pose.rightElbow),43);
  const leftKnee=addVec(POSE_ANCHORS.leftHip,dirVec(pose.leftLeg),58),leftAnkle=addVec(leftKnee,dirVec(pose.leftLeg+pose.leftKnee),57);
  const rightKnee=addVec(POSE_ANCHORS.rightHip,dirVec(pose.rightLeg),58),rightAnkle=addVec(rightKnee,dirVec(pose.rightLeg+pose.rightKnee),57);
  return {leftElbow,leftWrist,rightElbow,rightWrist,leftKnee,leftAnkle,rightKnee,rightAnkle};
 },[pose]);
 const jointHandles=useMemo(()=>{
  if(!pose||!jointLocals)return [];
  return [
   {id:'leftElbow',local:jointLocals.leftElbow,onDrag:(t:{x:number;y:number})=>updatePose({leftArm:clampAngle(angleBetween(POSE_ANCHORS.leftShoulder,t),-170,170)})},
   {id:'leftWrist',local:jointLocals.leftWrist,onDrag:(t:{x:number;y:number})=>updatePose({leftElbow:clampAngle(angleBetween(jointLocals.leftElbow,t)-pose.leftArm,-120,120)})},
   {id:'rightElbow',local:jointLocals.rightElbow,onDrag:(t:{x:number;y:number})=>updatePose({rightArm:clampAngle(angleBetween(POSE_ANCHORS.rightShoulder,t),-170,170)})},
   {id:'rightWrist',local:jointLocals.rightWrist,onDrag:(t:{x:number;y:number})=>updatePose({rightElbow:clampAngle(angleBetween(jointLocals.rightElbow,t)-pose.rightArm,-120,120)})},
   {id:'leftKnee',local:jointLocals.leftKnee,onDrag:(t:{x:number;y:number})=>updatePose({leftLeg:clampAngle(angleBetween(POSE_ANCHORS.leftHip,t),-100,100)})},
   {id:'leftAnkle',local:jointLocals.leftAnkle,onDrag:(t:{x:number;y:number})=>updatePose({leftKnee:clampAngle(angleBetween(jointLocals.leftKnee,t)-pose.leftLeg,-120,120)})},
   {id:'rightKnee',local:jointLocals.rightKnee,onDrag:(t:{x:number;y:number})=>updatePose({rightLeg:clampAngle(angleBetween(POSE_ANCHORS.rightHip,t),-100,100)})},
   {id:'rightAnkle',local:jointLocals.rightAnkle,onDrag:(t:{x:number;y:number})=>updatePose({rightKnee:clampAngle(angleBetween(jointLocals.rightKnee,t)-pose.rightLeg,-120,120)})},
  ];
 },[pose,jointLocals]);
 const beginJointDrag=(handle:{onDrag:(t:{x:number;y:number})=>void})=>(e:React.PointerEvent)=>{
  e.stopPropagation();e.preventDefault();
  const move=(ev:PointerEvent)=>{const p=canvasPoint(ev.clientX,ev.clientY);handle.onDrag(canvasToLocal(p.x,p.y))};
  const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
 };
 const beginRootDrag=(e:React.PointerEvent)=>{
  e.stopPropagation();e.preventDefault();
  const move=(ev:PointerEvent)=>{const p=canvasPoint(ev.clientX,ev.clientY);updatePose({x:clampAngle(p.x,70,830),y:clampAngle(p.y,150,440)})};
  const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
 };
 const beginRotateDrag=(e:React.PointerEvent)=>{
  e.stopPropagation();e.preventDefault();
  const move=(ev:PointerEvent)=>{
   if(!pose)return;
   const p=canvasPoint(ev.clientX,ev.clientY),screenAngle=angleBetween({x:pose.x,y:pose.y},p);
   const raw=((screenAngle-ROTATE_HANDLE_BASE_ANGLE+180)%360+360)%360-180;
   updatePose({rotation:clampAngle(raw,-45,45)});
  };
  const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
 };
 const beginScaleDrag=(e:React.PointerEvent)=>{
  e.stopPropagation();e.preventDefault();
  const move=(ev:PointerEvent)=>{
   if(!pose)return;
   const p=canvasPoint(ev.clientX,ev.clientY),dist=Math.hypot(p.x-pose.x,p.y-pose.y);
   updatePose({scale:clampAngle(dist/SCALE_HANDLE_BASE_DIST,.55,1.75)});
  };
  const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
 };
 const attach=()=>{const canvas=canvasRef.current!,output=document.createElement('canvas');output.width=canvas.width;output.height=canvas.height;const ctx=output.getContext('2d')!;ctx.drawImage(canvas,0,0);if(pose)drawPose(ctx,pose);onAttach(output.toDataURL('image/png'),actors)};
 return <div className='modal-backdrop' onMouseDown={onClose}><section className='sketch-modal' onMouseDown={e=>e.stopPropagation()}>
  <header><div><small>SKETCH + TEXT SEARCH</small><h2>Phác thảo bố cục cảnh</h2><p>Vẽ vị trí, hình dạng và màu nổi bật; query chữ vẫn mô tả nội dung chính.</p></div><button className='modal-close' onClick={onClose}>×</button></header>
  <div className='sketch-toolbar'><button className={`tool-action ${tool==='draw'?'active':''}`} onClick={()=>setTool('draw')}>✎ Vẽ tự do</button><span>7 màu cơ bản</span>{BASIC_COLORS.map(c=><button key={c.value} className={color===c.value&&tool==='draw'?'active':''} style={{background:c.value}} onClick={()=>{setColor(c.value);setTool('draw')}} aria-label={c.name} title={c.name}/>)}<button className={`tool-action ${tool==='eraser'?'active':''}`} onClick={()=>setTool('eraser')}>⌫ Tẩy</button><span>Độ dày</span><input type='range' min='4' max='32' value={width} onChange={e=>setWidth(Number(e.target.value))}/><button className='tool-action' onClick={undo}>↶ Hoàn tác</button><button className='tool-action' onClick={clear}>Xóa</button></div>
  <div className='actor-palette'><div><strong>Actor thường gặp</strong><small>Chọn actor rồi click vào vị trí mong muốn trên canvas</small></div>{ACTORS.map(actor=><button key={actor.key} className={tool===actor.key?'active':''} onClick={()=>{setTool(actor.key);if(actor.key==='pose'&&!pose){setPose({...DEFAULT_POSE,color});setActors(a=>a.includes('pose')?a:[...a,'pose'])}}}><i>{actor.symbol}</i><span>{actor.label}</span></button>)}</div>
  {pose&&<div className='pose-presets'>{POSE_PRESETS.map(preset=><button key={preset.label} onClick={()=>updatePose(preset.pose)}>{preset.label}</button>)}</div>}
  <div className={`sketch-canvas-wrap ${tool==='pose'?'placing-pose':''}`}><canvas ref={canvasRef} width='900' height='520' onPointerDown={down} onPointerMove={move} onPointerUp={()=>drawing.current=false} onPointerLeave={()=>drawing.current=false}/><canvas ref={poseCanvasRef} className='pose-layer' width='900' height='520'/>{pose&&<div className='pose-joint-layer'><button type='button' className='joint-handle root' style={{left:`${pose.x/9}%`,top:`${pose.y/5.2}%`}} onPointerDown={beginRootDrag} aria-label='Kéo để di chuyển pose'/>{jointHandles.map(handle=>{const s=localToScreen(handle.local);return <button type='button' key={handle.id} className='joint-handle' style={{left:`${s.x/9}%`,top:`${s.y/5.2}%`}} onPointerDown={beginJointDrag(handle)} aria-label={`Kéo khớp ${handle.id}`}/>})}<button type='button' className='joint-handle rotate' style={{left:`${localToScreen(ROTATE_HANDLE_LOCAL).x/9}%`,top:`${localToScreen(ROTATE_HANDLE_LOCAL).y/5.2}%`}} onPointerDown={beginRotateDrag} aria-label='Kéo để xoay pose'/><button type='button' className='joint-handle scale' style={{left:`${localToScreen(SCALE_HANDLE_LOCAL).x/9}%`,top:`${localToScreen(SCALE_HANDLE_LOCAL).y/5.2}%`}} onPointerDown={beginScaleDrag} aria-label='Kéo để đổi kích thước pose'/></div>}<span>{tool==='pose'?'Click để đặt tâm pose':'Vẽ trực tiếp lên vùng này'}</span></div>
  <div className='sketch-advice'><SparkIcon/><div><strong>Cách dùng hiệu quả</strong><p>Đặt actor theo đúng vị trí tương đối, dùng màu cho vùng lớn. Hành động và chi tiết cụ thể vẫn nên mô tả trong query chữ.</p></div></div>
  <footer><span className='actor-meta'>{actors.length?`Actor: ${actors.map(key=>ACTORS.find(a=>a.key===key)?.label).join(', ')}`:'Chưa đặt actor'}</span><button onClick={onClose}>Hủy</button><button className='attach-sketch' onClick={attach}><SparkIcon/>Đính kèm sketch vào query</button></footer>
 </section></div>
}

function App(){
 const inputRef=useRef<HTMLInputElement>(null);
 const imageInputRef=useRef<HTMLInputElement>(null);
 const loadRef=useRef<HTMLDivElement>(null);
 const resultScroll=useRef(0);
 const noticeTimer=useRef<number|undefined>(undefined);
 const [stageFields,setStageFields]=useState<Record<StageKey,StageField>>({
  previous:{text:'',filters:emptyStageFilters()},
  current:{text:'doctor wearing a white coat',filters:emptyStageFilters()},
  next:{text:'',filters:emptyStageFilters()}});
 const [activeStage,setActiveStage]=useState<StageKey>('current');
 const setStageText=(stage:StageKey,text:string)=>setStageFields(current=>({...current,[stage]:{...current[stage],text}}));
 const setStageFilter=(stage:StageKey,key:'ocr'|'asr'|'obj',value:string)=>setStageFields(current=>({...current,[stage]:{...current[stage],filters:{...current[stage].filters,[key]:value}}}));
 const toggleStageFilters=(stage:StageKey)=>setStageFields(current=>({...current,[stage]:{...current[stage],filters:{...current[stage].filters,open:!current[stage].filters.open}}}));
 const [imageFilters,setImageFilters]=useState<StageFilters>(emptyStageFilters());
 const setImageFilter=(key:'ocr'|'asr'|'obj',value:string)=>setImageFilters(current=>({...current,[key]:value}));
 const switchStage=(stage:StageKey)=>{setActiveStage(stage);setActiveResult(STAGE_RESULT_SETS[stage][0].id);setVisibleCount(window.innerWidth>=1500?25:20)};
const [queryMode,setQueryMode]=useState<'text'|'image'>('text');
 const [uploadedImages,setUploadedImages]=useState<UploadedImage[]>([]);
 const [baseQuery,setBaseQuery]=useState('');
 const [filterConditions,setFilterConditions]=useState<SearchEntry[]>(()=>{try{return JSON.parse(window.localStorage.getItem('aic-filter-conditions')||'[]')}catch{return []}});
 const [submittedIds,setSubmittedIds]=useState<string[]>([]);
 const [activeResult,setActiveResult]=useState(ALL_RESULTS[0].id);
 const [inspecting,setInspecting]=useState<Result|null>(null);
 const [sketch,setSketch]=useState(''),[sketchActors,setSketchActors]=useState<ActorKey[]>([]),[sketchOpen,setSketchOpen]=useState(false);
 useEffect(()=>{window.localStorage.setItem('aic-filter-conditions',JSON.stringify(filterConditions))},[filterConditions]);
 const [loading,setLoading]=useState(false);
 const [notice,setNotice]=useState('');
 const [visibleCount,setVisibleCount]=useState(()=>window.innerWidth>=1500?25:20);
 const focusQuery=()=>{setQueryMode('text');window.setTimeout(()=>inputRef.current?.focus(),0)};
 const focusResults=()=>{inputRef.current?.blur();window.setTimeout(()=>{const card=document.getElementById(`result-${activeResult}`);card?.focus();card?.scrollIntoView({block:'nearest',inline:'nearest'})},0)};
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{const t=e.target as HTMLElement,isTyping=t.tagName==='INPUT'||t.tagName==='TEXTAREA';if((e.ctrlKey||e.metaKey)&&e.key==='ArrowDown'){e.preventDefault();focusResults()}else if((e.ctrlKey||e.metaKey)&&e.key==='ArrowUp'){e.preventDefault();focusQuery()}else if(e.key==='/'&&!isTyping){e.preventDefault();focusQuery()}else if(e.key.toLowerCase()==='r'&&!isTyping&&!inspecting){e.preventDefault();focusResults()}if(e.key==='Escape')inputRef.current?.blur()};
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 },[activeResult,inspecting]);
 useEffect(()=>{const node=loadRef.current;if(!node||inspecting)return;const observer=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting)setVisibleCount(count=>Math.min(STAGE_RESULT_SETS[activeStage].length,count+10))},{rootMargin:'900px 0px'});observer.observe(node);return()=>observer.disconnect()},[inspecting,activeStage]);
 const visibleResults=useMemo(()=>STAGE_RESULT_SETS[activeStage].slice(0,visibleCount),[visibleCount,activeStage]);
 const addImages=(files:FileList|File[])=>{const file=Array.from(files).find(f=>f.type.startsWith('image/'));if(!file)return;const reader=new FileReader();reader.onload=()=>setUploadedImages([{id:`img-${Date.now()}`,name:file.name,url:String(reader.result)}]);reader.readAsDataURL(file)};
 const search=()=>{
  const imageText=`Image query · ${uploadedImages.length} ảnh${sketch?' + sketch':''}`;
  const currentText=stageFields.current.text.trim();
  const structured:SearchEntry[]=[];
  STAGE_ORDER.forEach(stage=>{
   const field=stageFields[stage];
   if(stage!=='current'&&field.text.trim())structured.push({id:`${stage}-${Date.now()}-${Math.random()}`,type:stage as HistoryType,text:`${stage}: ${field.text.trim()}`});
   if(field.filters.ocr.trim())structured.push({id:`${stage}-ocr-${Date.now()}-${Math.random()}`,type:'filter',text:`${stage} ocr: ${field.filters.ocr.trim()}`});
   if(field.filters.asr.trim())structured.push({id:`${stage}-asr-${Date.now()}-${Math.random()}`,type:'filter',text:`${stage} asr: ${field.filters.asr.trim()}`});
   if(field.filters.obj.trim())structured.push({id:`${stage}-obj-${Date.now()}-${Math.random()}`,type:'filter',text:`${stage} obj: ${field.filters.obj.trim()}`});
  });
  if(queryMode==='image'){
   if(!uploadedImages.length)return;
   const imageStructured:SearchEntry[]=[];
   if(imageFilters.ocr.trim())imageStructured.push({id:`image-ocr-${Date.now()}-${Math.random()}`,type:'filter',text:`image ocr: ${imageFilters.ocr.trim()}`});
   if(imageFilters.asr.trim())imageStructured.push({id:`image-asr-${Date.now()}-${Math.random()}`,type:'filter',text:`image asr: ${imageFilters.asr.trim()}`});
   if(imageFilters.obj.trim())imageStructured.push({id:`image-obj-${Date.now()}-${Math.random()}`,type:'filter',text:`image obj: ${imageFilters.obj.trim()}`});
   setBaseQuery(imageText);
   setFilterConditions(conditions=>{
    const unmanaged=conditions.filter(item=>item.type!=='filter'||!item.text.startsWith('image '));
    return [...unmanaged,...imageStructured].slice(-16);
   });
   setImageFilters(emptyStageFilters());
  }else{
   if(!currentText&&!structured.length)return;
   if(currentText)setBaseQuery(currentText);
   setFilterConditions(conditions=>{
    const unmanaged=conditions.filter(item=>item.type!=='previous'&&item.type!=='next'&&item.type!=='filter');
    return [...unmanaged,...structured].slice(-16);
   });
   setStageFields({previous:{text:'',filters:emptyStageFilters()},current:{text:'',filters:emptyStageFilters()},next:{text:'',filters:emptyStageFilters()}});
  }
  setInspecting(null);
  setActiveResult(STAGE_RESULT_SETS[activeStage][0].id);
  setLoading(true);
  setVisibleCount(window.innerWidth>=1500?25:20);
  window.setTimeout(()=>{setLoading(false);if(queryMode==='text')inputRef.current?.focus()},520);
 };
 useEffect(()=>{if(queryMode==='image'&&uploadedImages.length)search()},[uploadedImages.length]);
 const quickSubmit=(result:Result)=>{window.clearTimeout(noticeTimer.current);setSubmittedIds([result.id]);setNotice('Đã gửi frame thành công');noticeTimer.current=window.setTimeout(()=>{setNotice('');setSubmittedIds([])},1500)};
 const openShot=(result:Result)=>{resultScroll.current=window.scrollY;setActiveResult(result.id);setInspecting(result);window.setTimeout(()=>window.scrollTo({top:0}),0)};
 const closeShot=()=>{setInspecting(null);window.setTimeout(()=>window.scrollTo({top:resultScroll.current}),0)};
 const changeShot=(delta:number)=>{if(!inspecting)return;const index=ALL_RESULTS.findIndex(item=>item.id===inspecting.id),next=(index+delta+ALL_RESULTS.length)%ALL_RESULTS.length;setInspecting(ALL_RESULTS[next]);window.scrollTo({top:0})};
 useEffect(()=>{if(inspecting)return;const key=(e:KeyboardEvent)=>{const target=e.target as HTMLElement;if(target.tagName==='INPUT'||target.tagName==='TEXTAREA'||e.ctrlKey||e.metaKey)return;const index=Math.max(0,visibleResults.findIndex(item=>item.id===activeResult)),cols=window.innerWidth>=1900?6:window.innerWidth>=1500?5:window.innerWidth>=901?4:window.innerWidth>=501?2:1;let next=index;if(e.key==='ArrowLeft')next=Math.max(0,index-1);else if(e.key==='ArrowRight')next=Math.min(visibleResults.length-1,index+1);else if(e.key==='ArrowUp')next=Math.max(0,index-cols);else if(e.key==='ArrowDown')next=Math.min(visibleResults.length-1,index+cols);else if(e.key==='Enter'){e.preventDefault();quickSubmit(visibleResults[index]);return}else if(e.key.toLowerCase()==='i'||e.key===' '){e.preventDefault();openShot(visibleResults[index]);return}else return;e.preventDefault();const item=visibleResults[next];setActiveResult(item.id);document.getElementById(`result-${item.id}`)?.scrollIntoView({block:'nearest',inline:'nearest'})};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[activeResult,inspecting,visibleResults]);

 if(inspecting)return <><ShotViewer result={inspecting} chosen={submittedIds.includes(inspecting.id)} onClose={closeShot} onToggle={()=>quickSubmit(inspecting)} onChangeShot={changeShot}/>{notice&&<div className='toast'><CheckIcon/>{notice}</div>}</>;
 return <main className='retrieval-app'>
  <section className='query-area' aria-label='Tìm kiếm ảnh'>
   <div className='query-mode-switch'><button className={queryMode==='text'?'active':''} onClick={()=>{setQueryMode('text');window.setTimeout(()=>inputRef.current?.focus(),0)}}><span>T</span><div><strong>Text Query</strong><small>Tìm bằng mô tả tự nhiên</small></div></button><button className={queryMode==='image'?'active':''} onClick={()=>{setQueryMode('image')}}><span>▧</span><div><strong>Image Query</strong><small>Upload ảnh tham chiếu</small></div></button></div>
   {queryMode==='text'?<div className='structured-text-query'>
    <div className='temporal-query-fields'>
     {STAGE_ORDER.map(stage=>{
      const field=stageFields[stage],meta=STAGE_META[stage],isCurrent=stage==='current',activeFilterCount=[field.filters.ocr,field.filters.asr,field.filters.obj].filter(v=>v.trim()).length;
      return <label className={`structured-query-field ${stage}-field ${activeStage===stage?'active-stage':''}`} key={stage}>
       <span className='structured-label'><i>{meta.symbol}</i><strong>{meta.label}</strong><small>{meta.hint}</small></span>
       <div className='field-input-shell'>
        <input ref={isCurrent?inputRef:undefined} value={field.text} onFocus={()=>switchStage(stage)} onChange={e=>setStageText(stage,e.target.value)} onKeyDown={e=>{if(e.key==='Enter')search()}} placeholder={meta.placeholder} aria-label={meta.label}/>
       </div>
       <button type='button' className={`filter-toggle ${field.filters.open?'open':''}`} onClick={()=>toggleStageFilters(stage)}>{field.filters.open?'▾':'▸'} OCR / ASR / Object{activeFilterCount?` (${activeFilterCount})`:''}</button>
       {field.filters.open&&<div className='inline-filters'>
        <label className='filter-card'><span><i>Aa</i>OCR Query</span><input value={field.filters.ocr} onChange={e=>setStageFilter(stage,'ocr',e.target.value)} onFocus={()=>switchStage(stage)} onKeyDown={e=>{if(e.key==='Enter')search()}} placeholder='Enter text...'/></label>
        <label className='filter-card'><span><i>◖</i>ASR Query</span><input value={field.filters.asr} onChange={e=>setStageFilter(stage,'asr',e.target.value)} onFocus={()=>switchStage(stage)} onKeyDown={e=>{if(e.key==='Enter')search()}} placeholder='Enter words...'/></label>
        <label className='filter-card'><span><i>□</i>Object Query</span><input value={field.filters.obj} onChange={e=>setStageFilter(stage,'obj',e.target.value)} onFocus={()=>switchStage(stage)} onKeyDown={e=>{if(e.key==='Enter')search()}} placeholder='Enter an object...'/></label>
       </div>}
      </label>
     })}
    </div>
   </div>:<div className='image-query-composer' onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();addImages(e.dataTransfer.files)}}>
    <input ref={imageInputRef} type='file' accept='image/*' multiple hidden onChange={e=>e.target.files&&addImages(e.target.files)}/>
    {uploadedImages.length===0?<button className='image-dropzone' onClick={()=>imageInputRef.current?.click()}><span>＋</span><strong>Upload hoặc kéo ảnh vào đây</strong><small>PNG, JPG, WEBP · 1 ảnh</small></button>:<div className='image-stack'>{uploadedImages.map(image=><div className='stack-thumb' key={image.id}><img src={image.url} alt={image.name}/><button onClick={()=>setUploadedImages([])} aria-label='Xóa ảnh'>×</button></div>)}{sketch&&<div className='stack-thumb sketch-thumb'><img src={sketch} alt='Sketch query'/><span>S</span></div>}</div>}
    <div className='inline-filters'>
     <label className='filter-card'><span><i>Aa</i>OCR Query</span><input value={imageFilters.ocr} onChange={e=>setImageFilter('ocr',e.target.value)} onKeyDown={e=>{if(e.key==='Enter')search()}} placeholder='Enter text...'/></label>
     <label className='filter-card'><span><i>◖</i>ASR Query</span><input value={imageFilters.asr} onChange={e=>setImageFilter('asr',e.target.value)} onKeyDown={e=>{if(e.key==='Enter')search()}} placeholder='Enter words...'/></label>
     <label className='filter-card'><span><i>□</i>Object Query</span><input value={imageFilters.obj} onChange={e=>setImageFilter('obj',e.target.value)} onKeyDown={e=>{if(e.key==='Enter')search()}} placeholder='Enter an object...'/></label>
    </div>
   </div>}
   {(baseQuery||filterConditions.length>0)&&<div className='filter-panel'><div className='filter-panel-head'><div><strong>Điều kiện lọc</strong><span>{filterConditions.length} đang áp dụng</span></div>{filterConditions.length>0&&<button onClick={()=>setFilterConditions([])}>Xóa bộ lọc</button>}</div>{baseQuery&&<div className='filter-source'><b>{baseQuery.startsWith('Image')?'IMAGE':'CURRENT'}</b><span>{baseQuery}</span></div>}<div className='filter-condition-list'>{filterConditions.map(item=><div key={item.id}><b className={item.type}>{item.type}</b><span>{item.text}</span><button onClick={()=>setFilterConditions(conditions=>conditions.filter(condition=>condition.id!==item.id))} aria-label='Xóa điều kiện'>×</button></div>)}</div></div>}
   {queryMode==='image'&&<div className='sketch-search-card'>{sketch?<><img src={sketch} alt='Sketch đã đính kèm'/><div><strong>Sketch đang được dùng</strong><small>{sketchActors.length?sketchActors.map(key=>ACTORS.find(a=>a.key===key)?.label).join(' · '):'Kết hợp sketch với ảnh tham chiếu'}</small></div><button onClick={()=>{setSketch('');setSketchActors([])}}>×</button></>:<button className='open-sketch' onClick={()=>setSketchOpen(true)}><SparkIcon/><span><strong>Thêm sketch cho Image Query</strong><small>Vẽ thêm bố cục để kết hợp với ảnh tham chiếu</small></span><b>+</b></button>}</div>}
  </section>
  <section className={`results-area ${loading?'is-loading':''}`}>
   {loading&&<div className='loading-line'/>}
   <div className='stage-tabs'>{STAGE_ORDER.map((stage,index)=><button key={stage} className={activeStage===stage?'active':''} onClick={()=>switchStage(stage)}>Stage {index+1} · {STAGE_META[stage].label.replace(' Query','')}</button>)}</div>
   <div className='result-grid'>{visibleResults.map(result=>{
    const sent=submittedIds.includes(result.id);
    return <article id={`result-${result.id}`} key={result.id} className={`result-card ${activeResult===result.id?'active-result':''} ${sent?'submitted':''}`} onMouseEnter={()=>setActiveResult(result.id)} onClick={()=>openShot(result)} tabIndex={0} aria-label='Mở các frame trong cùng shot' onFocus={()=>setActiveResult(result.id)}>
     <Frame index={result.sprite}/><button className='select-button quick-submit' onClick={e=>{e.stopPropagation();quickSubmit(result)}} aria-label={sent?'Đã submit':'Submit nhanh'}>{sent?<CheckIcon/>:<span>⚡</span>}<b>{sent?'Đã gửi':'Submit'}</b></button>
    </article>
   })}</div><div ref={loadRef} className='auto-load-sentinel' aria-hidden='true'/>
  </section>
  {queryMode==='image'&&sketchOpen&&<SketchModal onClose={()=>setSketchOpen(false)} onAttach={(image,actors)=>{setSketch(image);setSketchActors(actors);setSketchOpen(false);setNotice('Đã đính kèm sketch vào Image Query');window.setTimeout(()=>setNotice(''),2200)}}/>}
  {notice&&<div className='toast'><CheckIcon/>{notice}</div>}
 </main>
}
export default App;

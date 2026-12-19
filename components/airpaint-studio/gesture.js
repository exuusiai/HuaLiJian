// Camera-space metrics, scaled to each palm. Decisions use the finger's reach
// and joint angle together to handle foreshortening and a rotated wrist.
export function classify(points,w,h,held='') {
  if(!points || points.length!==21) return 'uncertain'
  const p=points.map(({x,y})=>[x*w,y*h])
  const dist=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1])
  const scale=(dist(0,9)+dist(5,17))*.5
  if(scale<Math.min(w,h)*.022)return 'uncertain'
  const fingers=[5,9,13,17].map(base=>{
    const joint=base+1,tip=base+3, a=dist(joint,base), b=dist(joint,tip), c=dist(base,tip)
    const cosine=(a*a+b*b-c*c)/(2*a*b||1)
    const reach=(dist(0,tip)-dist(0,joint))/scale
    const length=c/scale
    return {
      open:cosine<-.49 && reach>.105 && length>.46,
      likely:cosine<-.22 && reach>.025 && length>.37,
      folded:cosine>-.12 || reach<-.07 || length<.33
    }
  })
  const [index,middle,ring,little]=fingers
  const higher=(a,b)=>(p[b][1]-p[a][1])/scale
  if(fingers.every(f=>f.folded)) {
    if(higher(4,5)>.38 && dist(4,5)>.54*scale && higher(4,2)>.38 &&
       higher(4,3)>.08 && higher(3,2)>.095 && dist(4,2)>.46*scale) return 'snap'
    return 'stop'
  }
  if(index.open&&middle.open&&ring.open&&little.likely)return 'palm'
  if((ring.open&&little.open)||(middle.open&&ring.open))return 'stop'
  // An extended index with one relaxed outer finger still counts as pointing.
  if(held==='pen'&&index.open&&!middle.open)return 'pen'
  if(ring.open||little.open)return 'uncertain'
  if(!index.open && !(index.likely && (held==='pen'||held==='erase')))return 'uncertain'
  if(middle.open||(middle.likely&&held==='erase'))return 'erase'
  if(middle.likely&&held!=='pen')return 'uncertain'
  return 'pen'
}
export function project(points,vw,vh,w,h) {
  const zoom=Math.max(w/vw,h/vh), sx=zoom*vw,sy=zoom*vh
  return points.map(({x,y})=>({x:w/2+(.5-x)*sx,y:h/2+(y-.5)*sy}))
}
export const bones=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const mix=(a,b,k)=>a+(b-a)*k
const pointOf=(points,pose)=>{
  const p=points[8],q=points[12]
  return pose==='erase'?{x:(p.x+q.x)/2,y:(p.y+q.y)/2}:p
}
const isTool=pose=>pose==='pen'||pose==='erase'

// All times are capture times. "hold" pauses the brush at its last measured
// point. Only another observed point can move it. Never extrapolate live ink.
export class Motion {
  constructor(){this.reset()}
  reset(){
    this.intent='';this.last=null;this.candidate=null
    this.observed=null;this.period=45;this.missing=false
  }
  get active(){return !!this.last}
  get window(){return Math.min(480,Math.max(320,this.period*3.7))}
  observe(t){
    if(this.observed!==null){
      const dt=t-this.observed
      if(dt>=10&&dt<220)this.period=mix(this.period,dt,.25)
    }
    this.observed=t
  }
  clearStroke(){this.intent='';this.last=null;this.missing=false}
  // Measure the palm separately from the fingertip. A distant hand may not
  // resume the old path, even when the same pose is recognized.
  near(a,b,side,missing){
    const dt=b.t-a.t
    if(dt<0||dt>(missing?this.window:1350))return false
    const palm=Math.max(a.size,b.size),d=distance(a.raw,b.raw)
    const shift=distance(a.center,b.center)
    if(Math.min(a.size,b.size)<palm*.46)return false
    if(!missing&&dt<450)
      return d<Math.max(.36*side,Math.min(.52*side,1.65*palm))&&shift<.4*side
    const horizon=Math.min(dt,260)
    const vx=(a.vx||0)*horizon,vy=(a.vy||0)*horizon
    const err=Math.hypot(b.raw.x-a.raw.x-vx,b.raw.y-a.raw.y-vy)
    const consistent=err<Math.max(.11*side,.96*palm)&&Math.hypot(vx,vy)>.05*side
    const reach=consistent ? .42 : .275
    const headroom=Math.min(.32*side,Math.hypot(vx,vy))
    return d<Math.min(side*reach,Math.max(.125*side,palm*1.52)+headroom)
      &&shift<Math.min(.38*side,Math.max(.12*side,palm*1.36)+headroom)
  }
  commit(sample,seed=null){
    const last=seed||this.last
    const dt=Math.max(8,sample.t-last.t)
    const speed=distance(last.raw,sample.raw)/dt
    const tau=3+44/(1+10*speed)
    const k=this.missing||seed?1:Math.min(.985,Math.max(.2,dt/(dt+tau)))
    const point={x:mix(last.point.x,sample.raw.x,k),y:mix(last.point.y,sample.raw.y,k)}
    const w=seed||this.missing?1:.62
    const vx=mix(last.vx||0,(sample.raw.x-last.raw.x)/dt,w)
    const vy=mix(last.vy||0,(sample.raw.y-last.raw.y)/dt,w)
    this.last={...sample,point,vx,vy}
    this.intent=sample.pose;this.candidate=null;this.missing=false
    return {state:'draw',intent:this.intent,point,seed:seed?.raw,period:this.period}
  }
  step(pose,points,t,side){
    this.observe(t)
    const wantsInk=isTool(pose)&&!!points
    if(!points||pose==='uncertain'){
      this.candidate=null
      if(this.last&&t-this.last.t<=this.window){this.missing=true;return {state:'hold'}}
      this.clearStroke()
      return {state:points?'idle':'lost'}
    }
    // A different gesture suspends drawing *before* reading its tip. Two
    // transient false classifications cannot split a continuous stroke.
    const raw=pointOf(points,pose)
    const center={x:(points[5].x+points[17].x)/2,y:(points[5].y+points[17].y)/2}
    const size=Math.max(distance(points[9],points[0]),distance(points[5],points[17]),1)
    const now={pose,t,raw,point:raw,center,size}
    if(this.last&&pose===this.intent&&this.near(this.last,now,side,this.missing))
      return this.commit(now)
    const pending=this.candidate
    if(!pending||pending.pose!==pose||t-pending.latest.t>1350||
       (wantsInk&&!this.near(pending.latest,now,side,false))){
      this.candidate={pose,first:now,latest:now,hits:1}
    }else{
      pending.latest=now;pending.hits++
    }
    const c=this.candidate
    const duration=t-c.first.t
    const confirmed=c.hits>=2&&duration>=105||c.hits>=3&&duration>=72||c.hits>=5
    if(this.last){
      const far=pose===this.intent
      if((far?c.hits<2:!confirmed)&&t-this.last.t<=this.window){
        this.missing=true;return {state:'hold'}
      }
      this.clearStroke()
    }
    if(!wantsInk){
      this.candidate=null
      return {state:pose==='palm'?'palm':pose==='snap'?'snap':'idle',point:raw}
    }
    if(pose==='pen'?c.hits>=2:confirmed)return this.commit(now,c.first)
    return {state:'arming',point:raw}
  }
}
export class Shutter {
  constructor(){this.locked=false;this.release=null;this.clear()}
  clear(){this.start=null;this.last=null;this.hits=0}
  lock(){this.clear();this.locked=true;this.release=null}
  update(pose,t){
    if(this.locked){
      if(pose==='snap'){this.release=null;return 0}
      if(this.release==null)this.release=t
      if(t-this.release>420)this.locked=false
      return 0
    }
    if(pose!=='snap'){
      if(pose!=='uncertain'||this.last===null||t-this.last>155)this.clear()
      return 0
    }
    // Require at least three real positive observations, even on slow cameras.
    // A definite change of gesture cancels the hold regardless of frame rate.
    if(this.start===null||t-this.last>2100){this.start=t;this.hits=0}
    this.hits++
    this.last=t
    const progress=Math.min(this.hits/3,(t-this.start)/1000)
    if(progress>=1){this.lock();return 1}
    return Math.max(.01,progress)
  }
}

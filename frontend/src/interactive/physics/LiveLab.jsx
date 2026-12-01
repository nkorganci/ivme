import { useEffect, useState } from 'react';
import './liveLab.css';

const tau = Math.PI * 2;
function Generator({ angle, field, speed, turns }) {
  const cosine=Math.cos(angle), sine=Math.sin(angle);
  const volts=turns*field*0.1*tau*speed*sine;
  const amplitude=turns*field*0.1*tau*speed;
  const points=Array.from({length:181},(_,i)=>[428+i*1.32,152-62*amplitude/12.57*Math.sin(angle+(i-180)*tau/180)]).map(p=>p.join(',')).join(' ');
  return <svg viewBox="0 0 700 290" role="img" aria-label={'Dönen bobin ve son turun gerilim grafiği. Anlık gerilim '+volts.toFixed(2)+' volt'}>
    <rect width="700" height="290" fill="var(--live-112536)"/>
    <g stroke="var(--live-407780)" opacity=".8">{[85,110,135,160,185].map(y=><path key={y} d={'M78 '+y+'h254 m-105 -4 l6 4 -6 4'} fill="none"/>)}</g>
    <g fontSize="18" fontWeight="bold" fill="white" textAnchor="middle">
      <rect x="32" y="57" width="48" height="151" rx="7" fill="var(--live-cf5350)"/><text x="56" y="140">N</text>
      <rect x="326" y="57" width="48" height="151" rx="7" fill="var(--live-3869aa)"/><text x="350" y="140">S</text>
    </g>
    <path d="M203 35v199" stroke="var(--live-a9bec5)" strokeDasharray="5 5"/>
    {Array.from({length:Math.min(turns,8)},(_,i)=>{
      const x=85*sine, y=24*cosine, dy=i*1.8;
      return <path key={i} transform={'translate(203 '+(128+dy)+')'} d={`M${-x} ${-y-44} l${2*x} ${2*y} v88 l${-2*x} ${-2*y} z`} fill="none" stroke={i===0?'var(--live-ffe1ad)':'var(--live-f7a354)'} strokeWidth="2.4"/>;
    })}
    <g fill="var(--live-dbeaf1)" fontSize="15"><text x="30" y="32">Döner bobin</text><text x="415" y="32">Osiloskop · son bir tur</text></g>
    <rect x="415" y="62" width="267" height="177" rx="8" fill="var(--live-091821)" stroke="var(--live-345363)"/>
    {[90,121,152,183,214].map(y=><path key={y} d={'M425 '+y+'h246'} stroke="var(--live-27424e)"/>)}
    <polyline points={points} fill="none" stroke="var(--live-66ddd1)" strokeWidth="3"/>
    <circle cx="665.6" cy={152-62*volts/12.57} r="4" fill="var(--live-ffc888)"/>
    <g fontSize="14" fill="var(--live-dbeaf1)"><text x="32" y="266">Akı = {(field*.1*cosine*1000).toFixed(1)} mWb / sarım</text><text x="415" y="266">Gerilim = {volts.toFixed(2)} V</text></g>
  </svg>;
}

function Train({ time, velocity, frame }) {
  const train=6, observer=frame?train:0;
  const position=330+5*(velocity-observer)*time;
  return <svg viewBox="0 0 700 270" role="img" aria-label={'Bisikletlinin gözlemciye göre konumu '+((velocity-observer)*time).toFixed(1)+' metre'}>
    <rect width="700" height="270" fill="var(--live-dbeef0)"/><path d="M0 111L100 46l85 58 113-71 155 75 110-57 137 60v34H0z" fill="var(--live-a3c3bb)"/>
    <rect y="127" width="700" height="143" fill="var(--live-edf1e9)"/>
    <g transform={'translate('+(-5*observer*time)+' 0)'}>{Array.from({length:12},(_,i)=><g key={i} transform={'translate('+(i*90-120)+' 0)'}><path d="M0 130V95" stroke="var(--live-655b4c)" strokeWidth="4"/><circle cy="88" r="15" fill="var(--live-72937a)"/></g>)}</g>
    <path d="M0 155H700m-700 7H700" stroke="var(--live-52626b)" strokeWidth="3"/>
    <g transform={'translate('+(330+5*(train-observer)*time)+' 116)'}><rect x="-76" y="-20" width="152" height="52" rx="12" fill="var(--live-26667c)"/>{[-57,-30,-3,24].map(x=><rect key={x} x={x} y="-12" width="22" height="17" rx="3" fill="var(--live-d5edf1)"/>)}<circle cx="-45" cy="33" r="7"/><circle cx="45" cy="33" r="7"/></g>
    <path d="M0 211H700" stroke="var(--live-677984)" strokeWidth="6"/>
    <g transform={'translate('+position+' 198)'} fill="none" stroke="var(--live-253a48)" strokeWidth="3"><circle cx="-14" r="10"/><circle cx="15" r="10"/><path d="M-14 0l8-16 9 16h-17m17 0 9-17 3 17"/><circle cy="-31" r="5" fill="var(--live-cb613d)"/><path d="M0-25l-6 10 9 6m-4-15 11 6" stroke="var(--live-cb613d)" strokeWidth="4"/></g>
    <text x="18" y="27" fill="var(--live-193746)" fontSize="16">{frame?'Tren penceresinden':'Perondan'} · tren +6 m/s</text>
    <text x="18" y="249" fill="var(--live-193746)" fontSize="16">Bisikletlinin bağıl hızı {velocity-observer} m/s · Konumu {((velocity-observer)*time).toFixed(1)} m</text>
  </svg>;
}

export default function LiveLab({ generator=false }) {
  const [time,setTime]=useState(0), [playing,play]=useState(false);
  const [speed,setSpeed]=useState(generator?1:3), [field,setField]=useState(.5), [turns,setTurns]=useState(4), [frame,setFrame]=useState(0);
  const duration=generator?4:6;
  useEffect(()=>{
    if(!playing)return;
    let id,previous;
    function tick(now){
      if(previous!==undefined){const dt=Math.min(.1,(now-previous)/1000);setTime(t=>Math.min(duration,t+dt));}
      previous=now;id=requestAnimationFrame(tick);
    }
    id=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(id);
  },[playing,duration]);
  useEffect(()=>{if(time>=duration)play(false);},[time,duration]);
  return <section className="live-lab"><header><h2>{generator?'Elektrik jeneratörü':'Peronda ve trende hareket'}</h2>
    <p>{generator?'Bobini çeyrek tur döndür. Akı azalırken gerilim neden büyüyor?':'Bisikletliyi önce perondan izle. Aynı anda tren penceresine geçince hangi yönde gidiyor?'}</p></header>
    {generator?<Generator angle={time*tau*speed} field={field} speed={speed} turns={turns}/>:<Train time={time} velocity={speed} frame={frame}/>}
    <div className="live-clock"><button className="btn btn-primary" onClick={()=>{if(time>=duration)setTime(0);play(!playing);}}>{playing?'Duraklat':'▶ Oynat'}</button>
    <button className="btn btn-secondary" onClick={()=>{play(false);setTime(0);}}>Başa al</button>
    <label>Zaman · {time.toFixed(2)} s<input type="range" min="0" max={duration} step=".01" value={time} onChange={e=>{play(false);setTime(+e.target.value);}}/></label></div>
    <div className="live-settings"><label>{generator?'Dönüş hızı (tur/s)':'Bisiklet hızı (m/s)'} · {speed}<input type="range" min={generator?.25:-4} max={generator?2:8} step={generator?.25:1} value={speed} onChange={e=>setSpeed(+e.target.value)}/></label>
    {generator?<><label>Alan · {field} T<input type="range" min="0" max="1" step=".1" value={field} onChange={e=>setField(+e.target.value)}/></label><label>Sarım · {turns}<input type="range" min="1" max="8" value={turns} onChange={e=>setTurns(+e.target.value)}/></label></>:<label>Gözlemci<select value={frame} onChange={e=>setFrame(+e.target.value)}><option value="0">Peron</option><option value="1">Tren</option></select></label>}</div>
  </section>;
}

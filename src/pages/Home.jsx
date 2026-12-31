import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Settings,ArrowRight,Play,CalendarDays,BarChart3,Activity,ChevronRight} from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import {loadTrainingOverview} from '@/features/workout/workoutService';
import {programTitle} from '@/features/programManagement/programManagementService';

export default function Home() {
  const [overview,setOverview]=useState(null),[error,setError]=useState('');
  useEffect(()=>{let active=true;loadTrainingOverview().then(data=>{if(active)setOverview(data);}).catch(()=>{if(active)setError('Programlar okunamadı.');});return()=>{active=false;};},[]);
  const activePlan=overview?.plans?.[0];
  const otherPrograms=overview?.programs?.filter(p=>p.id!==activePlan?.program?.id&&!p.deletedAt)??[];
  return <div className="ring-home space-y-5">
    <header className="ring-brand-header">
      <div className="ring-brand-mark"><span className="ring-brand-glove">✦</span></div>
      <div className="min-w-0"><div className="ring-brand-name"><span>RING</span><strong>PULSE</strong></div><p>DAHA GÜÇLÜ · DAHA TEKNİK · DAHA DİSİPLİNLİ</p></div>
      <Link to="/settings" className="ring-icon-button" aria-label="Ayarlar"><Settings size={20}/></Link>
    </header>
    <section className="ring-hero" aria-label="RingPulse boks antrenmanı">
      <div className="ring-hero-art"><img src="https://lh3.googleusercontent.com/aida/ALJJyrAwK9-DD7X6lZTEeHUCpYBP3IbU1elbff20V5Sfq5k78UmeKMGn9dDZM-U5vEQ0oNpL-W1flQOXycjoKJ4nJOxP-f47-_N3jR3RcGDStRKtSgAcSmxR0TCr31Z9Vg8BFu6B4KuhZRtBE2YHPT9T-k4jqWXwEydOTc8W7hYBXEu5wDjg8NUoB3R_C5OzFHkUxqoEe-ssAAw4CJDd3PGeE4922B07zfw6byAd8KzFxO5a0_C10g" alt="Ringde antrenman yapan boksör" loading="lazy"/><span className="ring-hero-orbit"/><span className="ring-hero-silhouette">R</span></div>
      <div className="ring-hero-shade"/>
    </section>
    {error&&<p role="alert" className="text-destructive">{error}</p>}
    {!overview&&!error&&<p className="text-sm text-muted-foreground">Programlar yükleniyor…</p>}
    {activePlan&&<section className="ring-active-program">
      <div className="ring-card-topline"><span className="ring-live-dot"/> AKTİF PROGRAM <span className="ring-frequency">HAFTADA {activePlan.program.trainingDaysPerWeek??'—'} GÜN</span></div>
      <h1>{programTitle(activePlan.program)}</h1>
      <p className="ring-program-subtitle">{activePlan.program.programMode==='boxing'?'Boks':activePlan.program.programMode==='strength'?'Kuvvet':'Boks + Kuvvet'} · {activePlan.program.durationMonths} ay</p>
      <div className="ring-progress-row"><Activity size={16}/><span>{activePlan.done} / {activePlan.days.length} seans</span><strong>{activePlan.days.length?Math.round(activePlan.done/activePlan.days.length*100):0}%</strong></div>
      <progress value={activePlan.done} max={Math.max(1,activePlan.days.length)} aria-label="Program ilerlemesi"/>
      <Link to={`/workout?program=${activePlan.program.id}`} className="ring-primary-action"><Play size={17} fill="currentColor"/> Antrenmana git <ArrowRight size={17}/></Link>
      <div className="ring-action-grid">
        <Link to={`/program-preview/${activePlan.program.id}`}><CalendarDays size={17}/> Takvimi Gör</Link>
        <Link to={`/program-create?edit=${activePlan.program.id}`}><Activity size={17}/> Programı Düzenle</Link>
        <Link to="/history"><BarChart3 size={17}/> İstatistikler</Link>
      </div>
    </section>}
    {overview&&!overview.programs.length&&<div className="ring-empty-panel"><EmptyState title="İlk antrenman programını oluştur." description="Süreni, günlerini ve seviyeni seç. Programı inceleyip onayladıktan sonra başlayabilirsin."/></div>}
    {overview?.programs.length>0&&!overview.plans.length&&<p className="ring-notice">Programın hazır. Başlamak için Programlarım ekranındaki kontrol ve onay adımlarını tamamla.</p>}
    {!!otherPrograms.length&&<section className="ring-other-programs">
      <div className="ring-section-heading"><h2>Diğer Programlarım</h2><Link to="/programs">Tümünü gör <ArrowRight size={15}/></Link></div>
      {otherPrograms.slice(0,3).map(program=><Link key={program.id} to={`/program-preview/${program.id}`} className="ring-mini-program"><div><strong>{programTitle(program)}</strong><span>{program.durationMonths} ay · {program.programMode==='strength'?'Sadece Kuvvet':program.programMode==='boxing'?'Sadece Boks':'Boks + Kuvvet'}</span></div><ChevronRight size={19}/></Link>)}
    </section>}
    <Link to="/program-create" className="ring-secondary-action">＋ Yeni program oluştur</Link>
  </div>;
}

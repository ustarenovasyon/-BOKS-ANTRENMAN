import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,BarChart3,CalendarDays,Edit3,Play,Signal} from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import {loadTrainingOverview} from '@/features/workout/workoutService';
import {programTitle} from '@/features/programManagement/programManagementService';

function ProgramProgress({plan}) {
  const percent=plan.days.length?Math.round((plan.done/plan.days.length)*100):0;
  return <div className="rp-progress" aria-label={`Program ilerlemesi yüzde ${percent}`}>
    <div className="rp-progress-meta"><span><Signal aria-hidden="true"/>{plan.done} / {plan.days.length} seans</span><strong>%{percent}</strong></div>
    <div className="rp-progress-track"><span style={{width:`${percent}%`}}/></div>
  </div>;
}

export default function Home() {
  const [overview,setOverview]=useState(null),[error,setError]=useState('');
  useEffect(()=>{let active=true;loadTrainingOverview().then(data=>{if(active)setOverview(data);}).catch(()=>{if(active)setError('Programlar okunamadı.');});return()=>{active=false;};},[]);
  const activePlans=overview?.plans??[];
  const activeIds=new Set(activePlans.map(plan=>plan.program.id));
  const otherPrograms=overview?.programs.filter(program=>!activeIds.has(program.id)&&!program.deletedAt)??[];
  return <div className="rp-home">
    <section className="ringpulse-hero rp-home-hero" aria-label="RingPulse boks antrenmanı">
      <img src={`${import.meta.env.BASE_URL}images/ringpulse-boxing-arena.svg`} alt="Mavi ışıklarla aydınlatılmış boks ringinde antrenman yapan boksör illüstrasyonu"/>
      <div className="ringpulse-hero-shade"/>
      <div className="ringpulse-hero-copy"><span>BUGÜN DAHA GÜÇLÜ OL</span><h2>GÜCÜNÜ RİNGE TAŞI</h2><p>Boks tekniği. Kuvvet. Disiplin.</p></div>
    </section>
    {error&&<p role="alert" className="text-destructive">{error}</p>}
    {!overview&&!error&&<p className="rp-loading">Programların yükleniyor…</p>}
    {overview&&activePlans.length>0&&<section className="rp-active-card">
      <div className="rp-card-top"><span className="rp-status"><i/>AKTİF PROGRAM</span><span className="rp-frequency">Kişisel planın</span></div>
      {activePlans.map(plan=><div className="rp-active-plan" key={plan.program.id}>
        <div><h1>{programTitle(plan.program)}</h1><p>{plan.program.durationMonths} aylık gelişim programı</p></div>
        <ProgramProgress plan={plan}/>
        <Link className="rp-primary-action" to={`/workout?program=${plan.program.id}`}><Play aria-hidden="true" fill="currentColor"/> Antrenmana git <ArrowRight aria-hidden="true"/></Link>
        <div className="rp-quick-actions">
          <Link to={`/program-preview/${plan.program.id}`}><CalendarDays/><span>Takvimi gör</span></Link>
          <Link to={`/program-create?edit=${plan.program.id}`}><Edit3/><span>Programı düzenle</span></Link>
          <Link to="/history"><BarChart3/><span>İstatistikler</span></Link>
        </div>
      </div>)}
    </section>}
    {overview&&activePlans.length===0&&<section className="rp-empty-card">
      <span className="rp-status">RİNGPULSE'A HOŞ GELDİN</span>
      <h1>İlk programını oluşturmaya hazır mısın?</h1>
      <p>Boks ve kuvvet hedeflerini seç, programını incele ve onayladıktan sonra antrenmana başla.</p>
      <Link className="rp-primary-action" to="/program-create">Program oluştur <ArrowRight/></Link>
    </section>}
    {overview&&otherPrograms.length>0&&<section className="rp-other-programs">
      <div className="rp-section-heading"><h2>Diğer programlarım</h2><Link to="/programs">Tümünü gör <ArrowRight/></Link></div>
      {otherPrograms.slice(0,3).map(program=><Link className="rp-program-row" key={program.id} to={`/program-preview/${program.id}`}>
        <span className="rp-program-thumb" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}images/ringpulse-strength.svg`} alt=""/></span>
        <span className="rp-program-info"><strong>{programTitle(program)}</strong><small>{program.durationMonths} aylık program · {program.status==='paused'?'Duraklatıldı':program.status==='archived'?'Arşivlendi':'Hazır'}</small></span>
        <ArrowRight className="rp-row-arrow" aria-hidden="true"/>
      </Link>)}
    </section>}
    {overview&&overview.programs.length===0&&<EmptyState title="Henüz programın yok." description="İlk programını oluşturup kendi gelişim planını başlatabilirsin."/>}
  </div>;
}

import {useCallback,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import PageHeader from '@/components/PageHeader';
import RingPulseHero from '@/components/RingPulseHero';
import EmptyState from '@/components/EmptyState';
import {Button} from '@/components/ui/button';
import {programRepository} from '@/lib/localData/repositories';
import {LABELS} from '@/features/programCreate/programPreferences';
import {PROGRAM_MODES} from '@/config/architecture';
import {formatIsoCivilDate,PROGRAM_STATUS_LABELS} from '@/features/programPreview/previewLabels';
import ProgramActions from '@/features/programManagement/ProgramActions';
import {programTitle} from '@/features/programManagement/programManagementService';

const BOXING_IMAGE=`${import.meta.env.BASE_URL}images/ringpulse-boxing-arena.svg`;
const STRENGTH_IMAGE=`${import.meta.env.BASE_URL}images/ringpulse-strength.svg`;

function ProgramArtwork({mode}) {
  const boxing=mode===PROGRAM_MODES.BOXING_ONLY||mode===PROGRAM_MODES.BOXING_AND_STRENGTH;
  const strength=mode===PROGRAM_MODES.STRENGTH_ONLY||mode===PROGRAM_MODES.BOXING_AND_STRENGTH;
  const layout=boxing&&strength?'--combined':boxing?'--boxing':'--strength';
  return (
    <div className={`rp-program-art rp-program-art${layout}`} aria-hidden="true">
      {boxing&&<img src={BOXING_IMAGE} alt="" />}
      {strength&&<img src={STRENGTH_IMAGE} alt="" />}
      <div className="rp-program-art-shade" />
      <span className="rp-program-art-label">{boxing&&strength?'BOXING  /  STRENGTH':boxing?'BOXING TRAINING':'STRENGTH TRAINING'}</span>
    </div>
  );
}

export default function Programs() {
  const [programs,setPrograms]=useState(null),[error,setError]=useState('');
  const load=useCallback(async()=>{try{const list=await programRepository.list();setPrograms([...list].sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')));setError('');}catch{setError('Programlar okunamadı.');}},[]);
  useEffect(()=>{load();},[load]);
  const visible=programs?.filter(p=>!p.deletedAt)??[];
  return <div className="space-y-4">
    <PageHeader title="Programlarım" description="Birden fazla program oluşturabilir, mevcut programlarını düzenleyebilirsin."/>
    <RingPulseHero compact eyebrow="PROGRAM YÖNETİMİ" title="PLANLA. GELİŞTİR. İLERLE." description="Boks ve kuvvet programların tek yerde."/>
    <Button asChild className="w-full"><Link to="/program-create">Yeni program oluştur</Link></Button>
    {error&&<p role="alert" className="text-destructive">{error}</p>}
    {!programs&&!error&&<p>Yükleniyor…</p>}
    {programs&&!visible.length&&<EmptyState title="Henüz görünür programın yok." description="Yeni program oluşturarak antrenman planını başlatabilirsin."/>}
    {!!visible.length&&<div className="rp-program-list">
      {visible.map(program=>{
        const modeLabel=LABELS.programMode[program.programMode]||'Antrenman Programı';
        const durationLabel=LABELS.durationMonths[program.durationMonths]||`${program.durationMonths} Ay`;
        const statusLabel=PROGRAM_STATUS_LABELS[program.status]||program.status;
        return <article key={program.id} aria-label={programTitle(program)} className="rp-program-card rp-program-card-visual">
          <ProgramArtwork mode={program.programMode}/>
          <div className="rp-program-card-content">
            <div className="rp-program-card-meta">
              <span className="rp-program-type">{modeLabel}</span>
              <span className="rp-program-status">{statusLabel}</span>
            </div>
            <h2 className="rp-program-title"><Link to={`/program-preview/${program.id}`}>{programTitle(program)}</Link></h2>
            <div className="rp-program-facts">
              <span><i className="rp-program-fact-dot" />{durationLabel}</span>
              {Number.isInteger(program.daysPerWeek)&&<span>{program.daysPerWeek} gün / hafta</span>}
            </div>
            {program.createdAt&&<p className="rp-program-date">Oluşturulma · {formatIsoCivilDate(program.createdAt)}</p>}
            <Button asChild className="w-full rp-program-open"><Link to={`/program-preview/${program.id}`}>Programı incele <span aria-hidden="true">→</span></Link></Button>
            <details className="rp-program-actions"><summary>Diğer işlemler</summary><div className="pt-3"><ProgramActions program={program} onChanged={load}/></div></details>
          </div>
        </article>;
      })}
    </div>}
  </div>;
}

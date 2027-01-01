import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Settings,CalendarDays,Pencil,BarChart3,ArrowUpRight} from 'lucide-react';
import {Button} from '@/components/ui/button';
import EmptyState from '@/components/EmptyState';
import {loadTrainingOverview} from '@/features/workout/workoutService';
import {programTitle} from '@/features/programManagement/programManagementService';

export default function Home() {
  const [overview,setOverview]=useState(null),[error,setError]=useState('');
  useEffect(()=>{let active=true;loadTrainingOverview().then(data=>{if(active)setOverview(data);}).catch(()=>{if(active)setError('Programlar okunamadı.');});return()=>{active=false;};},[]);
  const [main,...others]=overview?.plans??[];
  const percent=plan=>plan.days.length?Math.round(plan.done/plan.days.length*100):0;
  return <div className="ringpulse-page space-y-5">
    <header className="ringpulse-header">
      <div><p className="ringpulse-eyebrow">BOXING • STRENGTH • DISCIPLINE</p><h1 className="ringpulse-brand">RING<span>PULSE</span></h1><p className="text-sm text-muted-foreground">Daha güçlü. Daha teknik. Daha disiplinli.</p></div>
      <Link to="/settings" aria-label="Ayarları aç" className="ringpulse-icon-button"><Settings className="h-5 w-5"/></Link>
    </header>
    <section className="ringpulse-hero" aria-label="Boks antrenmanı"><div className="ringpulse-hero-grid"></div><div className="ringpulse-hero-copy"><span className="ringpulse-kicker">TRAIN WITH PURPOSE</span><h2>Ringde<br/><em>kontrol sende.</em></h2><p>Tekniğini geliştir, gücünü artır, ilerlemeni takip et.</p><span className="ringpulse-hero-mark">RP<span>01</span></span></div></section>
    {error&&<p role="alert" className="text-destructive">{error}</p>}{!overview&&!error&&<p>Programlar yükleniyor…</p>}
    {main&&<section className="ringpulse-feature-card space-y-4"><div className="flex items-center justify-between gap-2"><span className="ringpulse-status"><i/>AKTİF PROGRAM</span><span className="text-xs text-muted-foreground tabular-nums">{percent(main)}%</span></div><h2 className="text-2xl font-bold break-words">{programTitle(main.program)}</h2><div className="flex justify-between text-sm text-muted-foreground tabular-nums"><span>{main.done} / {main.days.length} seans sonuçlandı</span><span>{percent(main)}%</span></div><progress value={main.done} max={main.days.length} className="ringpulse-progress" aria-label="Program ilerlemesi"/><Button asChild size="lg" className="w-full"><Link to={'/workout?program='+main.program.id}>Antrenmana git <ArrowUpRight className="ml-2 h-4 w-4"/></Link></Button><div className="grid grid-cols-3 gap-2">{[{to:'/program-preview/'+main.program.id,label:'Takvim',Icon:CalendarDays},{to:'/program-create?edit='+main.program.id,label:'Düzenle',Icon:Pencil},{to:'/history',label:'İstatistik',Icon:BarChart3}].map(item=><Link key={item.label} to={item.to} className="ringpulse-shortcut"><item.Icon className="h-5 w-5"/><span>{item.label}</span></Link>)}</div></section>}
    {others.length>0&&<section className="space-y-3"><h2 className="ringpulse-section-title">Diğer programlarım</h2>{others.map(plan=><article key={plan.program.id} className="ringpulse-mini-card space-y-3"><div className="flex justify-between gap-2 font-semibold"><span className="min-w-0 break-words">{programTitle(plan.program)}</span><span className="tabular-nums">{percent(plan)}%</span></div><p className="text-xs text-muted-foreground">{plan.done} / {plan.days.length} seans</p><progress value={plan.done} max={plan.days.length} className="ringpulse-progress" aria-label="Program ilerlemesi"/><Button asChild variant="outline" className="w-full"><Link to={'/workout?program='+plan.program.id}>Antrenmana git</Link></Button></article>)}</section>}
    {overview&&!overview.programs.length&&<EmptyState title="İlk antrenman programını oluştur." description="Süreni, günlerini ve seviyeni seç. Programı inceleyip onayladıktan sonra başlayabilirsin."/>}
    {overview?.programs.length>0&&!overview.plans.length&&<p className="ringpulse-mini-card text-sm">Programın hazır. Başlamak için Programlarım ekranındaki kontrol ve onay adımlarını tamamla.</p>}
    <Button asChild size="lg" className="w-full"><Link to="/program-create">Yeni program oluştur</Link></Button><Button asChild variant="outline" className="w-full"><Link to="/programs">Programlarım</Link></Button>
  </div>;
}
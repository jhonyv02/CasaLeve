import {canonicalChallengeBadgeId} from '../core/achievementCatalog';
import React, {useState} from 'react';
import {
  Bot,
  Coins,
  Crown,
  Edit3,
  Flame,
  Plus,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {DEFAULT_GAMIFICATION_SETTINGS, STREAK_MILESTONE_DAYS} from '../core/gamification';
import {countryLabel, formatCurrencyForMarket, t} from '../core/i18n';
import type {
  AppState,
  ChallengeDayPlan,
  ChallengeDifficulty,
  ChallengeTemplate,
  GamificationSettings,
  LocalizedText,
  MarketSlug,
} from '../core/types';
import {adminOverview, canUseDemoAdmin, validMarketPrice, validGamification} from '../core/admin';
import {LIBRARY_GUIDES} from '../data/seedData';
import {localizeLibraryGuide} from '../data/libraryTranslations';
import {HeroBanner} from './HeroBanner';

interface AdminScreenProps {
  state: AppState;
  onToggleVirtualParticipants: (enabled: boolean) => void;
  onSetSimulatedRealUsersCount: (count: number) => void;
  onUpdateMarketPrice: (market: MarketSlug, newAmount: number) => void;
  onUpdateGamificationSettings: (settings: GamificationSettings) => void;
  onSaveChallengeTemplate: (template: ChallengeTemplate) => void;
  onToggleGuide: (id:string) => void;
  onToggleChallengeTemplateActive: (templateId: string) => void;
}

const MARKET_LANGS: Array<{ slug: MarketSlug; label: string }> = [
  { slug: 'br', label: 'PT-BR' },
  { slug: 'us', label: 'EN-US' },
  { slug: 'de', label: 'DE-DE' },
  { slug: 'es', label: 'ES-ES' },
  { slug: 'mx', label: 'ES-MX' },
];

const emptyLocalized = (seed = ''): LocalizedText => ({
  br: seed,
  us: seed,
  de: seed,
  es: seed,
  mx: seed,
});

export const AdminScreen: React.FC<AdminScreenProps> = ({
  state,
  onToggleVirtualParticipants,
  onSetSimulatedRealUsersCount,
  onUpdateMarketPrice,
  onUpdateGamificationSettings,
  onSaveChallengeTemplate,
  onToggleGuide,
  onToggleChallengeTemplateActive,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'challenges' | 'pricing' | 'gamification' | 'catalog' | 'audit'>('overview');
  const [configError,setConfigError]=useState('');
  const [priceDrafts,setPriceDrafts]=useState<Partial<Record<MarketSlug,string>>>({});
  const updateSettings=(settings:GamificationSettings)=>{if(!validGamification(settings)){setConfigError('Valores inválidos. Os níveis devem ter XP crescente e os limites devem ser inteiros.');return;}setConfigError('');onUpdateGamificationSettings(settings);};

  // Challenge Template Editor State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLang, setEditLang] = useState<MarketSlug>('br');
  const [chTitle, setChTitle] = useState<LocalizedText>(emptyLocalized());
  const [chDesc, setChDesc] = useState<LocalizedText>(emptyLocalized());
  const [chDays, setChDays] = useState(7);
  const [chDifficulty, setChDifficulty] = useState<ChallengeDifficulty>('easy');
  const [chMinutes, setChMinutes] = useState(10);
  const [chXp, setChXp] = useState(250);
  const [chActive, setChActive] = useState(true);
  const [dayMissionInputs, setDayMissionInputs] = useState<Record<number, LocalizedText>>({
    1: emptyLocalized(),
  });
  const [savedNotice, setSavedNotice] = useState('');

  if (!canUseDemoAdmin(state)) return <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 space-y-2"><HeroBanner title="Administração indisponível" subtitle="O acesso administrativo real exige autenticação e permissões no servidor."/><p className="text-sm">Use o modo demonstração no perfil para testar as configurações locais. Nenhum PIN ou perfil local concede acesso administrativo real.</p></div>;
  const overview=adminOverview(state);
  const realUsers = state.demoMode ? Math.max(1, Math.min(30, state.realUsersCount)) : 1;
  const virtualCount = state.virtualParticipantsEnabled ? Math.max(0, 30 - realUsers) : 0;


  const resetTemplateForm = () => {
    setEditingId(null);
    setChTitle(emptyLocalized());
    setChDesc(emptyLocalized());
    setChDays(7);
    setChDifficulty('easy');
    setChMinutes(10);
    setChXp(250);
    setChActive(true);
    setDayMissionInputs({ 1: emptyLocalized() });
  };

  const loadTemplateForEdit = (tpl: ChallengeTemplate) => {
    setEditingId(tpl.id);
    setChTitle({ ...tpl.title });
    setChDesc({ ...tpl.description });
    setChDays(tpl.durationDays);
    setChDifficulty(tpl.difficulty);
    setChMinutes(tpl.estimatedDailyMinutes);
    setChXp(tpl.xpReward);
    setChActive(tpl.isActive);
    const map: Record<number, LocalizedText> = {};
    for (let d = 1; d <= tpl.durationDays; d++) {
      const existingDay = tpl.days.find((dp) => dp.dayNumber === d);
      map[d] = existingDay?.missions[0]?.title
        ? { ...existingDay.missions[0].title }
        : emptyLocalized();
    }
    setDayMissionInputs(map);
    setSavedNotice('');
  };

  const handleSaveChallengeTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    const baseTitle = chTitle.br.trim() || chTitle.us.trim();
    if (!baseTitle) return;
    const complete=(v:LocalizedText|undefined)=>v&&MARKET_LANGS.every(({slug})=>!!v[slug]?.trim());
    if(!complete(chTitle)||!complete(chDesc)||Array.from({length:chDays},(_,i)=>i+1).some(d=>!complete(dayMissionInputs[d]))){setSavedNotice('Preencha nome, descrição e missão principal em todos os cinco idiomas.');return;}
    if(!Number.isInteger(chDays)||chDays<3||chDays>30||!Number.isInteger(chMinutes)||chMinutes<5||chMinutes>60||!Number.isInteger(chXp)||chXp<50||chXp>5000){setSavedNotice('Revise duração, minutos e recompensa.');return;}

    const normalizeLocalized = (val: LocalizedText, fallback: string): LocalizedText => ({
      br: val.br.trim() || fallback,
      us: val.us.trim() || val.br.trim() || fallback,
      de: val.de.trim() || val.us.trim() || val.br.trim() || fallback,
      es: val.es.trim() || val.br.trim() || fallback,
      mx: val.mx.trim() || val.es.trim() || val.br.trim() || fallback,
    });

    const existing = editingId
      ? state.challengeTemplates.find((tpl) => tpl.id === editingId)
      : undefined;

    const days: ChallengeDayPlan[] = Array.from({ length: chDays }, (_, idx) => {
      const dayNumber = idx + 1;
      const customMission = dayMissionInputs[dayNumber];
      const existingDay = existing?.days.find((d) => d.dayNumber === dayNumber);
      const fallbackText = `Etapa ${dayNumber} · ${baseTitle}`;
      const missionTitle = normalizeLocalized(
        customMission || emptyLocalized(),
        existingDay?.missions[0]?.title.br || fallbackText
      );

      return {
        dayNumber,
        focusTitle: existingDay?.focusTitle || normalizeLocalized(emptyLocalized(), `Dia ${dayNumber}`),
        missions: [
          {
            ...existingDay?.missions[0],
            id: existingDay?.missions[0]?.id || `adm-d${dayNumber}-m1`,
            title: missionTitle,
            estimatedMinutes: existingDay?.missions[0]?.estimatedMinutes ?? chMinutes,
            mandatory: existingDay?.missions[0]?.mandatory ?? true,
            equivalentTaskKey: existingDay?.missions[0]?.equivalentTaskKey,
            alternatives: existingDay?.missions[0]?.alternatives,
          },
          ...(existingDay?.missions.slice(1) || []),
        ],
      };
    });

    const templateId=existing?.id||`ch-admin-${Date.now()}`;
    const template: ChallengeTemplate = {
      id: templateId,
      slug: existing ? existing.slug : `admin-${Date.now()}`,
      title: normalizeLocalized(chTitle, baseTitle),
      description: normalizeLocalized(
        chDesc,
        'Desafio configurado no painel administrativo.'
      ),
      durationDays: chDays,
      difficulty: chDifficulty,
      estimatedDailyMinutes: chMinutes,
      xpReward: chXp,
      badgeId: canonicalChallengeBadgeId(templateId),
      illustrationId: existing ? existing.illustrationId : 'custom',
      accent: existing ? existing.accent : 'sage',
      isActive: chActive,
      isCollective: existing ? existing.isCollective : false,
      isDemoOnly: existing ? existing.isDemoOnly : false,
      version: existing ? existing.version + 1 : 1,
      days,
    };

    onSaveChallengeTemplate(template);
    setSavedNotice(
      existing
        ? 'Modelo atualizado (versão incrementada; desafios já iniciados permanecem preservados).'
        : 'Novo modelo de desafio publicado!'
    );
    resetTemplateForm();
  };

  return (
    <div className="space-y-4">
      <HeroBanner
        title={
          <span className="inline-flex items-center gap-2">
            <Shield className="w-6 h-6 text-[#4E6E35]" />
            Admin CasaLeve
          </span>
        }
        subtitle="Ambiente de demonstração · alterações apenas neste dispositivo"
      />

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-[#FFFDF9] border border-[#E8DFD1] rounded-full p-1">
        {(
          [
            { id: 'overview', label: 'Métricas e Bots' },
            { id: 'challenges', label: 'Desafios' },
            { id: 'pricing', label: 'Preços por País' },
            { id: 'gamification', label: t(state.user.market, 'admin.tab.gamification') },
            {id:'catalog',label:'Biblioteca e medalhas'},
            {id:'audit',label:'Histórico de alterações'},
          ] as const
        ).map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setActiveTab(tb.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
              activeTab === tb.id ? 'bg-[#4E6E35] text-white' : 'text-[#556352]'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-3">
            <h2 className="font-display text-lg font-extrabold">Operação comercial — servidor não conectado</h2>
            <p className="text-xs text-[#556352]">— significa indisponível, não zero. Nenhuma atividade de demonstração é uma venda ou usuário real.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{['Usuários reais','Ativos hoje','Ativos no mês','Cadastros','Vendas aprovadas','Pagamentos pendentes','Retenção','Reembolsos'].map(label=><div key={label} className="rounded-2xl bg-[#FAF5ED] p-3"><p className="text-xs text-[#556352]">{label}</p><p className="text-xl font-bold">—</p></div>)}</div>
            <div className="overflow-x-auto"><table className="w-full text-xs text-left"><thead><tr>{['Mercado','Usuários','Vendas','Receita'].map(x=><th key={x} className="p-2">{x}</th>)}</tr></thead><tbody>{overview.markets.map(m=><tr key={m.market} className="border-t border-[#E8DFD1]"><td className="p-2">{countryLabel(state.user.market,m.market)}</td><td className="p-2">—</td><td className="p-2">—</td><td className="p-2">— {m.currency}</td></tr>)}</tbody></table></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] p-5 space-y-3"><h2 className="font-display font-extrabold">Atividade demonstrativa local</h2><div className="grid grid-cols-2 gap-3">{[['Tarefas concluídas',overview.local.completedTasks],['Intenções de pagamento locais',overview.local.localPaymentIntents],['Desafios ativos',overview.local.activeChallenges],['Medalhas desbloqueadas',overview.local.unlockedBadges],['Registros offline pendentes',overview.local.pendingOffline]].map(([label,value])=><div key={label} className="rounded-2xl bg-[#FFFDF9] p-3"><p className="text-xs">{label}</p><p className="text-xl font-bold">{value}</p></div>)}</div></div>
            <div className="rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-extrabold text-[#243924] flex items-center gap-2">
                  <Bot className="w-5 h-5 text-[#D98A4E]" />
                  <span>Participantes Virtuais (Simulação)</span>
                </h2>
                <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.virtualParticipantsEnabled}
                    onChange={(e) => onToggleVirtualParticipants(e.target.checked)}
                    className="accent-[#4E6E35]"
                  />
                  <span>Ativos</span>
                </label>
              </div>
              <p className="text-xs text-[#5E4D3C]">
                Vagas reservadas aos bots (exclui perfis simulados no teste):{' '}
                <strong className="tabular-nums">{virtualCount} de 30</strong> (prévia da futura substituição).
              </p>
              {state.demoMode ? <div>
                <label className="block text-xs font-bold text-[#6B4A2B] mb-1">
                  Simular ocupação de vagas: {realUsers} (não são usuários reais)
                </label>
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={realUsers}
                  onChange={(e) => onSetSimulatedRealUsersCount(Number(e.target.value))}
                  className="w-full accent-[#4E6E35]"
                />
                <div className="flex justify-between text-[10px] font-bold text-[#6B4A2B] tabular-nums">
                  <span>1 vaga</span>
                  <span>10 vagas</span>
                  <span>30 vagas</span>
                </div>
              </div> : <p className="text-xs text-[#5E4D3C]">Abra o modo demonstração (?demo=1) para testar a ocupação de vagas. Nenhum perfil real é criado pelo simulador.</p>}
            </div>
          </div>
        </div>
      )}

      {activeTab==='catalog' && <div className="space-y-4"><div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-3"><h2 className="font-bold">Biblioteca — visibilidade na demonstração</h2>{LIBRARY_GUIDES.map(g=><label key={g.id} className="flex justify-between gap-3 border-b border-[#E8DFD1] py-2 text-sm"><span>{localizeLibraryGuide(g,state.user.market).title}</span><input type="checkbox" checked={!state.hiddenLibraryGuideIds?.includes(g.id)} onChange={()=>onToggleGuide(g.id)}/></label>)}</div><div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-2"><h2 className="font-bold">Catálogo de medalhas ({state.badges.length})</h2><p className="text-xs">Consulta de critérios; medalhas de desafios são vinculadas automaticamente. Edição dos critérios gerais ainda não disponível.</p>{state.badges.map(b=><div key={b.id} className="border-b border-[#E8DFD1] py-2 text-sm"><strong>{b.localizedTitle?.[state.user.market]||t(state.user.market,b.titleKey)}</strong><p className="text-xs">{t(state.user.market,b.descriptionKey)}</p></div>)}</div></div>}
      {activeTab==='audit' && <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-3"><h2 className="font-bold">Histórico local de alterações</h2><p className="text-xs">Últimos 100 registros. Não é auditoria de segurança nem registro de servidor.</p>{!(state.adminAudit||[]).length&&<p className="text-sm">Nenhuma alteração registrada.</p>}{[...(state.adminAudit||[])].reverse().map((entry,i)=><div key={i} className="flex justify-between gap-2 border-b border-[#E8DFD1] py-2 text-xs"><strong>{entry.action}</strong><span>{new Date(entry.at).toLocaleString('pt-BR')}</span></div>)}</div>}
      {activeTab === 'challenges' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <form
            onSubmit={handleSaveChallengeTemplate}
            className="lg:col-span-7 rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-base font-extrabold text-[#243924] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#4E6E35]" />
                <span>
                  {editingId ? 'Editar modelo de desafio' : 'Criar novo modelo de desafio'}
                </span>
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetTemplateForm}
                  className="text-xs font-bold text-[#9B5422] underline"
                >
                  Cancelar edição
                </button>
              )}
            </div>

            <p className="text-[11px] text-[#556352]">
              Modelos são separados do progresso do usuário: editar um desafio não altera desafios já iniciados.
            </p>

            {/* 5-Language Tabs */}
            <div className="flex items-center gap-1 bg-[#FAF5ED] rounded-full p-1 w-fit">
              {MARKET_LANGS.map((lang) => (
                <button
                  key={lang.slug}
                  type="button"
                  onClick={() => setEditLang(lang.slug)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                    editLang === lang.slug
                      ? 'bg-[#4E6E35] text-white'
                      : 'text-[#556352]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#556352] mb-1">
                Nome do desafio ({editLang.toUpperCase()})
              </label>
              <input
                type="text"
                required={editLang === 'br'}
                value={chTitle[editLang]}
                onChange={(e) =>
                  setChTitle((prev) => ({ ...prev, [editLang]: e.target.value }))
                }
                placeholder="Ex.: 7 dias de lavanderia leve"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#556352] mb-1">
                Descrição ({editLang.toUpperCase()})
              </label>
              <textarea
                value={chDesc[editLang]}
                onChange={(e) =>
                  setChDesc((prev) => ({ ...prev, [editLang]: e.target.value }))
                }
                placeholder="Descrição motivacional"
                rows={2}
                className="w-full px-3.5 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-medium"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#556352] mb-1">Duração (dias)</label>
                <input
                  type="number"
                  min={3}
                  max={30}
                  value={chDays}
                  onChange={(e) => setChDays(Math.max(3, Math.min(30, Number(e.target.value))))}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#556352] mb-1">Dificuldade</label>
                <select
                  value={chDifficulty}
                  onChange={(e) => setChDifficulty(e.target.value as ChallengeDifficulty)}
                  className="w-full px-2.5 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                >
                  <option value="easy">Leve</option>
                  <option value="medium">Moderado</option>
                  <option value="intense">Intenso</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#556352] mb-1">Min/dia</label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={chMinutes}
                  onChange={(e) => setChMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#556352] mb-1">Recompensa XP</label>
                <input
                  type="number"
                  min={50}
                  max={5000}
                  step={50}
                  value={chXp}
                  onChange={(e) => setChXp(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-[11px] font-bold text-[#556352] mb-1">Medalha associada</label>
                <p className="w-full px-3 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold">{editingId ? (state.badges.find(b=>b.id===canonicalChallengeBadgeId(editingId))?.localizedTitle?.[state.user.market] || t(state.user.market,state.badges.find(b=>b.id===canonicalChallengeBadgeId(editingId))?.titleKey||'ach.custom')) : t(state.user.market,'ach.custom')}</p>
              </div>
              <label className="flex items-center justify-between p-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold mt-4 sm:mt-5">
                <span>Modelo ativo para novos usuários</span>
                <input
                  type="checkbox"
                  checked={chActive}
                  onChange={(e) => setChActive(e.target.checked)}
                  className="accent-[#4E6E35]"
                />
              </label>
            </div>

            {/* Per-day mission editor (shows up to first 7 editable days inline or selected range) */}
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-extrabold text-[#4A5847]">
                Missões por dia ({editLang.toUpperCase()})
              </p>
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                {Array.from({ length: chDays }, (_, i) => i + 1).map((dayNum) => (
                  <div key={dayNum} className="flex items-center gap-2">
                    <span className="w-12 text-[11px] font-extrabold text-[#4E6E35] shrink-0 tabular-nums">
                      Dia {dayNum}
                    </span>
                    <input
                      type="text"
                      value={dayMissionInputs[dayNum]?.[editLang] || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDayMissionInputs((prev) => ({
                          ...prev,
                          [dayNum]: {
                            ...(prev[dayNum] || emptyLocalized()),
                            [editLang]: val,
                          },
                        }));
                      }}
                      placeholder={`Missão principal do dia ${dayNum}`}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-medium"
                    />
                  </div>
                ))}
              </div>
            </div>

            {savedNotice && (
              <p className="text-xs font-bold text-[#4E6E35]">{savedNotice}</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-bold text-xs"
            >
              {editingId ? 'Salvar alterações no modelo' : 'Publicar modelo de desafio'}
            </button>
          </form>

          <div className="lg:col-span-5 rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-2.5 max-h-[540px] overflow-y-auto">
            <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#D98A4E]" />
              <span>Modelos de desafio ({state.challengeTemplates.length})</span>
            </h3>
            {state.challengeTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="p-3 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#243924] truncate">
                    {tpl.title[state.user.market] || tpl.title.br}
                  </p>
                  <p className="text-[11px] text-[#556352] tabular-nums">
                    {tpl.durationDays}d · +{tpl.xpReward} XP · v{tpl.version}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleChallengeTemplateActive(tpl.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      tpl.isActive
                        ? 'bg-[#E7EFE0] text-[#4E6E35]'
                        : 'bg-[#FBEAD6] text-[#8A501E]'
                    }`}
                  >
                    {tpl.isActive ? 'Ativo' : 'Inativo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => loadTemplateForEdit(tpl)}
                    aria-label={`Editar ${tpl.title.br}`}
                    className="w-7 h-7 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] flex items-center justify-center text-[#243924]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'pricing' && (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-3">
          <h2 className="font-display text-base font-extrabold text-[#243924]">
            Preços localizados por mercado (não convertidos por câmbio)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(Object.keys(state.marketPrices) as MarketSlug[]).map((slug) => {
              const mp = state.marketPrices[slug];
              return (
                <div key={slug} className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>
                      {countryLabel(state.user.market, slug)} (/{slug})
                    </span>
                    <span className="text-[#4E6E35]">{mp.gateway}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.01" min="0.01"
                      value={priceDrafts[slug]??mp.priceAmount}
                      onChange={(e)=>setPriceDrafts(p=>({...p,[slug]:e.target.value}))}
                      className="w-28 px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-bold tabular-nums"
                    />
                    <span className="text-xs font-extrabold text-[#243924]">
                      {formatCurrencyForMarket(mp.priceAmount, slug)}
                    </span>
                    <button type="button" disabled={!validMarketPrice(Number(priceDrafts[slug]??mp.priceAmount))||priceDrafts[slug]===undefined} onClick={()=>{const n=Number(priceDrafts[slug]);if(validMarketPrice(n)){onUpdateMarketPrice(slug,n);setPriceDrafts(p=>({...p,[slug]:undefined}));}}} className="rounded-xl bg-[#4E6E35] text-white px-2 py-1 disabled:opacity-40">Salvar</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'gamification' && (
        <div className="space-y-4">{configError&&<p role="alert" className="text-sm text-[#B5472A]">{configError}</p>}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#243924] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#4E6E35]" />
                  <span>Pontuação XP configurável</span>
                </h2>
                <p className="text-[11px] text-[#556352] mt-0.5">
                  Persistência local demonstrativa; ao conectar ao Supabase estas regras passam a ser validadas no servidor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const defaults: GamificationSettings = {
                    ...DEFAULT_GAMIFICATION_SETTINGS,
                    xp: { ...DEFAULT_GAMIFICATION_SETTINGS.xp },
                    streakMilestones: { ...DEFAULT_GAMIFICATION_SETTINGS.streakMilestones },
                    coins: { ...DEFAULT_GAMIFICATION_SETTINGS.coins },
                    levelDefinitions: DEFAULT_GAMIFICATION_SETTINGS.levelDefinitions.map((d) => ({
                      ...d,
                    })),
                  };
                  updateSettings(defaults);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold text-[#243924] hover:bg-[#E7EFE0]"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#4E6E35]" />
                <span>Restaurar padrões</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(
                [
                  { key: 'taskComplete', label: 'Tarefa simples (+XP)' },
                  { key: 'deepTaskComplete', label: 'Limpeza profunda (+XP)' },
                  { key: 'customTaskXp', label: 'Tarefa personalizada (+XP)' },
                  { key: 'roomComplete', label: 'Concluir cômodo (+XP)' },
                  { key: 'dailyRoutineComplete', label: 'Rotina diária (+XP)' },
                  { key: 'challengeMissionComplete', label: 'Missão de desafio (+XP)' },
                  { key: 'thirtyDayChallenge', label: 'Desafio 30 dias (+XP)' },
                ] as const
              ).map((field) => (
                <div
                  key={field.key}
                  className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-3"
                >
                  <label className="block text-xs font-bold text-[#556352] mb-1">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={state.gamificationSettings.xp[field.key]}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      const nextXp = {
                        ...state.gamificationSettings.xp,
                        [field.key]: val,
                      };
                      updateSettings({
                        ...state.gamificationSettings,
                        xp: nextXp,
                      });
                      
                    }}
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E8DFD1] text-sm font-extrabold tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Anti-Abuse Caps & Global Animations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-3">
              <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#4E6E35]" />
                <span>Proteções Anti-Abuso (Limites Diários)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-3">
                  <label className="block text-[11px] font-bold text-[#556352] mb-1">
                    Teto XP tarefas/dia
                  </label>
                  <input
                    type="number"
                    min={20}
                    step={10}
                    value={state.gamificationSettings.dailyTaskXpCap}
                    onChange={(e) =>
                      updateSettings({
                        ...state.gamificationSettings,
                        dailyTaskXpCap: Math.max(20, Number(e.target.value)),
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E8DFD1] text-sm font-extrabold tabular-nums"
                  />
                </div>
                <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-3">
                  <label className="block text-[11px] font-bold text-[#556352] mb-1">
                    Máx. customizadas/dia
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={state.gamificationSettings.customTaskDailyMaxCount}
                    onChange={(e) =>
                      updateSettings({
                        ...state.gamificationSettings,
                        customTaskDailyMaxCount: Math.max(1, Number(e.target.value)),
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E8DFD1] text-sm font-extrabold tabular-nums"
                  />
                </div>
                <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-3">
                  <label className="block text-[11px] font-bold text-[#556352] mb-1">
                    Teto XP ranking/dia
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={50}
                    value={state.gamificationSettings.dailyCompetitiveXpCap}
                    onChange={(e) =>
                      updateSettings({
                        ...state.gamificationSettings,
                        dailyCompetitiveXpCap: Math.max(100, Number(e.target.value)),
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E8DFD1] text-sm font-extrabold tabular-nums"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#E7EFE0] border border-[#DCE6D2] px-4 py-3 text-xs font-bold text-[#243924] cursor-pointer">
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#4E6E35]" />
                  <span>Animações de celebração ativas globalmente</span>
                </span>
                <input
                  type="checkbox"
                  checked={state.gamificationSettings.animationsEnabled}
                  onChange={(e) =>
                    updateSettings({
                      ...state.gamificationSettings,
                      animationsEnabled: e.target.checked,
                    })
                  }
                  className="accent-[#4E6E35]"
                />
              </label>
            </div>

            {/* CasaCoins Rewards */}
            <div className="rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] p-5 space-y-3">
              <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#D98A4E]" />
                <span>Recompensas CasaCoins</span>
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { key: 'dailyRoutine', label: 'Rotina diária' },
                    { key: 'weeklyChallenge', label: 'Desafio semanal / curto' },
                    { key: 'monthlyChallenge', label: 'Desafio 30 dias' },
                    { key: 'levelUp', label: 'Subir de nível' },
                  ] as const
                ).map((cField) => (
                  <div
                    key={cField.key}
                    className="rounded-2xl bg-[#FFFDF9] border border-[#EED6BA] p-3"
                  >
                    <label className="block text-[11px] font-bold text-[#6B4A2B] mb-1">
                      {cField.label}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={state.gamificationSettings.coins[cField.key]}
                      onChange={(e) =>
                        updateSettings({
                          ...state.gamificationSettings,
                          coins: {
                            ...state.gamificationSettings.coins,
                            [cField.key]: Math.max(0, Number(e.target.value)),
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-extrabold tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Streak Milestones XP */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#D98A4E]" />
              <span>Marcos de Sequência (Bônus de XP)</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {STREAK_MILESTONE_DAYS.map((dayCount) => (
                <div
                  key={dayCount}
                  className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-2.5"
                >
                  <label className="block text-[11px] font-extrabold text-[#4E6E35] mb-1 tabular-nums">
                    {dayCount} dias
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={state.gamificationSettings.streakMilestones[dayCount] ?? 0}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      const nextMilestones = {
                        ...state.gamificationSettings.streakMilestones,
                        [dayCount]: val,
                      };
                      const nextXp =
                        dayCount === 7
                          ? { ...state.gamificationSettings.xp, sevenDayStreak: val }
                          : state.gamificationSettings.xp;
                      updateSettings({
                        ...state.gamificationSettings,
                        xp: nextXp,
                        streakMilestones: nextMilestones,
                      });
                      
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-extrabold tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Level Thresholds & Titles */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#D98A4E]" />
                <span>Tabela Permanente de Níveis (1–12 e além)</span>
              </h3>
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-bold text-[#556352]">
                  Incremento após nível 12 (XP):
                </label>
                <input
                  type="number"
                  min={500}
                  step={250}
                  value={state.gamificationSettings.levelBeyond12Step}
                  onChange={(e) =>
                    updateSettings({
                      ...state.gamificationSettings,
                      levelBeyond12Step: Math.max(500, Number(e.target.value)),
                    })
                  }
                  className="w-24 px-2.5 py-1 rounded-xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-extrabold tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {state.gamificationSettings.levelDefinitions.map((def, idx) => (
                <div
                  key={def.level}
                  className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#4E6E35]">
                      Nível {def.level}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      disabled={def.level === 1}
                      value={def.minXp}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value));
                        const updated = state.gamificationSettings.levelDefinitions.map(
                          (item, i) => (i === idx ? { ...item, minXp: val } : item)
                        );
                        updateSettings({
                          ...state.gamificationSettings,
                          levelDefinitions: updated,
                        });
                      }}
                      className="w-24 px-2.5 py-1 rounded-xl bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-extrabold tabular-nums disabled:opacity-60"
                    />
                  </div>
                  <input
                    type="text"
                    value={def.customTitle ?? ''}
                    placeholder={t(state.user.market, def.titleKey)}
                    onChange={(e) => {
                      const val = e.target.value;
                      const updated = state.gamificationSettings.levelDefinitions.map(
                        (item, i) =>
                          i === idx
                            ? { ...item, customTitle: val.trim() ? val : undefined }
                            : item
                      );
                      updateSettings({
                        ...state.gamificationSettings,
                        levelDefinitions: updated,
                      });
                    }}
                    className="w-full px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-semibold"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

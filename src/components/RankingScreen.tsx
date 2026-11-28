import React, {useEffect, useState} from 'react';
import {Award, Bot, Info, Sprout, Trophy, X} from 'lucide-react';
import {formatXp, t} from '../core/i18n';
import {LEAGUE_ORDER, evaluateWeeklyLeagueOutcome} from '../core/gamification';
import type {LeaderboardEntry, LeagueTier, MarketSlug} from '../core/types';
import {CountryFlag} from './CasaLeveLogo';
import {HeroBanner} from './HeroBanner';

interface RankingScreenProps {
  market: MarketSlug;
  currentLeague: LeagueTier;
  standingsByLeagueAndScope: (
    league: LeagueTier,
    scope: 'weekly' | 'monthly' | 'national' | 'global' | 'family'
  ) => LeaderboardEntry[];
  virtualParticipantsEnabled: boolean;
  publicRanking: boolean;
  demoMode: boolean;
}

export const RankingScreen: React.FC<RankingScreenProps> = ({
  market,
  currentLeague,
  standingsByLeagueAndScope,
  virtualParticipantsEnabled, publicRanking, demoMode,
}) => {
  const [selectedLeague, setSelectedLeague] = useState<LeagueTier>(currentLeague);
  const [scope, setScope] = useState<'weekly' | 'monthly' | 'national' | 'global' | 'family'>(
    'weekly'
  );
  const [rulesOpen, setRulesOpen] = useState(false);
  useEffect(() => setSelectedLeague(currentLeague), [currentLeague]);

  const rows = standingsByLeagueAndScope(selectedLeague, scope);
  const userIndex = rows.findIndex((r) => r.isCurrentUser);
  const userRank = userIndex >= 0 ? userIndex + 1 : 0;
  const outcome = evaluateWeeklyLeagueOutcome(userRank, rows.length, selectedLeague);

  const leagueColors: Record<LeagueTier, string> = {
    bronze: 'text-[#B56A36]',
    silver: 'text-[#7B8794]',
    gold: 'text-[#D39B2E]',
    platinum: 'text-[#4F858A]',
    diamond: 'text-[#4C7BD9]',
    master: 'text-[#4E6E35]',
  };

  return (
    <div className="space-y-4">
      <HeroBanner
        title={
          <span className="inline-flex items-center gap-2">
            <Trophy className="w-7 h-7 text-[#D98A4E]" />
            {t(market, 'ranking.title')}
          </span>
        }
        subtitle={t(market, 'ranking.subtitle')}
      />

      <div className="rounded-2xl bg-[#FBEAD6] border border-[#EED6BA] px-4 py-3 text-xs text-[#6B4A2B] space-y-1">
        <p className="font-extrabold">{t(market, demoMode ? 'ranking.demoTitle' : 'ranking.practiceTitle')}</p>
        <p>{t(market, 'ranking.localNotice')}</p>
        {!publicRanking && <p>{t(market,'ranking.privateNotice')}</p>}
      </div>
      {/* League Tabs matching Image 4 */}
      {scope === 'weekly' && (
      <div className="flex items-center gap-1.5 overflow-x-auto bg-[#FFFDF9] border border-[#E8DFD1] rounded-full p-1.5">
        {LEAGUE_ORDER.map((tier) => {
          const active = tier === selectedLeague;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedLeague(tier)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                active ? 'bg-[#4E6E35] text-white shadow-xs' : 'text-[#4A5847] hover:bg-[#FAF5ED]'
              }`}
            >
              <Award className={`w-4 h-4 ${active ? 'text-[#FBEAD6]' : leagueColors[tier]}`} />
              <span>{t(market, `league.${tier}`)}</span>
            </button>
          );
        })}
      </div>

      )}
      {/* Scope Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['weekly', 'monthly', 'national', 'global', 'family'] as const).map((sc) => (
          <button
            key={sc}
            type="button"
            onClick={() => setScope(sc)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
              scope === sc
                ? 'bg-[#DCE8CE] text-[#243924] border border-[#4E6E35]/40'
                : 'bg-[#FFFDF9] border border-[#E8DFD1] text-[#556352]'
            }`}
          >
            {t(market, `ranking.scope.${sc}`)}
          </button>
        ))}
      </div>

      {/* League Info Bar matching Image 4 */}
      {scope === 'weekly' && (
      <div className="rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#FFFDF9] border border-[#DCE6D2] flex items-center justify-center shrink-0">
            <Award className={`w-5 h-5 ${leagueColors[selectedLeague]}`} />
          </div>
          <div>
            <p className="font-display text-base font-extrabold text-[#243924]">
              {t(market, 'ranking.currentLeague', { league: t(market, `league.${selectedLeague}`) })}
            </p>
            <p className="text-xs text-[#556352]">
              {userRank === 0 ? t(market,'ranking.notInLeague') : t(market, `ranking.zone.${outcome.action}`, {league:t(market,`league.${outcome.nextLeague}`)})}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setRulesOpen(true)}
          aria-label={t(market,'ranking.rulesTitle')}
          className="w-9 h-9 rounded-full bg-[#FFFDF9] flex items-center justify-center text-[#4E6E35]"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      )}
      {scope === 'family' && <p className="text-xs text-[#556352]">{t(market,'ranking.familyPending')}</p>}
      {/* Leaderboard List matching Image 4 */}
      <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] overflow-hidden shadow-xs">
        <div className="grid grid-cols-12 px-4 py-3 text-[11px] font-bold text-[#7A8475] border-b border-[#EFE7DA]">
          <span className="col-span-2 sm:col-span-1">{t(market, 'ranking.colRank')}</span>
          <span className="col-span-6 sm:col-span-8">{t(market, 'ranking.colParticipant')}</span>
          <span className="col-span-4 sm:col-span-3 text-right">
            {scope === 'monthly' ? t(market, 'ranking.colXpMonthly') : t(market, 'ranking.colXp')}
          </span>
        </div>

        <div className="divide-y divide-[#F2ECE0]">
          {rows.length === 0 && <p className="p-5 text-sm text-[#556352]">{t(market,'ranking.empty')}</p>}
          {rows.map((entry, idx) => {
            const rank = idx + 1;
            const xpValue = scope === 'monthly' ? entry.monthlyXp : entry.weeklyXp;
            return (
              <div
                key={entry.id}
                className={`grid grid-cols-12 items-center px-4 py-3 transition-colors ${
                  entry.isCurrentUser ? 'bg-[#DCE8CE]/75' : ''
                }`}
              >
                <div className="col-span-2 sm:col-span-1 flex items-center">
                  {rank <= 3 ? (
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-display text-xs font-extrabold border ${
                        rank === 1
                          ? 'bg-[#FDF0D5] border-[#E0B55E] text-[#8E5F10]'
                          : rank === 2
                          ? 'bg-[#EFF2F5] border-[#B6C0CC] text-[#4E5A68]'
                          : 'bg-[#FBEAD6] border-[#D99D6B] text-[#8C4A1B]'
                      }`}
                    >
                      {rank}
                    </span>
                  ) : (
                    <span className="text-sm font-bold text-[#6B7666] pl-2 tabular-nums">
                      {rank}
                    </span>
                  )}
                </div>

                <div className="col-span-6 sm:col-span-8 flex items-center gap-3 min-w-0">
                  {entry.avatarUrl ? (
                    <img
                      src={entry.avatarUrl}
                      alt={entry.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-[#E8DFD1] shrink-0"
                    />
                  ) : (
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold text-[#243924] shrink-0 border border-[#E8DFD1]"
                      style={{ backgroundColor: entry.avatarColor }}
                    >
                      {entry.virtualLabel === 'bot' ? (
                        <Bot className="w-4 h-4 text-[#4E6E35]" />
                      ) : entry.isVirtual ? (
                        <Sprout className="w-4 h-4 text-[#4E6E35]" />
                      ) : (
                        entry.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <CountryFlag market={entry.country} className="w-4 h-2.5 rounded-[2px]" />
                      <span className="text-sm font-extrabold text-[#243924] truncate">
                        {entry.name} {entry.isCurrentUser ? t(market, 'ranking.you') : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-semibold text-[#6B7666] tabular-nums">
                        {t(market, 'common.levelLabel', { level: entry.level })}
                      </span>
                      {entry.isCurrentUser && (
                        <span className="px-2 py-0.5 rounded-full bg-[#4E6E35] text-white text-[10px] font-bold">
                          {t(market, 'ranking.yourProfile')}
                        </span>
                      )}
                      {entry.isVirtual && (
                        <span className="px-2 py-0.5 rounded-full bg-[#E7EFE0] text-[#4E6E35] text-[10px] font-bold">
                          {entry.virtualLabel === 'bot'
                            ? t(market, 'ranking.virtualBot')
                            : t(market, 'ranking.virtualDemo')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-span-4 sm:col-span-3 text-right">
                  <span className="font-display text-sm font-extrabold text-[#243924] tabular-nums whitespace-nowrap">
                    {formatXp(xpValue, market)} XP
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Transparency Banner matching Image 4 */}
      <div className="rounded-2xl bg-[#FBEAD6] border border-[#EED6BA] px-4 py-3 flex items-center gap-3 text-xs font-bold text-[#6B4A2B]">
        <Info className="w-4 h-4 text-[#D98A4E] shrink-0" />
        <span>
          {t(market, scope === 'family' ? 'ranking.familyPending' : virtualParticipantsEnabled ? 'ranking.virtualPracticeNotice' : 'ranking.virtualDisabledNotice')}
        </span>
      </div>

      {rulesOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#243924]">
                {t(market,'ranking.rulesTitle')}
              </h3>
              <button
                type="button"
                onClick={() => setRulesOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                aria-label={t(market,'ranking.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="text-xs text-[#4A5847] space-y-2 leading-relaxed">
              {['group','promotion','cap','virtual'].map(rule => <li key={rule}>· {t(market,`ranking.rules.${rule}`)}</li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

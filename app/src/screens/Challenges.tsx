import { useT } from '../i18n';
import { useEffect, useState } from 'react';
import {
  buy, challengeProgress, claimChallenge, dailyChallenges, levelInfo, SHOP, STREAK_REWARDS, TROPHIES, trophyProgress, usePlayer,
  weeklyChallenge, type ChallengeDef,
} from '../state/rewards';
import { Wallet } from '../components/Wallet';
import { rewardText } from '../components/Celebrations';

function useCountdown(weekly: boolean) {
  const { t } = useT();
  const calc = () => {
    const now = new Date(), end = new Date(now);
    end.setHours(24, 0, 0, 0);
    if (weekly) end.setDate(end.getDate() + ((7 - now.getDay()) % 7));
    const m = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 60000));
    const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
    const [D, H, M] = [t('time.d'), t('time.h'), t('time.m')];
    return d > 0 ? `${d}${D} ${h}${H}` : `${h}${H} ${m % 60}${M}`;
  };
  const [v, setT] = useState(calc);
  useEffect(() => { setT(calc()); const i = setInterval(() => setT(calc()), 30000); return () => clearInterval(i); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);
  return v;
}

function ChallengeCard({ c, weekly }: { c: ChallengeDef; weekly?: boolean }) {
  const { t } = useT();
  usePlayer();
  const { value, claimed } = challengeProgress(c, !!weekly);
  const done = value >= c.target;
  return (
    <div className={`challenge ${weekly ? 'weekly' : ''} ${done && !claimed ? 'ready' : ''} ${claimed ? 'claimed' : ''}`}>
      <div className="challenge-main">
        <b>{t(c.title)}</b>
        <div className="challenge-bar"><div style={{ width: `${(value / c.target) * 100}%` }} /></div>
        <small>{value} / {c.target} · {rewardText(c.reward)}</small>
      </div>
      {claimed ? <span className="challenge-done">✓</span>
        : <button className="btn btn-primary btn-sm" disabled={!done} onClick={() => claimChallenge(c, !!weekly)}>{done ? t('ch.claim') : `${Math.floor((value / c.target) * 100)}%`}</button>}
    </div>
  );
}

export function Challenges() {
  const { t } = useT();
  const p = usePlayer();
  const lv = levelInfo(p.xp);
  const dayLeft = useCountdown(false), weekLeft = useCountdown(true);
  const streakIdx = (Math.max(1, p.streak) - 1) % 7;
  const unlocked = Object.keys(p.trophies).length;

  return (
    <div className="screen-scroll">
      <header className="page-head row-head"><h1>{t('ch.title')}</h1><Wallet /></header>

      <div className="level-card">
        <div className="level-badge">{lv.level}</div>
        <div className="level-info">
          <b>{t('ch.level', { level: lv.level })}</b>
          <div className="level-bar"><div style={{ width: `${(lv.into / lv.need) * 100}%` }} /></div>
          <small>{t('ch.xpNext', { into: lv.into, need: lv.need })}</small>
        </div>
      </div>

      <div className="streak-card">
        <div className="flame">🔥</div>
        <div className="streak-info">
          <b>{t('ch.streak', { count: p.streak })}</b>
          <div className="streak-dots">{STREAK_REWARDS.map((_, i) => <i key={i} className={i <= streakIdx ? 'on' : ''} />)}</div>
        </div>
      </div>

      <div className="section-row"><div className="section-title">{t('ch.today')}</div><span className="timer">⏱ {dayLeft}</span></div>
      <div className="challenges">{dailyChallenges().map((c) => <ChallengeCard key={c.id} c={c} />)}</div>

      <div className="section-row"><div className="section-title">{t('ch.week')}</div><span className="timer">⏱ {weekLeft}</span></div>
      <ChallengeCard c={weeklyChallenge()} weekly />

      <div className="section-row"><div className="section-title">{t('ch.shop')}</div></div>
      <div className="shop">
        {SHOP.map((it) => (
          <button key={it.id} className="shop-item" disabled={p.coins < it.price} onClick={() => buy(it)}>
            <span className="shop-icon">💡</span>
            <b>{t('ch.hints', { count: it.hints })}</b>
            <span className="price">🪙 {it.price}</span>
          </button>
        ))}
      </div>

      <div className="section-row"><div className="section-title">{t('ch.trophies')}</div><span className="timer">{unlocked}/{TROPHIES.length}</span></div>
      <div className="trophies">
        {TROPHIES.map((tr) => {
          const got = !!p.trophies[tr.id];
          const prog = trophyProgress(tr);
          return (
            <div key={tr.id} className={`trophy ${got ? 'got' : ''}`}>
              <div className="trophy-icon">{tr.icon}</div>
              <b>{t(tr.title)}</b>
              <small>{got ? t(tr.desc) : `${prog}/${tr.target}`}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}

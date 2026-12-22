import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence } from 'framer-motion';
import { applyTheme, persistTheme, readStoredTheme } from './utils/theme';
import type { Theme } from './utils/theme';
import { useGame, defaultState, parseSave } from './game/useGame';
import { ascensionRequirement, rebirthRequirement } from './game/calc';
import logo from './assets/logo.png';
import { Icon } from './components/Icon';
import './dashboard.css';
import type { GlobalData, PlayerProfile } from './game/profiles';
import type { GameState } from './game/types';
import { buildLeaderboardEntry, makeProfile } from './game/profiles';
import { loadGlobal, saveGlobal, saveGlobalSync, quitApp } from './game/storage';
import { useLeaderboard } from './game/useLeaderboard';
import type { LiveBoard } from './game/useLeaderboard';
import { ResourceBar } from './components/ResourceBar';
import { ClickerArea } from './components/ClickerArea';
import { UpgradesPanel } from './components/UpgradesPanel';
import { PetsPanel } from './components/PetsPanel';
import { WorldsPanel } from './components/WorldsPanel';
import { RebirthPanel } from './components/RebirthPanel';
import { BoostsPanel } from './components/BoostsPanel';
import { AscensionPanel } from './components/AscensionPanel';
import { AchievementsPanel } from './components/AchievementsPanel';
import { HatchModal, OfflineModal, Toasts } from './components/Modals';
import { StoreModal } from './components/StoreModal';
import { ProfileModal } from './components/ProfileModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { AboutModal } from './components/AboutModal';

const TABS = [
  { id: 'shop', label: 'Upgrades' }, { id: 'pets', label: 'Pets' },
  { id: 'worlds', label: 'Worlds' }, { id: 'boosts', label: 'Boosts' },
  { id: 'rebirth', label: 'Rebirth' }, { id: 'ascend', label: 'Ascend' },
  { id: 'goals', label: 'Goals' },
] as const;

type TabId = (typeof TABS)[number]['id'];

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<unknown> };
};

export default function App() {
  const [global, setGlobal] = useState<GlobalData | null>(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Dark <-> light. When the browser supports the View Transitions API the
  // new theme is revealed as a circular wave expanding from the toggle
  // button; otherwise it swaps instantly. Reduced-motion always swaps.
  const toggleTheme = useCallback((x: number, y: number) => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const commit = () => {
      flushSync(() => setTheme(next));
      applyTheme(next);
      persistTheme(next);
    };
    const vtd = document as ViewTransitionDocument;
    const reduce = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof vtd.startViewTransition !== 'function') {
      commit();
      return;
    }
    const root = document.documentElement;
    const radius = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)));
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-r', `${radius}px`);
    const transition = vtd.startViewTransition(commit);
    transition.finished.catch(() => {});
  }, [theme]);

  useEffect(() => {
    let alive = true;
    loadGlobal().then((g) => {
      if (!alive) return;
      const ensured = g.currentProfileId ? g : null;
      if (!ensured && g.profiles.length > 0) {
        // Logged out / orphaned current id: show the profile picker instead of
        // silently overwriting the existing profiles with a new default one.
        setGlobal(g);
        return;
      }
      if (!ensured) {
        // Fresh install or corrupted: auto-create a default profile
        const startProfile = makeProfile('Noob');
        const fresh: GlobalData = {
          ...g,
          profiles: [startProfile],
          currentProfileId: startProfile.id,
          saves: { ...g.saves, [startProfile.id]: defaultState() },
          leaderboard: { ...g.leaderboard, [startProfile.id]: buildLeaderboardEntry(startProfile, defaultState()) },
        };
        void saveGlobal(fresh).then(() => setGlobal(fresh));
        return;
      }
      // Legacy cleanup: remove old profiles pointing to missing saves, and drop
      // their orphaned saves/leaderboard rows along with them.
      const kept = ensured.profiles.filter((p) => ensured.saves[p.id] || p.id === ensured.currentProfileId);
      if (kept.length !== ensured.profiles.length) {
        const ids = new Set(kept.map((p) => p.id));
        const saves = Object.fromEntries(Object.entries(ensured.saves).filter(([id]) => ids.has(id)));
        const leaderboard = Object.fromEntries(Object.entries(ensured.leaderboard).filter(([id]) => ids.has(id)));
        const cleaned: GlobalData = { ...ensured, profiles: kept, saves, leaderboard };
        void saveGlobal(cleaned);
        setGlobal(cleaned);
        return;
      }
      setGlobal(ensured);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Every mutation goes through here. The ref is the synchronous source of
  // truth (so a burst of updates can't double-apply against a stale snapshot)
  // and the resulting snapshot is persisted immediately — before the next
  // React render. Mutations also keep firing while the profile picker is up,
  // which is exactly how logout/profile switches reach the disk.
  const globalRef = useRef<GlobalData | null>(null);
  const applyMutation = useCallback((fn: (g: GlobalData) => GlobalData, sync: boolean) => {
    const prev = globalRef.current;
    if (!prev) return;
    const next = fn(prev);
    globalRef.current = next;
    setGlobal(next);
    if (sync) saveGlobalSync(next);
    else void saveGlobal(next);
  }, []);
  const mutate = useCallback((fn: (g: GlobalData) => GlobalData) => applyMutation(fn, false), [applyMutation]);
  const mutateSync = useCallback((fn: (g: GlobalData) => GlobalData) => applyMutation(fn, true), [applyMutation]);

  // Adopt every snapshot that arrives outside mutate (initial load, profile
  // creation, cleanup) into the ref as well. Done during render so the ref is
  // already current when child effects (autosave flushes) run.
  globalRef.current = global;

  const handleSelectProfile = useCallback((id: string) => {
    mutate((g) => ({ ...g, currentProfileId: id }));
  }, [mutate]);

  const handleLogout = useCallback(() => {
    mutate((g) => ({ ...g, currentProfileId: null }));
  }, [mutate]);

  const handleExit = useCallback(() => {
    void quitApp();
  }, []);

  const handleCreateProfile = useCallback((name: string) => {
    mutate((g) => {
      const profile = makeProfile(name);
      return {
        ...g,
        profiles: [...g.profiles, profile],
        currentProfileId: profile.id,
        saves: { ...g.saves, [profile.id]: defaultState() },
        leaderboard: { ...g.leaderboard, [profile.id]: buildLeaderboardEntry(profile, defaultState()) },
      };
    });
  }, [mutate]);

  const localEntries = useMemo(
    () => Object.values(global?.leaderboard ?? {}),
    [global?.leaderboard],
  );

  const board = useLeaderboard(
    localEntries,
    useCallback(() => {
      if (!global?.currentProfileId) return null;
      const p = global.profiles.find((x) => x.id === global.currentProfileId) ?? null;
      const s = global.saves[global.currentProfileId];
      return p && s ? buildLeaderboardEntry(p, s) : null;
    }, [global]),
  );

  const leaderboardModal = (muted: boolean) =>
    leaderboardOpen ? (
      <LeaderboardModal
        entries={board.entries}
        currentProfileId={global?.currentProfileId ?? null}
        status={board.status}
        lastSync={board.lastSync}
        onRefresh={board.refresh}
        onClose={() => setLeaderboardOpen(false)}
        muted={muted}
      />
    ) : null;

  if (!global) {
    return (
      <div className="app-boot grid h-[100dvh] place-items-center">
        <div className="app-boot-inner">
          <span className="app-boot-mark">
            <img src={logo} alt="" width={256} height={256} draggable={false} />
          </span>
          <div className="app-boot-title">Block Clicker</div>
          <div className="app-boot-hint">Loading world…</div>
        </div>
      </div>
    );
  }

  const current = global.profiles.find((p) => p.id === global.currentProfileId) ?? null;

  if (!current) {
    return (
      <>
        <ProfileModal
          profiles={global.profiles}
          currentProfileId={global.currentProfileId}
          onSelect={handleSelectProfile}
          onCreate={handleCreateProfile}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          muted={false}
        />
        {leaderboardModal(false)}
      </>
    );
  }

  return (
    <GameRoot
      key={current.id}
      profile={current}
      global={global}
      board={board}
      theme={theme}
      onToggleTheme={toggleTheme}
      onMutate={mutate}
      onMutateSync={mutateSync}
      leaderboardOpen={leaderboardOpen}
      onOpenLeaderboard={() => setLeaderboardOpen(true)}
      onCloseLeaderboard={() => setLeaderboardOpen(false)}
      onSwitchProfile={handleLogout}
      onLogout={handleLogout}
      onExit={handleExit}
    />
  );
}

function GameRoot({
  profile,
  global,
  board,
  theme,
  onToggleTheme,
  onMutate,
  onMutateSync,
  leaderboardOpen,
  onOpenLeaderboard,
  onCloseLeaderboard,
  onSwitchProfile,
  onLogout,
  onExit,
}: {
  profile: PlayerProfile;
  global: GlobalData;
  board: LiveBoard;
  theme: Theme;
  onToggleTheme: (x: number, y: number) => void;
  onMutate: (fn: (g: GlobalData) => GlobalData) => void;
  onMutateSync: (fn: (g: GlobalData) => GlobalData) => void;
  leaderboardOpen: boolean;
  onOpenLeaderboard: () => void;
  onCloseLeaderboard: () => void;
  onSwitchProfile: () => void;
  onLogout: () => void;
  onExit: () => void;
}) {
  const saveState = useCallback((s: GameState, sync: boolean) => {
    const apply = (g: GlobalData): GlobalData => {
      const entry = buildLeaderboardEntry(profile, s);
      return {
        ...g,
        saves: { ...g.saves, [profile.id]: s },
        leaderboard: { ...g.leaderboard, [profile.id]: entry },
        profiles: g.profiles.map((p) =>
          p.id === profile.id ? { ...p, lastPlayed: Date.now(), playtimeSec: s.playtimeSec } : p,
        ),
      };
    };
    (sync ? onMutateSync : onMutate)(apply);
  }, [onMutate, onMutateSync, profile]);
  const api = useGame({
    profileId: profile.id,
    initialSave: parseSave(global.saves[profile.id]),
    onSave: useCallback((s: GameState) => saveState(s, false), [saveState]),
    onSaveSync: useCallback((s: GameState) => saveState(s, true), [saveState]),
  });

  const { state, derived, hatchQueue, toasts } = api;
  const [tab, setTab] = useState<TabId>('shop');
  const [storeOpen, setStoreOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  // Nav beacons: light up tabs that have something ready right now.
  const navReady: Partial<Record<TabId, boolean>> = {
    rebirth: state.coins.gte(rebirthRequirement(state.rebirths)),
    ascend: state.coins.gte(ascensionRequirement(state.ascensions)),
    boosts: derived.activeBoosts.length > 0,
  };
  const onMine = useCallback((amount: number) => api.actions.click(amount), [api.actions.click]);
  const onOpenStore = useCallback(() => setStoreOpen(true), []);
  const onOpenAbout = useCallback(() => setAboutOpen(true), []);
  const flushAndExit = useCallback(() => {
    // Blocking flush so the final snapshot is on disk before the window closes.
    api.actions.saveNowSync();
    onExit();
  }, [api.actions, onExit]);
  const selectTab = (next: TabId) => {
    setTab(next);
    if (window.matchMedia('(max-width: 800px)').matches) {
      document.getElementById('game-management')?.scrollIntoView({ block: 'start' });
    }
  };

  return (
    <div className="game-shell">
      <div className="ambient-orbs" aria-hidden="true"><i /><i /><i /></div>
      <div className="game-layout">
        <ResourceBar
          state={state}
          derived={derived}
          playerName={profile.name}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onToggleMute={api.actions.toggleMute}
          onReset={api.actions.hardReset}
          onOpenStore={onOpenStore}
          onOpenLeaderboard={onOpenLeaderboard}
          onOpenAbout={onOpenAbout}
          onSwitchProfile={onSwitchProfile}
          onLogout={onLogout}
          onExit={flushAndExit}
        />

        <main className="dashboard-grid">
          <nav className="dashboard-nav" aria-label="Game sections">
            <span className="dash-eyebrow nav-label">PLAY</span>
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                title={navReady[id] ? `${label} — ready!` : label}
                className="dashboard-nav-button"
                aria-pressed={tab === id}
                aria-controls="game-management"
                onClick={() => selectTab(id)}
              >
                <span className="nav-icon">
                  <Icon name={id} size={18} />
                  {navReady[id] && <i className="nav-beacon" aria-hidden="true" />}
                </span>
                <span>{label}</span>
              </button>
            ))}
            <div className="nav-footer"><Icon name="cube" size={15} /> Idle simulator</div>
          </nav>

          <ClickerArea
            state={state}
            derived={derived}
            onCoin={onMine}
            muted={state.muted}
            onUnlockAuto={api.actions.unlockAuto}
            onToggleAuto={api.actions.toggleAuto}
            onUpgradeAutoSpeed={api.actions.upgradeAutoSpeed}
          />

          <aside id="game-management" className="management-panel" aria-label={TABS.find((t) => t.id === tab)?.label}>
            {tab === 'shop' && <UpgradesPanel api={api} />}
            {tab === 'pets' && <PetsPanel api={api} />}
            {tab === 'worlds' && <WorldsPanel api={api} />}
            {tab === 'boosts' && <BoostsPanel api={api} />}
            {tab === 'rebirth' && <RebirthPanel api={api} />}
            {tab === 'ascend' && <AscensionPanel api={api} />}
            {tab === 'goals' && <AchievementsPanel api={api} />}
          </aside>
        </main>
      </div>

      <AnimatePresence>
        {hatchQueue.length > 0 && (
          <HatchModal queue={hatchQueue} onPop={api.actions.popHatch} muted={state.muted} />
        )}
      </AnimatePresence>

      {state.offlineGain.gt(0) && (
        <OfflineModal gain={state.offlineGain} onClaim={api.actions.claimOffline} muted={state.muted} />
      )}

      <StoreModal open={storeOpen} onClose={() => setStoreOpen(false)} api={api} />

      <AnimatePresence>
        {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} muted={state.muted} />}
      </AnimatePresence>

      {leaderboardOpen && (
        <LeaderboardModal
          entries={board.entries}
          currentProfileId={profile.id}
          status={board.status}
          lastSync={board.lastSync}
          onRefresh={board.refresh}
          onClose={onCloseLeaderboard}
          muted={state.muted}
        />
      )}

      <Toasts toasts={toasts} />
    </div>
  );
}

 

import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

// Shared data for every screen: live answers from the backend, and the guest's
// chosen party. Each screen reads the same API as a real server.
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [tick, setTick] = useState(0);

  // The party the guest is viewing the app as (none until one is picked).
  const [guestParty, setGuestParty] = useState(null);
  // Time passes while the page is open, so seated minutes grow on their own.

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 20_000);

    return () => clearInterval(timer);
  }, []);

  const value = { tick, guestParty, setGuestParty };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

/**
 * Read one backend path; null until it arrives.
 * Asked again every 20 seconds.
 */
export function useGet(path) {
  const { tick } = useApp();
  const [answer, setAnswer] = useState(null);

  useEffect(() => {
    let live = true;

    api.get(path).then((res) => {
      if (live) setAnswer(res);
    });

    return () => {
      live = false;
    };
  }, [path, tick]);

  return answer;
}

/**
 * Tonight's parties, newest first:
 * { partyId, name, covers, state }.
 * Null until it arrives.
 */
export function usePartyList() {
  const answer = useGet('/parties');

  return answer?.status === 200
    ? answer.body.parties
    : null;
}

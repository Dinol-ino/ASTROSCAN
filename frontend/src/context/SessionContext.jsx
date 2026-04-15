import { createContext, useContext, useState } from 'react';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [sessionId, setSessionId] = useState(null);
  const [filePaths, setFilePaths] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [trajectoryResult, setTrajectoryResult] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [authenticityResult, setAuthenticityResult] = useState(null);

  function reset() {
    setSessionId(null);
    setFilePaths([]);
    setCandidates([]);
    setTrajectoryResult(null);
    setExplanation(null);
    setAuthenticityResult(null);
  }

  return (
    <SessionContext.Provider
      value={{
        sessionId, setSessionId,
        filePaths, setFilePaths,
        candidates, setCandidates,
        trajectoryResult, setTrajectoryResult,
        explanation, setExplanation,
        authenticityResult, setAuthenticityResult,
        reset,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}

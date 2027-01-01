import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Lightbulb as LightbulbIcon } from "@mui/icons-material";
import { useKeyboardShortcuts } from "./KeyboardShortcutProvider";
import { DEFAULT_SHORTCUTS } from "./shortcutDefinitions";

const CONFIG = {

  MIN_ACTION_COUNT: 5,

  RECOMMENDATION_COOLDOWN: 60000,

  MAX_RECOMMENDATIONS_PER_SESSION: 5,

  WEIGHTS: {
    FREQUENCY: 0.4,
    RECENCY: 0.3,
    CONTEXT: 0.2,
    TIME_SAVED: 0.1,
  },

  RECENCY_DECAY: 0.9,

  EXCLUDED_ACTIONS: [
    "DELETE_EXPENSE",
    "DELETE_BUDGET",
    "DELETE_ACCOUNT",
    "LOGOUT",
  ],

  MAX_DATA_AGE_DAYS: 30,
};

export function useShortcutRecommendations() {
  const { getBehaviorData, getAllShortcuts, trackAction } =
    useKeyboardShortcuts();

  const [recommendations, setRecommendations] = useState([]);
  const [dismissedRecommendations, setDismissedRecommendations] = useState([]);
  const [acceptedRecommendations, setAcceptedRecommendations] = useState([]);
  const [showRecommendation, setShowRecommendation] = useState(null);

  const lastRecommendationTimeRef = useRef(0);
  const sessionRecommendationCountRef = useRef(0);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("shortcut_recommendations_history");
      if (stored) {
        const parsed = JSON.parse(stored);
        setDismissedRecommendations(parsed.dismissed || []);
        setAcceptedRecommendations(parsed.accepted || []);
      }
    } catch (e) {
      console.warn("Failed to load recommendation history:", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "shortcut_recommendations_history",
        JSON.stringify({
          dismissed: dismissedRecommendations,
          accepted: acceptedRecommendations,
        }),
      );
    } catch (e) {
      console.warn("Failed to save recommendation history:", e);
    }
  }, [dismissedRecommendations, acceptedRecommendations]);

  const calculateScore = useCallback((actionId, behaviorData) => {
    const { actionCounts, lastActions } = behaviorData;

    const count = actionCounts[actionId] || 0;
    if (count < CONFIG.MIN_ACTION_COUNT) return 0;

    const maxCount = Math.max(...Object.values(actionCounts), 1);
    const frequencyScore = count / maxCount;

    const recentActions = lastActions.filter((a) => a.actionId === actionId);
    let recencyScore = 0;
    if (recentActions.length > 0) {
      const mostRecent = recentActions[0];
      const hoursAgo = (Date.now() - mostRecent.timestamp) / (1000 * 60 * 60);
      recencyScore = Math.pow(CONFIG.RECENCY_DECAY, hoursAgo);
    }

    const uiActions = recentActions.filter((a) => a.source === "click").length;
    const shortcutActions = recentActions.filter(
      (a) => a.source === "shortcut",
    ).length;
    const contextScore =
      shortcutActions > 0 ? 0 : uiActions / (uiActions + shortcutActions + 1);

    const shortcut = DEFAULT_SHORTCUTS[actionId];
    let timeSavedScore = 0.5;
    if (shortcut) {
      if (shortcut.priority === "HIGH" || shortcut.priority === "CRITICAL") {
        timeSavedScore = 1.0;
      } else if (shortcut.priority === "LOW") {
        timeSavedScore = 0.3;
      }
    }

    const totalScore =
      CONFIG.WEIGHTS.FREQUENCY * frequencyScore +
      CONFIG.WEIGHTS.RECENCY * recencyScore +
      CONFIG.WEIGHTS.CONTEXT * contextScore +
      CONFIG.WEIGHTS.TIME_SAVED * timeSavedScore;

    return totalScore;
  }, []);

  const generateRecommendations = useCallback(() => {
    const behaviorData = getBehaviorData();
    const currentShortcuts = getAllShortcuts();

    const candidates = [];

    Object.keys(behaviorData.actionCounts).forEach((actionId) => {

      if (CONFIG.EXCLUDED_ACTIONS.includes(actionId)) return;

      if (dismissedRecommendations.includes(actionId)) return;

      if (acceptedRecommendations.includes(actionId)) return;

      const defaultShortcut = DEFAULT_SHORTCUTS[actionId];
      if (!defaultShortcut) return;

      const recentActions = behaviorData.lastActions.filter(
        (a) => a.actionId === actionId,
      );
      const shortcutUsage = recentActions.filter(
        (a) => a.source === "shortcut",
      ).length;

      if (shortcutUsage > recentActions.length * 0.3) return;

      const score = calculateScore(actionId, behaviorData);
      if (score > 0.3) {
        candidates.push({
          actionId,
          score,
          shortcut: defaultShortcut,
        });
      }
    });

    candidates.sort((a, b) => b.score - a.score);
    setRecommendations(candidates.slice(0, 5));

    return candidates.slice(0, 5);
  }, [
    getBehaviorData,
    getAllShortcuts,
    dismissedRecommendations,
    acceptedRecommendations,
    calculateScore,
  ]);

  const showNextRecommendation = useCallback(() => {

    const now = Date.now();
    if (
      now - lastRecommendationTimeRef.current <
      CONFIG.RECOMMENDATION_COOLDOWN
    ) {
      return null;
    }

    if (
      sessionRecommendationCountRef.current >=
      CONFIG.MAX_RECOMMENDATIONS_PER_SESSION
    ) {
      return null;
    }

    const recs = generateRecommendations();
    if (recs.length === 0) return null;

    const topRec = recs[0];
    setShowRecommendation(topRec);
    lastRecommendationTimeRef.current = now;
    sessionRecommendationCountRef.current += 1;

    return topRec;
  }, [generateRecommendations]);

  const acceptRecommendation = useCallback(
    (actionId) => {
      setAcceptedRecommendations((prev) => [...prev, actionId]);
      setRecommendations((prev) => prev.filter((r) => r.actionId !== actionId));
      setShowRecommendation(null);

      trackAction(`RECOMMENDATION_ACCEPTED_${actionId}`, "system");
    },
    [trackAction],
  );

  const dismissRecommendation = useCallback(
    (actionId, permanent = false) => {
      if (permanent) {
        setDismissedRecommendations((prev) => [...prev, actionId]);
      }
      setRecommendations((prev) => prev.filter((r) => r.actionId !== actionId));
      setShowRecommendation(null);

      trackAction(`RECOMMENDATION_DISMISSED_${actionId}`, "system");
    },
    [trackAction],
  );

  const clearHistory = useCallback(() => {
    setDismissedRecommendations([]);
    setAcceptedRecommendations([]);
    setRecommendations([]);
    setShowRecommendation(null);
    localStorage.removeItem("shortcut_recommendations_history");
  }, []);

  return {

    recommendations,
    showRecommendation,

    generateRecommendations,
    showNextRecommendation,
    acceptRecommendation,
    dismissRecommendation,
    clearHistory,

    dismissedRecommendations,
    acceptedRecommendations,
  };
}

export function ShortcutRecommendationToast() {
  const { showRecommendation, acceptRecommendation, dismissRecommendation } =
    useShortcutRecommendations();

  if (!showRecommendation) return null;

  const { actionId, shortcut } = showRecommendation;

  return (
    <div className="shortcut-recommendation-toast">
      <div className="recommendation-content">
        <div className="recommendation-icon">
          <LightbulbIcon sx={{ fontSize: 24 }} />
        </div>
        <div className="recommendation-text">
          <strong>Quick Tip:</strong> You frequently use "{shortcut.description}
          ".
          <br />
          Try the shortcut: <kbd>{shortcut.keys}</kbd>
        </div>
      </div>
      <div className="recommendation-actions">
        <button
          onClick={() => acceptRecommendation(actionId)}
          className="recommendation-btn accept"
        >
          Got it!
        </button>
        <button
          onClick={() => dismissRecommendation(actionId, false)}
          className="recommendation-btn dismiss"
        >
          Later
        </button>
        <button
          onClick={() => dismissRecommendation(actionId, true)}
          className="recommendation-btn never"
        >
          Don't show again
        </button>
      </div>
    </div>
  );
}

export default useShortcutRecommendations;

'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchToken } from '@/lib/api';

const LS_TOKEN = 'pos_access_token';
const LS_EXPIRES = 'pos_token_expires';

export function useToken() {
  const [token, setToken] = useState(null);
  const [expires, setExpires] = useState(null);
  const [secsLeft, setSecsLeft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showRenewModal, setShowRenewModal] = useState(false);
  const countdownRef = useRef(null);
  const renewTimerRef = useRef(null);

  const startCountdown = useCallback((expiresDate) => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      const left = Math.floor((new Date(expiresDate) - Date.now()) / 1000);
      setSecsLeft(left > 0 ? left : 0);
      if (left <= 0) clearInterval(countdownRef.current);
    }, 1000);
    setSecsLeft(Math.floor((new Date(expiresDate) - Date.now()) / 1000));
  }, []);

  const scheduleRenew = useCallback((expiresISO) => {
    if (renewTimerRef.current) clearTimeout(renewTimerRef.current);
    const delay = Math.max(((new Date(expiresISO) - Date.now()) / 1000 - 300) * 1000, 0);
    renewTimerRef.current = setTimeout(() => setShowRenewModal(true), delay);
  }, []);

  const applySession = useCallback((accessToken, expiresISO) => {
    setToken(accessToken);
    setExpires(expiresISO);
    setError(null);
    localStorage.setItem(LS_TOKEN, accessToken);
    localStorage.setItem(LS_EXPIRES, expiresISO);
    startCountdown(expiresISO);
    scheduleRenew(expiresISO);
  }, [startCountdown, scheduleRenew]);

  const doFetchToken = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchToken();
      const expiresISO = new Date(data.expires).toISOString();
      applySession(data.access_token, expiresISO);
      setShowRenewModal(false);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    const saved = localStorage.getItem(LS_TOKEN);
    const savedExpires = localStorage.getItem(LS_EXPIRES);
    if (saved && savedExpires && (new Date(savedExpires) - Date.now()) / 1000 > 30) {
      applySession(saved, savedExpires);
    } else {
      doFetchToken().catch(() => {});
    }
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (renewTimerRef.current) clearTimeout(renewTimerRef.current);
    };
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  const formatCountdown = () => {
    if (secsLeft === null || secsLeft <= 0) return null;
    const h = Math.floor(secsLeft / 3600);
    const m = Math.floor((secsLeft % 3600) / 60);
    const s = secsLeft % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return {
    token,
    expires,
    secsLeft,
    loading,
    error,
    showRenewModal,
    setShowRenewModal,
    refresh: doFetchToken,
    formatCountdown,
    isExpired: secsLeft !== null && secsLeft <= 0,
    isWarning: secsLeft !== null && secsLeft > 0 && secsLeft < 600,
  };
}

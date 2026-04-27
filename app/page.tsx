"use client";

import { useState, useEffect } from "react";

export default function SecurityDashboard() {
  const [distance, setDistance] = useState<number | null>(null);
  const [isAlarmActive, setIsAlarmActive] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  const API_URL = "/api/intrusion";

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Network response was not ok");

        const data = await response.json();

        setDistance(data.distance);
        setIsAlarmActive(data.alarm);
        setIsConnected(true);
      } catch (error) {
        console.error("Failed to connect to API:", error);
        setIsConnected(false);
      }
    };

    fetchStatus();

    // Set up polling every 2 seconds (2000 milliseconds)
    const intervalId = setInterval(fetchStatus, 2000);

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center transition-colors duration-1000 ease-in-out font-sans
      ${isAlarmActive ? "bg-red-950" : "bg-neutral-950"} text-neutral-100 p-6`}
    >
      <div
        className={`relative w-full max-w-sm rounded-3xl p-10 transition-all duration-700 ease-in-out
          ${isAlarmActive
            ? "bg-red-900/20 border border-red-500/30 shadow-[0_0_60px_-15px_rgba(239,68,68,0.3)]"
            : "bg-neutral-900/40 border border-neutral-800/50 shadow-2xl backdrop-blur-xl"
          }`}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-sm font-medium tracking-widest uppercase text-neutral-400">Node 01</h1>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              {isConnected && (
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isAlarmActive ? "bg-red-400" : "bg-emerald-400"}`}></span>
              )}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isConnected ? (isAlarmActive ? "bg-red-500" : "bg-emerald-500") : "bg-neutral-600"}`}></span>
            </span>
            <span className="text-xs font-medium text-neutral-500">
              {isConnected ? "LIVE" : "OFFLINE"}
            </span>
          </div>
        </div>

        {/* Main Value */}
        <div className="flex flex-col items-center justify-center py-8">
          <div className="relative">
            <span className={`text-8xl font-light tracking-tighter tabular-nums transition-colors duration-500 ${isAlarmActive ? "text-red-100" : "text-white"}`}>
              {distance !== null ? distance : "--"}
            </span>
            {distance !== null && (
              <span className="absolute -right-8 bottom-3 text-xl text-neutral-500 font-light">cm</span>
            )}
          </div>
          <p className="text-sm text-neutral-500 mt-6 tracking-wide uppercase">Distance</p>
        </div>

        {/* Status Indicator */}
        <div className="mt-8 pt-6 border-t border-neutral-800/50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-400">System Status</span>
            <span className={`text-sm font-medium tracking-wide ${isAlarmActive ? "text-red-400" : "text-emerald-400"}`}>
              {isAlarmActive ? "BREACHED" : "SECURE"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
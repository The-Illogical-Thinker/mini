export default function Home() {
  "use client";

  import { useState, useEffect } from "react";

  export default function SecurityDashboard() {
    const [distance, setDistance] = useState<number | null>(null);
    const [isAlarmActive, setIsAlarmActive] = useState<boolean>(false);
    const [isConnected, setIsConnected] = useState<boolean>(false);

    // Replace with the IP address printed in your ESP32 Serial Monitor
    const ESP32_URL = "http://192.168.1.50/status";

    useEffect(() => {
      const fetchStatus = async () => {
        try {
          const response = await fetch(ESP32_URL);
          if (!response.ok) throw new Error("Network response was not ok");

          const data = await response.json();

          setDistance(data.distance);
          setIsAlarmActive(data.alarm);
          setIsConnected(true);
        } catch (error) {
          console.error("Failed to connect to ESP32:", error);
          setIsConnected(false);
        }
      };

      // Fetch immediately on load
      fetchStatus();

      // Set up polling every 2 seconds (2000 milliseconds)
      const intervalId = setInterval(fetchStatus, 2000);

      // Cleanup interval on component unmount
      return () => clearInterval(intervalId);
    }, []);

    return (
      <div className={`min-h-screen flex flex-col items-center justify-center transition-colors duration-500 ${isAlarmActive ? "bg-red-900" : "bg-gray-900"} text-white p-6`}>

        <div className="max-w-md w-full bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-700 text-center">
          <h1 className="text-3xl font-bold mb-2">Security Node</h1>

          {/* Connection Status Badge */}
          <div className="flex justify-center items-center gap-2 mb-8">
            <div className={`w-3 h-3 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"}`}></div>
            <span className="text-sm text-gray-400">
              {isConnected ? "Connected via LAN" : "Disconnected"}
            </span>
          </div>

          {/* Distance Display */}
          <div className="mb-8">
            <p className="text-gray-400 text-lg mb-1">Current Distance</p>
            <p className="text-6xl font-mono font-bold">
              {distance !== null ? `${distance}cm` : "--"}
            </p>
          </div>

          {/* Alarm Status Display */}
          <div className={`p-4 rounded-xl border-2 transition-all ${isAlarmActive ? "border-red-500 bg-red-500/20 text-red-400" : "border-green-500 bg-green-500/20 text-green-400"}`}>
            <h2 className="text-2xl font-bold tracking-widest uppercase">
              {isAlarmActive ? "INTRUSION DETECTED" : "SYSTEM SECURE"}
            </h2>
          </div>
        </div>

      </div>
    );
  }
}
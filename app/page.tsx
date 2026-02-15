"use client";
import { useEffect, useState } from "react";

export default function WafDashboard() {
  const [logs, setLogs] = useState([]);

  const loadData = async () => {
    const res = await fetch("http://localhost:8080/api/logs");
    setLogs(await res.json());
  };

  const banIP = async (ip: string, reason: string) => {
    await fetch("http://localhost:8080/api/blacklist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ip, reason }),
    });
    alert(`Banned ${ip}`);
    loadData();
  };

  useEffect(() => {
    loadData();
    const i = setInterval(loadData, 3000);
    return () => clearInterval(i);
  }, []);
  const attackStats = logs.reduce((acc: any, log: any) => {
    acc[log.attackType] = (acc[log.attackType] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-950 text-white p-10 font-sans">
      <h1 className="text-4xl font-black mb-8 text-red-500 border-b border-red-900 pb-4">
        🛡️ THREAT MONITOR
      </h1>
      <div className="flex gap-4 mb-8">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <p className="text-slate-500 text-xs uppercase font-bold">
            Total Attacks
          </p>
          <p className="text-3xl font-mono text-red-500">{logs.length}</p>
        </div>
        {Object.entries(attackStats).map(([type, count]: any) => (
          <div
            key={type}
            className="bg-slate-900 border border-slate-800 p-4 rounded-xl"
          >
            <p className="text-slate-500 text-xs uppercase font-bold">{type}</p>
            <p className="text-3xl font-mono text-white">{count}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4">
        <div className="grid gap-6">
          {logs.map((log: any) => (
            <div
              key={log._id}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl hover:border-red-500/50 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="bg-red-500/10 text-red-500 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">
                    {log.attackType} Detected
                  </span>
                  <h2 className="text-2xl font-mono mt-2">
                    {log.ip === "::1" ? "127.0.0.1 (Localhost)" : log.ip}
                  </h2>
                  <p className="text-slate-500 text-xs">
                    {new Date(log.timestamp).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => banIP(log.ip, log.attackType)}
                  className="bg-red-600 hover:bg-red-500 text-white px-5 py-2 rounded-lg font-bold text-sm transition-transform active:scale-95"
                >
                  BLOCK IP
                </button>
              </div>

              {/* Payload Box */}
              <div className="bg-black/40 rounded-lg p-4 border border-slate-800">
                <p className="text-slate-500 text-[10px] font-bold uppercase mb-2">
                  Request Metadata & Payload
                </p>
                <code className="text-emerald-400 text-xs break-all leading-relaxed">
                  {log.payload}
                </code>
              </div>

              <div className="mt-4 flex gap-4 text-[10px] font-mono text-slate-500">
                <span>
                  METHOD: <span className="text-slate-300">{log.method}</span>
                </span>
                <span>
                  PATH: <span className="text-slate-300">{log.url}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

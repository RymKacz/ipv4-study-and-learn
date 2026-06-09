import { Calculator, CheckCircle2 } from "lucide-react";
import { useMemo, useState } from "react";
import { calculateSubnet } from "../lib/ipv4";

export function CalculatorModule() {
  const [ip, setIp] = useState("192.168.1.10");
  const [mask, setMask] = useState("255.255.255.0");

  const result = useMemo(() => {
    try {
      return { value: calculateSubnet(ip, mask), error: null as string | null };
    } catch (error) {
      return { value: null, error: error instanceof Error ? error.message : "Niepoprawne dane." };
    }
  }, [ip, mask]);

  const rows = result.value
    ? [
        ["Adres sieci", result.value.network],
        ["Broadcast", result.value.broadcast],
        ["Pierwszy host", result.value.firstHost],
        ["Ostatni host", result.value.lastHost],
        ["Liczba hostów", String(result.value.hostCount)],
        ["CIDR", `/${result.value.cidr}`],
      ]
    : [];

  return (
    <div className="space-y-4">
      <section className="panel p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/15 text-blue-200">
            <Calculator size={22} />
          </div>
          <div>
            <p className="kicker">Kalkulator IPv4</p>
            <h1 className="text-3xl font-black text-white">Oblicz parametry podsieci</h1>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-200">IP</span>
            <input className="input font-mono" value={ip} onChange={(event) => setIp(event.target.value)} />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-200">Maska lub CIDR</span>
            <input
              className="input font-mono"
              value={mask}
              onChange={(event) => setMask(event.target.value)}
              placeholder="255.255.255.0 albo /24"
            />
          </label>
        </div>
      </section>

      {result.error && (
        <div className="rounded-lg border border-red-300/20 bg-red-500/10 p-4 text-red-200">
          {result.error}
        </div>
      )}

      {result.value && (
        <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="panel p-5">
            <h2 className="flex items-center gap-2 text-xl font-black text-white">
              <CheckCircle2 className="text-green-300" size={21} />
              Wynik
            </h2>
            <div className="mt-4 grid gap-2">
              {rows.map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-navy-950/50 p-3"
                >
                  <span className="text-sm text-slate-400">{label}</span>
                  <span className="break-all text-right font-mono font-bold text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-5">
            <h2 className="text-xl font-black text-white">Obliczenia krok po kroku</h2>
            <ol className="mt-4 space-y-2 text-sm leading-6 text-slate-300">
              {result.value.steps.map((step) => (
                <li key={step} className="rounded-lg bg-navy-950/50 p-3">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}

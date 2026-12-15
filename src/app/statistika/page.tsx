 "use client";

import Header from "@/components/Header";
import { useCallback, useEffect, useMemo, useState } from "react";
import "./statistika.css";

const DATA_URL = "/api/geojson/jembatan";

const MODEL_3D = [
  { name: "Jembatan Kewek", id: "22" },
  { name: "Jembatan Kleringan", id: "21" },
  { name: "Muja Muju Utara", id: "47" },
  { name: "Muja Muju Selatan", id: "48" },
  { name: "Winong Utara", id: "50" },
  { name: "Winong Selatan", id: "51" },
  { name: "Taman Sari Baru", id: "16" },
  { name: "Sarjito", id: "19" },
  { name: "Pingit", id: "10" },
  { name: "Serangan", id: "14" },
  { name: "Sudirman", id: "20" },
  { name: "Juminahan", id: "24" },
  { name: "Tungkak", id: "29" },
] as const;

const COMPONENTS = [
  { name: "Struktur atas", type: "tipe_sa", condition: "kondisi_sa" },
  { name: "Lapis permukaan", type: "tipe_sl", condition: "kondisi_sl" },
  { name: "Pilar", type: "tipe_p", condition: "kondisi_p" },
  { name: "Abutment", type: "tipe_ab", condition: "kondisi_ab" },
  { name: "Fondasi", type: "tipe_fon", condition: "kondisi_po" },
  { name: "Dinding", type: "tipe_din", condition: "kondisi_di" },
  { name: "Komponen HU", type: "", condition: "kondisi_hu" },
] as const;

type Raw = Record<string, unknown>;
type Bridge = {
  id: string; nama: string; kemantren: string; kelurahan: string; tahun: string;
  status: string; kondisi: string; kemantapan: string;
  panjang: number | null; lebar: number | null; bentang: number | null;
  longitude: number | null; latitude: number | null;
  components: { name: string; type: string; code: string }[];
};
type Tab = "overview" | "structure" | "spatial" | "inventory";

function getText(p: Raw, key: string): string {
  const value = p[key] ?? p[key.toUpperCase()];
  if (value === null || value === undefined || String(value).trim() === "" || String(value).toLowerCase() === "null") return "";
  return String(value).trim();
}
function getNumber(value: unknown): number | null {
  if (value === null || value === undefined || String(value).trim() === "" || String(value).toLowerCase() === "null") return null;
  const n = Number(String(value).trim().replace(",", "."));
  return Number.isFinite(n) ? n : null;
}
function normalize(feature: any, index: number): Bridge {
  const p: Raw = feature.properties ?? {};
  const id = getText(p, "id") || String(feature.id ?? index + 1);
  return {
    id, nama: getText(p, "nama") || `Jembatan ${index + 1}`,
    kemantren: getText(p, "kemantren") || "Belum diisi",
    kelurahan: getText(p, "kelurahan") || "Belum diisi",
    tahun: getText(p, "tahun") || "Belum diisi",
    status: getText(p, "status_op") || "Belum diisi",
    kondisi: getText(p, "kondisi") || "Belum diisi",
    kemantapan: getText(p, "kemantapan") || "Belum diisi",
    panjang: getNumber(p.panjang), lebar: getNumber(p.lebar), bentang: getNumber(p.bentang),
    longitude: getNumber(p.longitude), latitude: getNumber(p.latitude),
    components: COMPONENTS.map(c => ({ name: c.name, type: c.type ? getText(p, c.type) : "", code: getText(p, c.condition) })),
  };
}
function fmt(value: number | null, digits = 1) {
  if (value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: digits }).format(value);
}
function pct(value: number, total: number) { return total ? value / total * 100 : 0; }
function average(values: (number | null)[]) {
  const valid = values.filter((v): v is number => v !== null);
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : null;
}
function median(values: (number | null)[]) {
  const valid = values.filter((v): v is number => v !== null).sort((a, b) => a - b);
  if (!valid.length) return null;
  const m = Math.floor(valid.length / 2);
  return valid.length % 2 ? valid[m] : (valid[m - 1] + valid[m]) / 2;
}
function groupData(values: string[]) {
  const counts = new Map<string, number>();
  values.forEach(v => counts.set(v || "Belum diisi", (counts.get(v || "Belum diisi") ?? 0) + 1));
  return [...counts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
}
function conditionColor(label: string) {
  const v = label.toLowerCase();
  if (v.includes("baik")) return "#16845b";
  if (v.includes("ringan")) return "#eab308";
  if (v.includes("sedang")) return "#3987bb";
  if (v.includes("berat")) return "#e07832";
  if (v.includes("kritis")) return "#bd3f43";
  return "#8295a8";
}

function DonutChart({ data, total }: { data: { label: string; count: number }[]; total: number }) {
  let cursor = 0;
  const stops = data.map(item => {
    const start = pct(cursor, total); cursor += item.count;
    return `${conditionColor(item.label)} ${start}% ${pct(cursor, total)}%`;
  }).join(", ");
  return (
    <div className="st-donut-layout">
      <div className="st-donut" style={{ background: total ? `conic-gradient(${stops})` : "#e8eef4" }}>
        <div><strong>{total}</strong></div>
      </div>
      <div className="st-donut-legend">
        {data.map(item => <div key={item.label}>
          <i style={{ background: conditionColor(item.label) }} />
          <span>{item.label}</span><strong>{item.count}</strong>
          <small>{fmt(pct(item.count, total), 1)}%</small>
        </div>)}
        {!data.length && <p className="st-empty-inline">Belum ada data kondisi.</p>}
      </div>
    </div>
  );
}

export default function StatistikaPage() {
  const [bridges, setBridges] = useState<Bridge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState("");
  const [kemantren, setKemantren] = useState("Semua");
  const [condition, setCondition] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("kondisi");
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const loadData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(DATA_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();
      if (!Array.isArray(json.features)) throw new Error("Format GeoJSON tidak valid.");
      setBridges(json.features.map(normalize));
      setUpdated(new Date().toLocaleString("id-ID"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengambil data GeoJSON.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bridges.filter(b =>
      (kemantren === "Semua" || b.kemantren === kemantren) &&
      (condition === "Semua" || b.kondisi === condition) &&
      (status === "Semua" || b.status === status) &&
      (!q || [b.nama, b.kelurahan, b.kemantren].some(v => v.toLowerCase().includes(q)))
    );
  }, [bridges, kemantren, condition, status, search]);

  const conditions = useMemo(() => groupData(filtered.map(b => b.kondisi)), [filtered]);
  const regions = useMemo(() => groupData(filtered.map(b => b.kemantren)), [filtered]);
  const operating = filtered.filter(b => b.status.toLowerCase() === "beroperasi").length;
  const notOperating = filtered.filter(b => b.status.toLowerCase() === "tidak beroperasi").length;
  const mantap = filtered.filter(b => b.kemantapan.toLowerCase() === "mantap").length;
  const mapped = filtered.filter(b => b.longitude !== null && b.latitude !== null).length;

  const modelIds = new Set(MODEL_3D.filter(m => m.id !== null).map(m => m.id));
  const matchedModelCount = MODEL_3D.filter(m => m.id !== null && bridges.some(b => b.id === m.id)).length;
  const modelInFilter = filtered.filter(b => modelIds.has(b.id as never)).length;

  const componentStats = COMPONENTS.map(c => {
    const values = filtered.map(b => b.components.find(x => x.name === c.name)?.code).filter((v): v is string => Boolean(v));
    return { name: c.name, good: values.filter(v => v === "0").length, code1: values.filter(v => v === "1").length,
      code2: values.filter(v => v === "2").length, other: values.filter(v => !["0", "1", "2"].includes(v)).length,
      filled: values.length, missing: filtered.length - values.length };
  });

  const dimensions = {
    lengthAverage: average(filtered.map(b => b.panjang)), lengthMedian: median(filtered.map(b => b.panjang)),
    widthAverage: average(filtered.map(b => b.lebar)), widthMedian: median(filtered.map(b => b.lebar)),
    spanAverage: average(filtered.map(b => b.bentang)),
  };

  const attention = [...filtered].filter(b =>
    ["Rusak Berat", "Kritis"].includes(b.kondisi) ||
    b.kemantapan.toLowerCase() === "tidak mantap" ||
    b.status.toLowerCase() === "tidak beroperasi"
  ).sort((a, b) => {
    const rank = (v: string) => v === "Kritis" ? 4 : v === "Rusak Berat" ? 3 : v === "Rusak Sedang" ? 2 : v === "Rusak Ringan" ? 1 : 0;
    return rank(b.kondisi) - rank(a.kondisi);
  });

  const sortedBridges = useMemo(() => {
    const rows = [...filtered];
    if (sortBy === "nama") rows.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    else if (sortBy === "wilayah") rows.sort((a, b) => a.kemantren.localeCompare(b.kemantren, "id"));
    else {
      const rank = (v: string) => v === "Kritis" ? 4 : v === "Rusak Berat" ? 3 : v === "Rusak Sedang" ? 2 : v === "Rusak Ringan" ? 1 : 0;
      rows.sort((a, b) => rank(b.kondisi) - rank(a.kondisi));
    }
    return rows;
  }, [filtered, sortBy]);

  const resetFilters = () => { setKemantren("Semua"); setCondition("Semua"); setStatus("Semua"); setSearch(""); setSortBy("kondisi"); };

  const tabs: { id: Tab; label: string; number: string }[] = [
    { id: "overview", label: "Overview", number: "01" },
    { id: "structure", label: "Kondisi & Struktur", number: "02" },
    { id: "spatial", label: "Geospasial & 3D", number: "03" },
    { id: "inventory", label: "Inventarisasi", number: "04" },
  ];

return (
  <div className="statistika-page">
    <Header />

    
{/* LINTAS — ADVANCED DIGITAL TWIN ENVIRONMENT */}
<div className="st-digital-twin-bg" aria-hidden="true">
  <div className="st-twin-atmosphere" />

  <svg
    className="st-twin-scene"
    viewBox="0 0 1800 950"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="twinSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c7e4f5" stopOpacity=".08" />
        <stop offset="65%" stopColor="#8cc9e8" stopOpacity=".2" />
        <stop offset="100%" stopColor="#d8eaf5" stopOpacity=".05" />
      </linearGradient>

      <linearGradient id="twinBridge" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#27bce9" />
        <stop offset="50%" stopColor="#69d8f4" />
        <stop offset="100%" stopColor="#1478b6" />
      </linearGradient>

      <linearGradient id="twinRiver" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#62b9df" stopOpacity=".24" />
        <stop offset="100%" stopColor="#12669c" stopOpacity=".04" />
      </linearGradient>

      <radialGradient id="twinAura">
        <stop offset="0%" stopColor="#36c9f4" stopOpacity=".3" />
        <stop offset="100%" stopColor="#36c9f4" stopOpacity="0" />
      </radialGradient>

      <pattern id="twinGrid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M48 0H0V48" fill="none" stroke="#36a9d5" strokeWidth=".8" opacity=".3" />
        <circle cx="0" cy="0" r="1.5" fill="#1598ca" opacity=".45" />
      </pattern>

      <filter id="twinGlow">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* Atmosfer dan cahaya kota */}
    <rect width="1800" height="950" fill="url(#twinSky)" />
    <ellipse cx="900" cy="310" rx="760" ry="310" fill="url(#twinAura)" />

    {/* Skyline perkotaan */}
    <g className="st-twin-city" fill="#39799d">
      <path d="M0 390V290H42V260H70V320H104V230H130V390Z" />
      <path d="M145 390V305H180V270H205V390Z" />
      <path d="M220 390V245H250V215H275V245H300V390Z" />
      <path d="M315 390V300H350V255H375V390Z" />
      <path d="M405 390V280H435V235H465V280H495V390Z" />
      <path d="M510 390V320H550V275H580V390Z" />
      <path d="M1120 390V300H1150V250H1180V390Z" />
      <path d="M1200 390V255H1235V215H1265V255H1295V390Z" />
      <path d="M1310 390V290H1340V250H1370V390Z" />
      <path d="M1400 390V230H1430V200H1460V230H1490V390Z" />
      <path d="M1510 390V300H1540V255H1570V390Z" />
      <path d="M1600 390V270H1630V225H1660V270H1690V390Z" />
      <path d="M1710 390V310H1740V270H1770V390Z" />
    </g>

    {/* Jendela bangunan */}
    <g className="st-twin-windows">
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i}>
          <path d={`M${35 + i * 145} 320v-8m0 22v-8m0 22v-8`} />
          <path d={`M${55 + i * 145} 345v-8m0 22v-8`} />
        </g>
      ))}
    </g>

    {/* Sungai dan refleksi */}
    <path
      d="M0 590 Q420 520 800 600 T1800 565 V950 H0Z"
      fill="url(#twinRiver)"
    />
    <g className="st-twin-water">
      {Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 82 - 20} ${625 + (i % 5) * 35} q55 -8 110 0`}
        />
      ))}
    </g>

    {/* Jembatan utama — dek */}
    <g className="st-twin-bridge" fill="none" stroke="url(#twinBridge)">
      <path d="M110 475 L1690 475" strokeWidth="9" />
      <path d="M110 486 L1690 486" strokeWidth="2" />
      <path d="M160 475 L160 515 M300 475 L300 515 M440 475 L440 515 M580 475 L580 515 M720 475 L720 515 M860 475 L860 515 M1000 475 L1000 515 M1140 475 L1140 515 M1280 475 L1280 515 M1420 475 L1420 515 M1560 475 L1560 515" strokeWidth="2" opacity=".65" />
      <path d="M110 515 Q900 540 1690 515" strokeWidth="2" opacity=".5" />

      {/* Menara kiri */}
      <path d="M560 475 L590 105 L620 475" strokeWidth="8" />
      <path d="M590 105 L590 475" strokeWidth="3" />
      <path d="M565 260 H615 M570 190 H610" strokeWidth="2" />

      {/* Kabel kiri */}
      {Array.from({ length: 13 }, (_, i) => (
        <path
          key={i}
          d={`M${590} ${115 + i * 3} L${120 + i * 37} 475`}
          strokeWidth="2"
          opacity=".78"
        />
      ))}

      {/* Menara kanan */}
      <path d="M1190 475 L1220 105 L1250 475" strokeWidth="8" />
      <path d="M1220 105 L1220 475" strokeWidth="3" />
      <path d="M1195 260 H1245 M1200 190 H1240" strokeWidth="2" />

      {/* Kabel kanan */}
      {Array.from({ length: 13 }, (_, i) => (
        <path
          key={i}
          d={`M1220 115 L${760 + i * 65} 475`}
          strokeWidth="2"
          opacity=".78"
        />
      ))}
    </g>

    {/* Glow jembatan */}
    <g className="st-twin-bridge-glow" filter="url(#twinGlow)">
      <path d="M110 475H1690" stroke="#3bcafa" strokeWidth="3" fill="none" />
      <path d="M590 105L590 475M1220 105L1220 475" stroke="#39cafa" strokeWidth="3" fill="none" />
    </g>

    {/* Pilar dan pondasi */}
    <g className="st-twin-piers">
      <path d="M570 475V635H610V475 M1200 475V635H1240V475" />
      <path d="M550 635H630 M1180 635H1260" />
    </g>

    {/* Refleksi jembatan di air */}
    <g className="st-twin-reflection">
      <path d="M110 570 Q900 600 1690 570" />
      <path d="M590 540L570 710 M1220 540L1240 710" />
      <path d="M400 575L380 620 M700 580L680 650 M1000 580L1020 650 M1400 575L1420 620" />
    </g>

    {/* Grid geospasial perspektif */}
    <g className="st-twin-ground">
      <path d="M0 650L900 510L1800 650 M0 720L900 540L1800 720 M0 810L900 570L1800 810 M0 920L900 600L1800 920" />
      <path d="M900 510L0 950 M900 510L250 950 M900 510L500 950 M900 510L700 950 M900 510L1100 950 M900 510L1350 950 M900 510L1600 950 M900 510L1800 950" />
    </g>

    <rect x="0" y="520" width="1800" height="430" fill="url(#twinGrid)" className="st-twin-grid" />

    {/* Kontur topografi */}
    <g className="st-twin-contours">
      <path d="M0 750 Q230 650 440 730 T900 720 T1350 700 T1800 750" />
      <path d="M0 790 Q230 690 440 770 T900 760 T1350 740 T1800 790" />
      <path d="M0 830 Q230 730 440 810 T900 800 T1350 780 T1800 830" />
      <path d="M0 870 Q230 770 440 850 T900 840 T1350 820 T1800 870" />
    </g>

    {/* Jalur data bergerak */}
    <g className="st-twin-data-paths">
      <path className="st-twin-flow" d="M110 475H1690" />
      <path className="st-twin-flow st-flow-two" d="M590 105L120 475 M1220 105L1680 475" />
      <path className="st-twin-flow st-flow-three" d="M0 690Q450 570 900 650T1800 680" />
    </g>

    {/* Sensor struktur */}
    <g className="st-twin-sensors">
      {[
        [590, 180], [590, 320], [590, 470],
        [1220, 180], [1220, 320], [1220, 470],
        [300, 475], [850, 475], [1450, 475],
        [900, 650], [400, 720], [1400, 760]
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r="15" className="st-twin-sensor-halo" />
          <circle r="4" className="st-twin-sensor-dot" />
        </g>
      ))}
    </g>

    {/* Radar geospasial */}
    <g className="st-twin-radar" transform="translate(250 600)">
      <circle r="70" />
      <circle r="48" />
      <circle r="25" />
      <path d="M-82 0H82 M0 -82V82 M-58 -58L58 58 M58 -58L-58 58" />
      <path className="st-twin-radar-sweep" d="M0 0L0 -70 A70 70 0 0 1 70 0Z" />
    </g>

    {/* Label teknis */}
    <g className="st-twin-markers">
      <text x="635" y="150">STRUCTURAL SENSOR / 01</text>
      <text x="1260" y="150">BRIDGE MONITORING / 02</text>
      <text x="1350" y="550">LINTAS GEO-DATA</text>
      <text x="100" y="570">ELEVATION GRID</text>
      <text x="1450" y="700">DIGITAL TWIN / YK</text>
    </g>
  </svg>

  <div className="st-twin-particles">
    {Array.from({ length: 24 }, (_, i) => (
      <i key={i} style={{ "--i": i } as React.CSSProperties} />
    ))}
  </div>

  <div className="st-twin-vignette" />
</div>


    <main className="statistika-main">
        <header className="st-hero">
  <div className="st-hero-side">
    <span className="st-live">
      <i />
      {loading ? "Memuat Data" : `${filtered.length} Jembatan Terintegrasi`}
    </span>

    <small className="st-updated">
      <span className="st-updated-icon">◷</span>
      {updated ? `Diperbarui ${updated}` : "Menunggu pembaruan data"}
    </small>
  </div>
</header>

        <section className="st-filter-panel">
          <div className="st-filter-title">
            <div><strong>Filter data</strong></div>
            <button className="st-text-button" onClick={resetFilters} type="button">Reset filter</button>
          </div>
          <div className="st-filter-controls">
            <label>Kemantren<select value={kemantren} onChange={e => setKemantren(e.target.value)}>
              <option>Semua</option>{[...new Set(bridges.map(b => b.kemantren))].filter(v => v !== "Belum diisi").sort().map(v => <option key={v}>{v}</option>)}
            </select></label>
            <label>Kondisi<select value={condition} onChange={e => setCondition(e.target.value)}>
              <option>Semua</option>{[...new Set(bridges.map(b => b.kondisi))].filter(v => v !== "Belum diisi").sort().map(v => <option key={v}>{v}</option>)}
            </select></label>
            <label>Status operasional<select value={status} onChange={e => setStatus(e.target.value)}>
              <option>Semua</option>{[...new Set(bridges.map(b => b.status))].filter(v => v !== "Belum diisi").sort().map(v => <option key={v}>{v}</option>)}
            </select></label>
            <button className="st-refresh-button" type="button" onClick={() => void loadData()} disabled={loading}>{loading ? "Memuat..." : "↻ Perbarui"}</button>
          </div>
        </section>

        {error && <div className="st-error"><strong>Data belum dapat dimuat.</strong><span>{error}</span><button onClick={() => void loadData()}>Coba lagi</button></div>}

        <nav className="st-tabs" aria-label="Navigasi statistik">
          {tabs.map(tab => <button key={tab.id} type="button" className={activeTab === tab.id ? "is-active" : ""} onClick={() => setActiveTab(tab.id)}>
            <span>{tab.number}</span>{tab.label}
          </button>)}
        </nav>

        {activeTab === "overview" && <section className="st-tab-content st-executive-overview">
          <div className="st-exec-kpis">
            <article className="st-exec-card st-exec-total">
              <span>Total Jembatan</span>
              <strong>{loading ? "…" : filtered.length}</strong>
              <small>Jembatan berdasarkan filter data</small>
            </article>
            <article className="st-exec-card st-exec-risk">
              <span>Perlu Peninjauan</span>
              <strong>{loading ? "…" : attention.length}</strong>
              <small>Jembatan berstatus kritis & rusak berat</small>
            </article>
            <article className="st-exec-card st-exec-stable">
              <span>Jembatan Berkondisi Mantap</span>
              <strong>{loading ? "…" : `${fmt(pct(mantap, filtered.length))}%`}</strong>
              <small>{mantap} dari {filtered.length} jembatan</small>
            </article>
            <article className="st-exec-card st-exec-spatial">
              <span>Jembatan 2D Terpetakan</span>
              <strong>{loading ? "…" : `${fmt(pct(mapped, filtered.length), 0)}%`}</strong>
              <small>{mapped} dari {filtered.length} jembatan</small>
            </article>
            <article className="st-exec-card st-exec-model">
              <span>Jembatan 3D Tervisualisasi</span>
              <strong>{loading ? "…" : modelInFilter}</strong>
              <small>Dari {MODEL_3D.length} model terdaftar</small>
            </article>
          </div>

          <div className="st-exec-grid">
            <article className="st-panel st-exec-condition-panel">
              <div className="st-panel-heading">
                <div><span className="st-panel-kicker">KONDISI JEMBATAN</span></div>
                <span className="st-panel-number">{filtered.length} jembatan</span>
              </div>
              <DonutChart data={conditions} total={filtered.length} />
              <div className="st-exec-condition-summary">
                <span><i className="is-risk" />Rusak berat + kritis</span>
                <strong>{conditions.filter(x => ["Rusak Berat", "Kritis"].includes(x.label)).reduce((sum, x) => sum + x.count, 0)} jembatan</strong>
              </div>
            </article>

            <article className="st-panel st-exec-region-panel">
              <div className="st-panel-heading">
                <div><span className="st-panel-kicker">DISTRIBUSI JEMBATAN</span></div>
                <span className="st-panel-number">{regions.length} wilayah</span>
              </div>

<div className="st-exec-region-list">
  {regions.map((item, index) => (
    <div className="st-exec-region-row" key={item.label}>
      <div className="st-exec-region-meta">
        <span>{String(index + 1).padStart(2, "0")}</span>
        <strong>{item.label}</strong>
        <b>
          {item.count} jembatan{" "}
          <em>{fmt(pct(item.count, filtered.length), 1)}%</em>
        </b>
      </div>
      <div className="st-exec-region-track">
        <i style={{ width: `${pct(item.count, filtered.length)}%` }} />
      </div>
    </div>
  ))}
  {!regions.length && (
    <p className="st-empty-inline">Belum ada data wilayah.</p>
  )}
</div>

            </article>

            <article className="st-panel st-exec-attention-panel">
              <div className="st-panel-heading">
                <div><span className="st-panel-kicker">TINDAK LANJUT JEMBATAN</span></div>
                <span className="st-panel-number st-exec-alert-number">{attention.length} jembatan</span>
              </div>
<div className="st-exec-attention-list">
  {attention.map(b => (
    <div key={b.id}>
      <span className="st-exec-alert-dot" />
      <div>
        <strong>{b.nama}</strong>
        <small>{b.kemantren} · {b.kondisi}</small>
      </div>
      <em>
        {b.status.toLowerCase() === "tidak beroperasi"
          ? "Tidak beroperasi"
          : b.kondisi}
      </em>
    </div>
  ))}

  {!attention.length && (
    <p className="st-empty-inline">
      Tidak ada jembatan yang memenuhi indikator perhatian pada filter ini.
    </p>
  )}
</div>
            </article>
          </div>

        </section>}

        {activeTab === "structure" && <section className="st-tab-content">
          <div className="st-two-column">

<article className="st-panel st-operational-panel">
  <div className="st-panel-heading">
    <div>
      <span className="st-panel-kicker">STATUS OPERASIONAL</span>
      <h2>Status jembatan</h2>
    </div>
    <span className="st-panel-number">
      {filtered.length} jembatan
    </span>
  </div>

  <div className="st-status-cards">
    <div>
      <strong>{operating}</strong>
      <span>Beroperasi</span>
      <small>{fmt(pct(operating, filtered.length), 1)}% dari total</small>
    </div>

    <div className="is-warning">
      <strong>{notOperating}</strong>
      <span>Tidak beroperasi</span>
      <small>{fmt(pct(notOperating, filtered.length), 1)}% dari total</small>
    </div>
  </div>

  <div
    className="st-stacked-track"
    role="img"
    aria-label={`${operating} jembatan beroperasi dan ${notOperating} tidak beroperasi`}
  >
    <i style={{ width: `${pct(operating, filtered.length)}%` }} />
    <b style={{ width: `${pct(notOperating, filtered.length)}%` }} />
  </div>

  <div className="st-operational-legend">
    <span><i className="is-operating" />Beroperasi</span>
    <span><i className="is-not-operating" />Tidak beroperasi</span>
  </div>

  <div className="st-operational-summary">
    <span>Ringkasan operasional</span>
    <strong>
      {operating} dari {filtered.length} jembatan beroperasi
    </strong>
    <p>
      {notOperating > 0
        ? `${notOperating} jembatan tercatat tidak beroperasi dan memerlukan perhatian.`
        : "Seluruh jembatan dalam filter tercatat beroperasi."}
    </p>
  </div>
</article>

            <article className="st-panel">
              <div className="st-panel-heading"><div><span className="st-panel-kicker">INDIKATOR PERHATIAN</span><h2>Jembatan yang perlu ditinjau</h2></div><span className="st-panel-number">{attention.length} jembatan</span></div>
              {attention.length ? <div className="st-attention-list">{attention.map(b => <div key={b.id}><strong>{b.nama}</strong><span>{b.kemantren}</span><em>{b.kondisi}</em></div>)}</div> : <p className="st-empty-inline">Tidak ada jembatan yang memenuhi indikator pada filter ini.</p>}
            </article>
          </div>
          <article className="st-panel st-table-panel">
            <div className="st-panel-heading"><div><span className="st-panel-kicker">KONDISI KOMPONEN</span><h2>Rekap kondisi konstruksi</h2></div><span className="st-panel-number">{filtered.length} jembatan</span></div>
            <div className="st-table-wrap"><table className="st-table"><thead><tr><th>Komponen</th><th>Kode 0</th><th>Kode 1</th><th>Kode 2</th><th>Terisi</th><th>Kosong</th><th>Kelengkapan</th></tr></thead><tbody>
              {componentStats.map(item => <tr key={item.name}><td><strong>{item.name}</strong></td><td>{item.good}</td><td>{item.code1}</td><td>{item.code2}</td><td>{item.filled}</td><td>{item.missing}</td><td><div className="st-completion"><span><i style={{ width: `${pct(item.filled, filtered.length)}%` }} /></span>{fmt(pct(item.filled, filtered.length), 0)}%</div></td></tr>)}
            </tbody></table></div>
            <p className="st-footnote">
  Rekap ditampilkan berdasarkan kode kondisi yang tersimpan pada data inventaris.
  Interpretasi kode 0, 1, dan 2 perlu mengikuti kamus data resmi.
  Nilai kosong tidak dihitung sebagai kondisi.
</p>
          </article>
        </section>}

        {activeTab === "spatial" && <section className="st-tab-content">

          <div className="st-two-column st-spatial-grid">
            <article className="st-panel">
              <div className="st-panel-heading"><div><span className="st-panel-kicker">DIMENSI INVENTARISASI</span><h2>Karakteristik dimensi jembatan</h2></div></div>
              <div className="st-dimension-list">
                <div><span>Rata-rata panjang</span><strong>{fmt(dimensions.lengthAverage)} <small>m</small></strong><em>Median {fmt(dimensions.lengthMedian)} m</em></div>
                <div><span>Rata-rata lebar</span><strong>{fmt(dimensions.widthAverage)} <small>m</small></strong><em>Median {fmt(dimensions.widthMedian)} m</em></div>
                <div><span>Rata-rata jumlah bentang</span><strong>{fmt(dimensions.spanAverage)} <small>bentang</small></strong><em>Berdasarkan atribut yang tersedia</em></div>
              </div>
            </article>
            <article className="st-panel">
              <div className="st-panel-heading"><div><span className="st-panel-kicker">DAFTAR MODEL 3D</span><h2>Pencocokan model</h2></div><span className="st-panel-number">{MODEL_3D.length} model</span></div>
              <div className="st-model-list">{MODEL_3D.map((item, index) => {
                const matched = item.id !== null && bridges.some(b => b.id === item.id);
                const bridge = bridges.find(b => b.id === item.id);
                return <div key={item.name}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.name}</strong><small>{bridge?.nama ?? "Belum cocok dengan GeoJSON"}</small><em className={matched ? "is-matched" : "is-pending"}>{matched ? "Terhubung" : "Perlu cocok"}</em></div>;
              })}</div>
              <p className="st-footnote">Daftar ini mengikuti konfigurasi model 3D pada halaman statistik. Model tanpa ID pasangan tidak dihitung sebagai jembatan yang telah terhubung.</p>
            </article>
          </div>
        </section>}

        {activeTab === "inventory" && <section className="st-tab-content">
        
          <article className="st-panel st-register-panel">
            <div className="st-register-toolbar">
              <label className="st-search"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama jembatan, kelurahan, atau Kemantren..." /></label>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}><option value="kondisi">Urutkan: kondisi</option><option value="nama">Urutkan: nama</option><option value="wilayah">Urutkan: wilayah</option></select>
            </div>
            <div className="st-table-wrap"><table className="st-table st-register-table"><thead><tr><th>Nama jembatan</th><th>Kemantren</th><th>Kelurahan</th><th>Kondisi</th><th>Operasional</th><th>Kemantapan</th><th>Panjang</th><th>Model 3D</th></tr></thead><tbody>
              {sortedBridges.map(b => <tr key={b.id}><td><strong>{b.nama}</strong><small>ID {b.id}</small></td><td>{b.kemantren}</td><td>{b.kelurahan}</td><td><span className="st-condition-pill" data-condition={b.kondisi}>{b.kondisi}</span></td><td>{b.status}</td><td>{b.kemantapan}</td><td>{fmt(b.panjang)} m</td><td><span className={`st-model-pill ${modelIds.has(b.id as never) ? "is-matched" : "is-pending"}`}>{modelIds.has(b.id as never) ? "Tersedia" : "—"}</span></td></tr>)}
              {!sortedBridges.length && <tr><td colSpan={8} className="st-no-data">Tidak ada data yang sesuai dengan filter.</td></tr>}
            </tbody></table></div>
            <div className="st-register-footer">Menampilkan {sortedBridges.length} dari {bridges.length} jembatan</div>
          </article>
        </section>}

        <footer className="st-footer"><span>{updated ? `Terakhir diperbarui ${updated}` : "Menunggu data"}</span><span>Sumber: Inventarisasi LINTAS</span></footer>
      </main>
    </div>
  );
}

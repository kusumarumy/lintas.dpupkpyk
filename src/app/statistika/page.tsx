
"use client";

import Header from "@/components/Header";
import { useCallback, useEffect, useMemo, useState } from "react";
import "./statistika.css";

const DATA_URL = "/api/geojson/jembatan";

/**
 * Konfigurasi manual model 3D.
 * ID mengacu pada properti id di GeoJSON.
 * Sugeng Jeroni belum ditemukan sehingga id dibiarkan null.
 */
const MODEL_3D = [
  { name: "Jembatan Kewek", id: "22" },
  { name: "Jembatan Kleringan", id: "21" },
  { name: "Muja Muju Utara", id: "47" },
  { name: "Muja Muju Selatan", id: "48" },
  { name: "Winong Utara", id: "50" },
  { name: "Winong Selatan", id: "51" },
  { name: "Sugeng Jeroni", id: null },
  { name: "Sarjito", id: "19" },
  { name: "Pingit", id: "10" },
  { name: "Serangan", id: "14" },
  { name: "Sudirman", id: "20" },
  { name: "Juminahan", id: "24" },
  { name: "Tungkak", id: "29" },
] as const;

/** Override status operasional berdasarkan informasi manual. */
const MANUAL_STATUS: Record<string, string> = {
  "22": "Tidak Beroperasi",
};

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

type ComponentValue = {
  name: string;
  type: string;
  code: string;
};

type Bridge = {
  id: string;
  nama: string;
  kemantren: string;
  kelurahan: string;
  tahun: string;
  status: string;
  kondisi: string;
  kemantapan: string;
  panjang: number | null;
  lebar: number | null;
  bentang: number | null;
  longitude: number | null;
  latitude: number | null;
  components: ComponentValue[];
};

function getText(properties: Raw, key: string): string {
  const value = properties[key] ?? properties[key.toUpperCase()];

  if (
    value === null ||
    value === undefined ||
    String(value).trim() === "" ||
    String(value).toLowerCase() === "null"
  ) {
    return "";
  }

  return String(value).trim();
}

function getNumber(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === "" ||
    String(value).toLowerCase() === "null"
  ) {
    return null;
  }

  const number = Number(String(value).trim().replace(",", "."));
  return Number.isFinite(number) ? number : null;
}

function normalize(feature: any, index: number): Bridge {
  const properties: Raw = feature.properties ?? {};
  const id = getText(properties, "id") || String(feature.id ?? index + 1);

  return {
    id,
    nama: getText(properties, "nama") || `Jembatan ${index + 1}`,
    kemantren: getText(properties, "kemantren") || "Belum diisi",
    kelurahan: getText(properties, "kelurahan") || "Belum diisi",
    tahun: getText(properties, "tahun") || "Belum diisi",
    status: MANUAL_STATUS[id] || getText(properties, "status_op") || "Belum diisi",
    kondisi: getText(properties, "kondisi") || "Belum diisi",
    kemantapan: getText(properties, "kemantapan") || "Belum diisi",
    panjang: getNumber(properties.panjang),
    lebar: getNumber(properties.lebar),
    bentang: getNumber(properties.bentang),
    longitude: getNumber(properties.longitude),
    latitude: getNumber(properties.latitude),
    components: COMPONENTS.map((component) => ({
      name: component.name,
      type: component.type ? getText(properties, component.type) : "",
      code: getText(properties, component.condition),
    })),
  };
}

function formatNumber(value: number | null, digits = 2): string {
  if (value === null || !Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: digits,
  }).format(value);
}

function percentage(value: number, total: number): number {
  return total ? (value / total) * 100 : 0;
}

function average(values: (number | null)[]): number | null {
  const valid = values.filter((value): value is number => value !== null);
  if (!valid.length) return null;

  return valid.reduce((sum, value) => sum + value, 0) / valid.length;
}

function median(values: (number | null)[]): number | null {
  const valid = values
    .filter((value): value is number => value !== null)
    .sort((a, b) => a - b);

  if (!valid.length) return null;

  const middle = Math.floor(valid.length / 2);

  return valid.length % 2
    ? valid[middle]
    : (valid[middle - 1] + valid[middle]) / 2;
}

function groupData(values: string[]) {
  const counts = new Map<string, number>();

  values.forEach((value) => {
    const label = value || "Belum diisi";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

function conditionColor(label: string): string {
  const value = label.toLowerCase();

  if (value.includes("baik")) return "#16845b";
  if (value.includes("ringan")) return "#eab308";
  if (value.includes("sedang")) return "#3987bb";
  if (value.includes("berat")) return "#e07832";
  if (value.includes("kritis")) return "#bd3f43";

  return "#8295a8";
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="st-section-heading">
      <span>{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function HorizontalBars({
  data,
  total,
  showPercent = false,
}: {
  data: { label: string; count: number }[];
  total: number;
  showPercent?: boolean;
}) {
  const max = Math.max(1, ...data.map((item) => item.count));

  if (!data.length) {
    return <div className="st-empty">Belum ada data untuk ditampilkan.</div>;
  }

  return (
    <div className="st-bars">
      {data.map((item) => (
        <div className="st-bar-item" key={item.label}>
          <div className="st-bar-meta">
            <span title={item.label}>{item.label}</span>
            <strong>
              {item.count}
              {showPercent && (
                <small>{formatNumber(percentage(item.count, total), 1)}%</small>
              )}
            </strong>
          </div>
          <div className="st-bar-track">
            <i
              style={{
                width: `${(item.count / max) * 100}%`,
                background: conditionColor(item.label),
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function DonutChart({
  data,
  total,
}: {
  data: { label: string; count: number }[];
  total: number;
}) {
  const colors = data.map((item) => conditionColor(item.label));
  let cursor = 0;

  const gradient = data
    .map((item, index) => {
      const start = percentage(cursor, total);
      cursor += item.count;
      const end = percentage(cursor, total);
      return `${colors[index]} ${start}% ${end}%`;
    })
    .join(", ");

  return (
    <div className="st-donut-layout">
      <div
        className="st-donut"
        style={{
          background: total
            ? `conic-gradient(${gradient})`
            : "#e8eef4",
        }}
      >
        <div>
          <strong>{total}</strong>
          <span>Jembatan</span>
        </div>
      </div>

      <div className="st-donut-legend">
        {data.map((item, index) => (
          <div key={item.label}>
            <i style={{ background: colors[index] }} />
            <span>{item.label}</span>
            <strong>{item.count}</strong>
            <small>{formatNumber(percentage(item.count, total), 1)}%</small>
          </div>
        ))}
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

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(DATA_URL, { cache: "no-store" });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();

      if (!Array.isArray(json.features)) {
        throw new Error("Format GeoJSON tidak valid.");
      }

      setBridges(json.features.map(normalize));
      setUpdated(new Date().toLocaleString("id-ID"));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data GeoJSON."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bridges.filter((bridge) => {
      const matchRegion =
        kemantren === "Semua" || bridge.kemantren === kemantren;
      const matchCondition =
        condition === "Semua" || bridge.kondisi === condition;
      const matchStatus = status === "Semua" || bridge.status === status;
      const matchSearch =
        !query ||
        bridge.nama.toLowerCase().includes(query) ||
        bridge.kelurahan.toLowerCase().includes(query) ||
        bridge.kemantren.toLowerCase().includes(query);

      return matchRegion && matchCondition && matchStatus && matchSearch;
    });
  }, [bridges, kemantren, condition, status, search]);

  const regions = useMemo(
    () => groupData(filtered.map((bridge) => bridge.kemantren)),
    [filtered]
  );

  const conditions = useMemo(
    () => groupData(filtered.map((bridge) => bridge.kondisi)),
    [filtered]
  );

  const statuses = useMemo(
    () => groupData(filtered.map((bridge) => bridge.status)),
    [filtered]
  );

  const operating = filtered.filter(
    (bridge) => bridge.status.toLowerCase() === "beroperasi"
  ).length;

  const notOperating = filtered.filter(
    (bridge) => bridge.status.toLowerCase() === "tidak beroperasi"
  ).length;

  const mantap = filtered.filter(
    (bridge) => bridge.kemantapan.toLowerCase() === "mantap"
  ).length;

  const notMantap = filtered.filter(
    (bridge) => bridge.kemantapan.toLowerCase() === "tidak mantap"
  ).length;

  const mapped = filtered.filter(
    (bridge) => bridge.longitude !== null && bridge.latitude !== null
  ).length;

  const matchedModelIds = new Set(
    MODEL_3D.filter((item) => item.id !== null).map((item) => item.id)
  );

  const modelCount = MODEL_3D.length;
  const matchedModelCount = MODEL_3D.filter((item) =>
    bridges.some((bridge) => bridge.id === item.id)
  ).length;

  const modelInFilter = filtered.filter((bridge) =>
    matchedModelIds.has(bridge.id as never)
  ).length;

  const componentStats = COMPONENTS.map((component) => {
    const values = filtered
      .map(
        (bridge) =>
          bridge.components.find((item) => item.name === component.name)?.code
      )
      .filter((value): value is string => Boolean(value));

    return {
      name: component.name,
      good: values.filter((value) => value === "0").length,
      code1: values.filter((value) => value === "1").length,
      code2: values.filter((value) => value === "2").length,
      other: values.filter((value) => !["0", "1", "2"].includes(value)).length,
      filled: values.length,
      missing: filtered.length - values.length,
    };
  });

  const componentTypes = useMemo(() => {
    const values = filtered.flatMap((bridge) =>
      bridge.components
        .filter((component) => component.type)
        .map((component) => `${component.name}: ${component.type}`)
    );

    return groupData(values).slice(0, 8);
  }, [filtered]);

  const dimensions = {
    lengthAverage: average(filtered.map((bridge) => bridge.panjang)),
    lengthMedian: median(filtered.map((bridge) => bridge.panjang)),
    widthAverage: average(filtered.map((bridge) => bridge.lebar)),
    widthMedian: median(filtered.map((bridge) => bridge.lebar)),
    spanAverage: average(filtered.map((bridge) => bridge.bentang)),
    lengthFilled: filtered.filter((bridge) => bridge.panjang !== null).length,
    widthFilled: filtered.filter((bridge) => bridge.lebar !== null).length,
  };

  const attention = [...filtered]
    .filter(
      (bridge) =>
        ["Rusak Berat", "Kritis"].includes(bridge.kondisi) ||
        bridge.kemantapan.toLowerCase() === "tidak mantap" ||
        bridge.status.toLowerCase() === "tidak beroperasi"
    )
    .sort((a, b) => {
      const severity = (value: string) => {
        if (value === "Kritis") return 4;
        if (value === "Rusak Berat") return 3;
        if (value === "Rusak Sedang") return 2;
        if (value === "Rusak Ringan") return 1;
        return 0;
      };

      return severity(b.kondisi) - severity(a.kondisi);
    });

  const sortedBridges = useMemo(() => {
    const result = [...filtered];

    if (sortBy === "nama") {
      result.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    } else if (sortBy === "wilayah") {
      result.sort((a, b) => a.kemantren.localeCompare(b.kemantren, "id"));
    } else {
      const severity = (value: string) => {
        if (value === "Kritis") return 4;
        if (value === "Rusak Berat") return 3;
        if (value === "Rusak Sedang") return 2;
        if (value === "Rusak Ringan") return 1;
        return 0;
      };

      result.sort((a, b) => severity(b.kondisi) - severity(a.kondisi));
    }

    return result;
  }, [filtered, sortBy]);

  const resetFilters = () => {
    setKemantren("Semua");
    setCondition("Semua");
    setStatus("Semua");
    setSearch("");
    setSortBy("kondisi");
  };

  return (
    <div className="statistika-page">
      <Header />

      <main className="statistika-main">
        <section className="st-hero">
          <div className="st-hero-copy">
            <div className="st-eyebrow">
              <span /> LINTAS / BRIDGE INTELLIGENCE
            </div>
            <h1>
              Statistik <em>Jembatan.</em>
            </h1>
            <p>
              Analisis inventarisasi, kondisi konstruksi, operasional, dan
              cakupan model digital jembatan Kota Yogyakarta.
            </p>
          </div>

          <div className="st-hero-side">
            <div className="st-live">
              <i />
              {loading ? "Memuat GeoJSON" : `${filtered.length} aset dianalisis`}
            </div>
            <span>DATA INVENTARISASI LINTAS</span>
          </div>
        </section>

        <section className="st-filter-panel">
          <div className="st-filter-title">
            <div>
              <strong>Eksplorasi data</strong>
              <span>Sesuaikan cakupan analisis</span>
            </div>
            <button type="button" className="st-text-button" onClick={resetFilters}>
              Reset semua
            </button>
          </div>

          <div className="st-filter-controls">
            <label>
              Kemantren
              <select value={kemantren} onChange={(e) => setKemantren(e.target.value)}>
                <option>Semua</option>
                {[...new Set(bridges.map((bridge) => bridge.kemantren))]
                  .filter((value) => value !== "Belum diisi")
                  .sort()
                  .map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>

            <label>
              Kondisi umum
              <select value={condition} onChange={(e) => setCondition(e.target.value)}>
                <option>Semua</option>
                {[...new Set(bridges.map((bridge) => bridge.kondisi))]
                  .filter((value) => value !== "Belum diisi")
                  .sort()
                  .map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>

            <label>
              Status operasional
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>Semua</option>
                {[...new Set(bridges.map((bridge) => bridge.status))]
                  .filter((value) => value !== "Belum diisi")
                  .sort()
                  .map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>

            <button
              type="button"
              className="st-refresh-button"
              onClick={() => void loadData()}
              disabled={loading}
            >
              ↻ Perbarui
            </button>
          </div>
        </section>

        {error && (
          <div className="st-error">
            <strong>Data belum dapat dimuat.</strong>
            <span>{error}</span>
            <button onClick={() => void loadData()}>Coba lagi</button>
          </div>
        )}

        <section className="st-overview">
          <div className="st-overview-heading">
            <div>
              <span className="st-index">01 / OVERVIEW</span>
              <h2>Gambaran inventarisasi</h2>
            </div>
            <span className="st-muted">Berdasarkan filter aktif</span>
          </div>

          <div className="st-kpis">
            <article className="st-kpi st-kpi-primary">
              <span>Total aset jembatan</span>
              <strong>{loading ? "…" : filtered.length}</strong>
              <small>Record inventarisasi</small>
              <i className="bi bi-cone-striped" />
            </article>

            <article className="st-kpi">
              <span>Kemantapan mantap</span>
              <strong>{loading ? "…" : `${formatNumber(percentage(mantap, filtered.length), 1)}%`}</strong>
              <small>{mantap} dari {filtered.length} aset</small>
              <div className="st-mini-progress">
                <i style={{ width: `${percentage(mantap, filtered.length)}%` }} />
              </div>
            </article>

            <article className="st-kpi">
              <span>Tidak beroperasi</span>
              <strong>{loading ? "…" : notOperating}</strong>
              <small>{formatNumber(percentage(notOperating, filtered.length), 1)}% dari aset</small>
              <i className="bi bi-exclamation-circle" />
            </article>

            <article className="st-kpi st-kpi-yellow">
              <span>Model 3D terdaftar</span>
              <strong>{modelCount}</strong>
              <small>{matchedModelCount} nama terhubung ke GeoJSON</small>
              <i className="bi bi-box" />
            </article>
          </div>

          <div className="st-insight-strip">
            <div>
              <span className="st-insight-symbol">!</span>
              <p>
                <strong>{conditions.find((item) => item.label === "Rusak Sedang")?.count ?? 0} jembatan</strong>
                berada dalam kategori rusak sedang. Kategori ini merupakan kelompok
                terbesar pada distribusi kondisi saat ini.
              </p>
            </div>
            <span className="st-insight-tag">TEMUAN DATA</span>
          </div>
        </section>

        <section className="st-analysis-section">
          <SectionHeading
            eyebrow="02 / CONDITION INTELLIGENCE"
            title="Bagaimana kondisi aset?"
            description="Komposisi kondisi umum dan status operasional berdasarkan data inventarisasi."
          />

          <div className="st-two-column">
            <article className="st-panel st-condition-panel">
              <div className="st-panel-heading">
                <div>
                  <span className="st-panel-kicker">DISTRIBUSI KONDISI</span>
                  <h3>Kondisi umum jembatan</h3>
                </div>
                <span className="st-panel-number">{filtered.length} aset</span>
              </div>
              <DonutChart data={conditions} total={filtered.length} />
            </article>

            <article className="st-panel">
              <div className="st-panel-heading">
                <div>
                  <span className="st-panel-kicker">STATUS OPERASIONAL</span>
                  <h3>Aktivitas aset</h3>
                </div>
                <span className="st-panel-number">{filtered.length} aset</span>
              </div>

              <div className="st-operational-summary">
                <div className="st-operational-main">
                  <strong>{operating}</strong>
                  <span>Beroperasi</span>
                </div>
                <div className="st-operational-main is-warning">
                  <strong>{notOperating}</strong>
                  <span>Tidak beroperasi</span>
                </div>
              </div>

              <div className="st-stacked-track">
                <i style={{ width: `${percentage(operating, filtered.length)}%` }} />
                <b style={{ width: `${percentage(notOperating, filtered.length)}%` }} />
              </div>

              <div className="st-operational-legend">
                <span><i className="is-blue" /> Beroperasi</span>
                <span><i className="is-yellow" /> Tidak beroperasi</span>
              </div>

              <div className="st-analysis-note">
                Status Jembatan Kewek menggunakan override manual. Status aset
                lainnya mengikuti atribut <code>status_op</code> pada GeoJSON.
              </div>

              <div className="st-status-list">
                {statuses.map((item) => (
                  <div key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section className="st-analysis-section">
          <SectionHeading
            eyebrow="03 / SPATIAL INTELLIGENCE"
            title="Di mana aset berada?"
            description="Distribusi inventarisasi berdasarkan wilayah administrasi Kemantren."
          />

          <div className="st-two-column">
            <article className="st-panel">
              <div className="st-panel-heading">
                <div>
                  <span className="st-panel-kicker">DISTRIBUSI WILAYAH</span>
                  <h3>Jumlah jembatan per Kemantren</h3>
                </div>
                <span className="st-panel-number">{regions.length} wilayah</span>
              </div>
              <HorizontalBars data={regions} total={filtered.length} showPercent />
            </article>

            <article className="st-panel st-region-insight">
              <span className="st-panel-kicker">KONSENTRASI ASET</span>
              <h3>{regions[0]?.label ?? "—"}</h3>
              <strong>{regions[0]?.count ?? 0}</strong>
              <p>
                Kemantren dengan jumlah jembatan terbanyak pada cakupan filter
                saat ini.
              </p>
              <div className="st-region-stat">
                <span>Proporsi terhadap total</span>
                <b>{formatNumber(percentage(regions[0]?.count ?? 0, filtered.length), 1)}%</b>
              </div>
              <div className="st-region-stat">
                <span>Jumlah wilayah terdata</span>
                <b>{regions.length}</b>
              </div>
              <small>Analisis ini menggambarkan jumlah aset, bukan tingkat risiko wilayah.</small>
            </article>
          </div>
        </section>

        <section className="st-analysis-section">
          <SectionHeading
            eyebrow="04 / STRUCTURAL INTELLIGENCE"
            title="Bagaimana kondisi komponennya?"
            description="Evaluasi pengisian dan kode kondisi pada tujuh kelompok komponen konstruksi."
          />

          <article className="st-panel">
            <div className="st-panel-heading">
              <div>
                <span className="st-panel-kicker">KONDISI KOMPONEN</span>
                <h3>Rekap kondisi konstruksi</h3>
              </div>
              <span className="st-panel-number">{filtered.length} aset</span>
            </div>

            <div className="st-component-table-wrap">
              <table className="st-table">
                <thead>
                  <tr>
                    <th>Komponen</th>
                    <th>Baik (0)</th>
                    <th>Kode 1</th>
                    <th>Kode 2</th>
                    <th>Terisi</th>
                    <th>Kelengkapan</th>
                  </tr>
                </thead>
                <tbody>
                  {componentStats.map((item) => (
                    <tr key={item.name}>
                      <td><strong>{item.name}</strong></td>
                      <td><span className="st-good-value">{item.good}</span></td>
                      <td>{item.code1}</td>
                      <td>{item.code2}</td>
                      <td>{item.filled}/{filtered.length}</td>
                      <td>
                        <div className="st-completion-cell">
                          <div><i style={{ width: `${percentage(item.filled, filtered.length)}%` }} /></div>
                          <span>{formatNumber(percentage(item.filled, filtered.length), 0)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="st-footnote">
              Kode 0 ditampilkan sebagai Baik sesuai pemetaan saat ini. Kode 1 dan
              2 belum diberi label kondisi karena kamus interpretasinya belum
              dikonfirmasi. Nilai kosong tidak dihitung sebagai kondisi.
            </p>
          </article>

          <div className="st-two-column st-secondary-grid">
            <article className="st-panel">
              <div className="st-panel-heading">
                <div>
                  <span className="st-panel-kicker">JENIS KONSTRUKSI</span>
                  <h3>Jenis komponen terbanyak</h3>
                </div>
              </div>
              <HorizontalBars data={componentTypes} total={filtered.length} />
            </article>

            <article className="st-panel st-component-insight">
              <span className="st-panel-kicker">KELENGKAPAN KOMPONEN</span>
              <h3>Bagian yang perlu dilengkapi</h3>
              {componentStats
                .slice()
                .sort((a, b) => b.missing - a.missing)
                .slice(0, 3)
                .map((item) => (
                  <div className="st-missing-row" key={item.name}>
                    <span>{item.name}</span>
                    <strong>{item.missing} kosong</strong>
                  </div>
                ))}
              <p>
                Daftar ini menunjukkan kelengkapan atribut, bukan penilaian
                kerusakan fisik.
              </p>
            </article>
          </div>
        </section>

        <section className="st-analysis-section">
          <SectionHeading
            eyebrow="05 / DIGITAL TWIN"
            title="Cakupan model 3D"
            description="Inventarisasi jembatan yang telah memiliki model tiga dimensi."
          />

          <div className="st-two-column">
            <article className="st-panel st-digital-panel">
              <div className="st-digital-number">
                <div>
                  <span>MODEL 3D TERDAFTAR</span>
                  <strong>{modelCount}</strong>
                  <small>jembatan</small>
                </div>
                <div className="st-digital-ring">
                  <strong>{formatNumber(percentage(modelCount, bridges.length), 1)}%</strong>
                  <span>cakupan</span>
                </div>
              </div>
              <div className="st-digital-track">
                <i style={{ width: `${percentage(modelCount, bridges.length)}%` }} />
              </div>
              <div className="st-digital-meta">
                <span>{matchedModelCount} terhubung ke GeoJSON</span>
                <span>{bridges.length - matchedModelCount} belum terhubung / belum terdaftar</span>
              </div>
              <p>
                Persentase dihitung dari 13 nama model 3D dibandingkan total
                inventarisasi GeoJSON. Nama yang belum cocok tetap dicatat
                terpisah agar tidak menghasilkan pencocokan palsu.
              </p>
            </article>

            <article className="st-panel">
              <div className="st-panel-heading">
                <div>
                  <span className="st-panel-kicker">DAFTAR MODEL</span>
                  <h3>Jembatan dengan model 3D</h3>
                </div>
                <span className="st-panel-number">{modelCount} model</span>
              </div>

              <div className="st-model-list">
                {MODEL_3D.map((item, index) => {
                  const matched = item.id !== null &&
                    bridges.some((bridge) => bridge.id === item.id);

                  const bridge = bridges.find((candidate) => candidate.id === item.id);

                  return (
                    <div key={item.name}>
                      <span className="st-model-index">{String(index + 1).padStart(2, "0")}</span>
                      <div>
                        <strong>{item.name}</strong>
                        <small>
                          {bridge?.nama ?? (matched ? item.name : "Belum cocok dengan GeoJSON")}
                        </small>
                      </div>
                      <span className={`st-model-status ${matched ? "is-matched" : "is-pending"}`}>
                        {matched ? "Terhubung" : "Perlu cocok"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </article>
          </div>
        </section>

        <section className="st-analysis-section">
          <SectionHeading
            eyebrow="06 / DIMENSIONAL ANALYSIS"
            title="Karakteristik dimensi jembatan"
            description="Ringkasan statistik panjang, lebar, dan jumlah bentang berdasarkan data yang tersedia."
          />

          <div className="st-dimension-grid">
            <article className="st-panel st-dimension-card">
              <span>Rata-rata panjang</span>
              <strong>{formatNumber(dimensions.lengthAverage)} <small>m</small></strong>
              <p>Median {formatNumber(dimensions.lengthMedian)} m · {dimensions.lengthFilled} data terisi</p>
            </article>
            <article className="st-panel st-dimension-card">
              <span>Rata-rata lebar</span>
              <strong>{formatNumber(dimensions.widthAverage)} <small>m</small></strong>
              <p>Median {formatNumber(dimensions.widthMedian)} m · {dimensions.widthFilled} data terisi</p>
            </article>
            <article className="st-panel st-dimension-card">
              <span>Rata-rata jumlah bentang</span>
              <strong>{formatNumber(dimensions.spanAverage)} <small>bentang</small></strong>
              <p>Berdasarkan nilai atribut bentang yang tersedia</p>
            </article>
            <article className="st-panel st-dimension-card st-coordinate-card">
              <span>Koordinat tersedia</span>
              <strong>{mapped} <small>/ {filtered.length}</small></strong>
              <p>{formatNumber(percentage(mapped, filtered.length), 1)}% memiliki longitude dan latitude</p>
            </article>
          </div>
        </section>

        <section className="st-analysis-section">
          <SectionHeading
            eyebrow="07 / ASSET ATTENTION"
            title="Aset yang perlu ditinjau"
            description="Daftar awal berdasarkan kategori kondisi berat/kritis, kemantapan tidak mantap, atau status tidak beroperasi."
          />

          <article className="st-panel">
            <div className="st-panel-heading">
              <div>
                <span className="st-panel-kicker">DAFTAR PERHATIAN</span>
                <h3>{attention.length} aset teridentifikasi</h3>
              </div>
              <span className="st-attention-label">Indikator penyaringan data</span>
            </div>

            {attention.length ? (
              <div className="st-attention-list">
                {attention.map((bridge) => (
                  <div key={bridge.id}>
                    <div className="st-attention-icon">!</div>
                    <div className="st-attention-name">
                      <strong>{bridge.nama}</strong>
                      <span>{bridge.kemantren} · {bridge.kelurahan}</span>
                    </div>
                    <span className="st-condition-pill" data-condition={bridge.kondisi}>
                      {bridge.kondisi}
                    </span>
                    <span className={`st-operation-pill ${bridge.status === "Tidak Beroperasi" ? "is-off" : ""}`}>
                      {bridge.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="st-empty">Tidak ada aset yang memenuhi indikator pada filter ini.</div>
            )}

            <p className="st-footnote">
              Daftar ini merupakan penyaringan statistik, bukan rekomendasi teknis
              penanganan atau hasil inspeksi keselamatan jembatan.
            </p>
          </article>
        </section>

        <section className="st-analysis-section">
          <SectionHeading
            eyebrow="08 / ASSET REGISTER"
            title="Inventarisasi jembatan"
            description="Telusuri data individual dan urutkan aset berdasarkan kebutuhan analisis."
          />

          <article className="st-panel st-register-panel">
            <div className="st-register-toolbar">
              <label className="st-search">
                <i className="bi bi-search" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari nama jembatan, kelurahan, atau Kemantren..."
                />
              </label>

              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="kondisi">Urutkan: kondisi</option>
                <option value="nama">Urutkan: nama</option>
                <option value="wilayah">Urutkan: wilayah</option>
              </select>
            </div>

            <div className="st-table-wrap">
              <table className="st-table st-register-table">
                <thead>
                  <tr>
                    <th>Nama jembatan</th>
                    <th>Kemantren</th>
                    <th>Kondisi</th>
                    <th>Operasional</th>
                    <th>Kemantapan</th>
                    <th>Panjang</th>
                    <th>Model 3D</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedBridges.map((bridge) => {
                    const hasModel = matchedModelIds.has(bridge.id as never);

                    return (
                      <tr key={bridge.id}>
                        <td>
                          <strong>{bridge.nama}</strong>
                          <small>ID {bridge.id}</small>
                        </td>
                        <td>{bridge.kemantren}</td>
                        <td>
                          <span className="st-condition-pill" data-condition={bridge.kondisi}>
                            {bridge.kondisi}
                          </span>
                        </td>
                        <td>{bridge.status}</td>
                        <td>{bridge.kemantapan}</td>
                        <td>{formatNumber(bridge.panjang)} m</td>
                        <td>
                          <span className={`st-model-status ${hasModel ? "is-matched" : "is-pending"}`}>
                            {hasModel ? "Tersedia" : "—"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {!sortedBridges.length && (
                    <tr>
                      <td colSpan={7}>Tidak ada data yang sesuai dengan pencarian.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="st-register-footer">
              Menampilkan {sortedBridges.length} dari {bridges.length} aset GeoJSON
            </div>
          </article>
        </section>

        <footer className="st-footer">
          <span>{updated ? `Terakhir diperbarui ${updated}` : "Menunggu data"}</span>
          <span>Sumber: GeoJSON Inventarisasi LINTAS · Cloudflare R2</span>
        </footer>
      </main>
    </div>
  );
}

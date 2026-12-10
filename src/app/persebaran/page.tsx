"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import type { BridgeMapItem } from "./types";
import "./persebaran.css";
import {
  getBridgeOperationalStatus,
  hasBridge3DModel,
} from "./bridgeAssets";
const CesiumViewer = dynamic(
  () => import("./CesiumViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="lintas-map-loading">
        <div className="lintas-spinner" />
        <span>Menyiapkan Cesium 3D...</span>
      </div>
    ),
  }
);
const DATA_URL = "/api/geojson/jembatan";

type MeasurementMode = "none" | "distance" | "area" | "identify";

type MeasurementResult = {
  mode: MeasurementMode;
  distanceM?: number;
  areaM2?: number;
  longitude?: number;
  latitude?: number;
  elevationM?: number;
  pointCount: number;
};
type Raw = Record<string, any>;

function textValue(value: unknown, fallback = "Belum diisi") {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === "" ||
    String(value).toLowerCase() === "null"
  ) {
    return fallback;
  }

  return String(value).trim();
}

function numberValue(value: unknown): number | null {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }

  const result = Number(String(value).trim().replace(",", "."));
  return Number.isFinite(result) ? result : null;
}

function normalizeAreaName(value: unknown) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function conditionCode(value: unknown): number | null {
  const text = String(value ?? "").trim().toLowerCase();
  const numeric = text.match(/^([0-5])(?:\s|[:.-]|$)/);
  if (numeric) return Number(numeric[1]);
  if (/^(baik|mantap)$/.test(text)) return 0;
  if (text.includes("rusak ringan")) return 1;
  if (text.includes("rusak sedang")) return 2;
  if (text.includes("rusak berat")) return 3;
  if (text.includes("kritis")) return 4;
  if (text.includes("runtuh")) return 5;
  return null;
}

const CONDITION_LABELS = [
  "Baik",
  "Rusak Ringan",
  "Rusak Sedang",
  "Rusak Berat",
  "Kritis",
  "Runtuh",
];

function findValue(properties: Raw, keys: string[]) {
  for (const key of keys) {
    const value = properties[key];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      return value;
    }
  }

  return "";
}

function normalizeFeature(feature: Raw, index: number): BridgeMapItem {
  const properties: Raw = feature.properties ?? {};
  const coordinates = feature.geometry?.coordinates;

  let longitude = numberValue(properties.longitude);
  let latitude = numberValue(properties.latitude);

  if (
    feature.geometry?.type === "Point" &&
    Array.isArray(coordinates)
  ) {
    longitude = numberValue(coordinates[0]);
    latitude = numberValue(coordinates[1]);
  }

  // Jangan tampilkan koordinat yang bukan WGS84.
  if (
    longitude === null ||
    latitude === null ||
    longitude < -180 ||
    longitude > 180 ||
    latitude < -90 ||
    latitude > 90
  ) {
    longitude = null;
    latitude = null;
  }

  const rawPhoto = findValue(properties, [
    "foto_url",
    "photo_url",
    "foto",
    "gambar",
    "image_url",
    "thumbnail",
  ]);

  const rawModel = findValue(properties, [
    "model_url",
    "model3d_url",
    "glb_url",
    "gltf_url",
    "url_model",
    "model_3d",
  ]);

  const resolveR2 = (value: unknown) => {
    const url = String(value ?? "").trim();

    if (!url) return "";

    if (/^https?:\/\//i.test(url)) return url;

    const key = url
      .replace(/^\/+/, "")
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");

    return key ? `/api/r2/${key}` : "";
  };
const nama = textValue(
  properties.nama,
  `Jembatan ${index + 1}`
);

const kemantren = textValue(properties.kemantren);
const kelurahan = textValue(properties.kelurahan);
const ruasJalan = textValue(properties.ruas_jalan);

return {
  id: textValue(
    properties.id,
    String(feature.id ?? index + 1)
  ),

  nama,

  kemantren,
  kelurahan,

  kabupaten: textValue(properties.kabupaten),
  ruasJalan,

  // Status operasional ditentukan berdasarkan nama jembatan.
  status: getBridgeOperationalStatus({
    nama,
  }),

  kondisi: textValue(properties.kondisi),
  kemantapan: textValue(properties.kemantapan),

  longitude,
  latitude,

  photoUrl: resolveR2(rawPhoto),
  modelUrl: resolveR2(rawModel),
};

}

export default function PersebaranPage() {
  const [bridges, setBridges] = useState<BridgeMapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [sort, setSort] = useState("nama");

  const [selectedBridge, setSelectedBridge] =
    useState<BridgeMapItem | null>(null);
  const [selectedKelurahan, setSelectedKelurahan] = useState<{
    nama: string;
    kemantren: string;
  } | null>(null);

  const [flyToSignal, setFlyToSignal] = useState(0);
  const [modelSignal, setModelSignal] = useState(0);
const [basemap, setBasemap] = useState<"esri" | "osm">("esri");
const [basemapOpen, setBasemapOpen] = useState(false);
const [showInspector, setShowInspector] = useState(false);
const [activeTool, setActiveTool] = useState<string | null>("inventory");
const [fullscreen, setFullscreen] = useState(false);
const [compassSignal, setCompassSignal] = useState(0);
const [measurementMode, setMeasurementMode] =
  useState<MeasurementMode>("none");

const [measurementResult, setMeasurementResult] =
  useState<MeasurementResult | null>(null);

const [clearMeasurementSignal, setClearMeasurementSignal] =
  useState(0);

const startMeasurement = (mode: MeasurementMode) => {
  setMeasurementResult(null);
  setMeasurementMode(mode);
  setClearMeasurementSignal((value) => value + 1);
};

const finishMeasurement = () => {
  setMeasurementMode("none");
};

const clearMeasurement = () => {
  setMeasurementMode("none");
  setMeasurementResult(null);
  setClearMeasurementSignal((value) => value + 1);
};

const handleMeasurementUpdate = (result: MeasurementResult) => {
  setMeasurementResult(result);
};
  const [updated, setUpdated] = useState("");

  const loadData = useCallback(async () => {

    setLoading(true);
    setError("");

    try {
      const response = await fetch(DATA_URL, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();

      if (!Array.isArray(json.features)) {
        throw new Error("Struktur GeoJSON tidak memiliki features.");
      }


const normalized: BridgeMapItem[] = (
  json.features as Raw[]
).map((feature, index) => normalizeFeature(feature, index));

setBridges(normalized);

console.table(
  normalized.map((bridge: BridgeMapItem) => ({
    nama: bridge.nama,
    kemantren: bridge.kemantren,
    kelurahan: bridge.kelurahan,
    kabupaten: bridge.kabupaten,
    ruasJalan: bridge.ruasJalan,
  }))
);

      setUpdated(new Date().toLocaleString("id-ID"));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredBridges = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    const result = bridges.filter((bridge) => {
      const searchable = [
        bridge.nama,
        bridge.kemantren,
        bridge.kelurahan,
        bridge.kabupaten,
        bridge.ruasJalan,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(keyword);

      const matchesFilter =
        filter === "Semua" ||
        bridge.status.toLowerCase() === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });

    result.sort((a, b) => {
      if (sort === "nama") {
        return a.nama.localeCompare(b.nama, "id");
      }

      if (sort === "kondisi") {
        return a.kondisi.localeCompare(b.kondisi, "id");
      }

      return 0;
    });

    return result;
  }, [bridges, search, filter, sort]);

  const mappedCount = bridges.filter(
    (bridge) =>
      bridge.longitude !== null && bridge.latitude !== null
  ).length;

const selectedKelurahanStats = useMemo(() => {
  if (!selectedKelurahan) return null;
  const key = normalizeAreaName(selectedKelurahan.nama);
  const inArea = bridges.filter(
    (bridge) => normalizeAreaName(bridge.kelurahan) === key
  );
  const counts = CONDITION_LABELS.map((label, code) => ({
    label,
    count: inArea.filter((bridge) => conditionCode(bridge.kondisi) === code).length,
  }));
  const unknown = inArea.filter((bridge) => conditionCode(bridge.kondisi) === null).length;
  return { total: inArea.length, counts, unknown };
}, [bridges, selectedKelurahan]);

const handleSelectKelurahan = (nama: string, kemantren: string) => {
  setSelectedBridge(null);
  setSelectedKelurahan({ nama, kemantren });
  setShowInspector(false);
};

const handleFlyTo = (bridge: BridgeMapItem) => {
  setSelectedKelurahan(null);
  setSelectedBridge(bridge);
  setShowInspector(true);
  setFlyToSignal((value) => value + 1);
};

  const handleLoadModel = (bridge: BridgeMapItem) => {
    setSelectedBridge(bridge);
    setModelSignal((value) => value + 1);
  };

  const modelBridges = useMemo(
    () => bridges.filter((bridge) => hasBridge3DModel(bridge)),
    [bridges]
  );

  const conditionStats = useMemo(() => {
    const counts = CONDITION_LABELS.map((label, code) => ({
      label,
      count: bridges.filter((bridge) => conditionCode(bridge.kondisi) === code).length,
    }));
    const unknown = bridges.filter((bridge) => conditionCode(bridge.kondisi) === null).length;
    return [...counts, { label: "Belum terklasifikasi", count: unknown }];
  }, [bridges]);
  const maxConditionCount = Math.max(1, ...conditionStats.map((item) => item.count));

  const openTool = (tool: string) => {
    setActiveTool((current) => current === tool ? null : tool);
  };

  return (
    <div className={`lintas-persebaran-page ${fullscreen ? "is-fullscreen" : ""}`}>
      <Header />
      <main className="lintas-workspace">
        <section className="lintas-map-stage">
          <CesiumViewer
            bridges={bridges}
            selectedKelurahan={selectedKelurahan?.nama ?? null}
            onSelectKelurahan={handleSelectKelurahan}
            selectedBridge={selectedBridge}
            flyToSignal={flyToSignal}
            modelSignal={modelSignal}
            onSelect={handleFlyTo}
            basemap={basemap}
            compassSignal={compassSignal}
            measurementMode={measurementMode}
            clearMeasurementSignal={clearMeasurementSignal}
            onMeasurementUpdate={handleMeasurementUpdate}
          />

          {/* Navigasi fitur */}
          <nav className="lintas-rail" aria-label="Navigasi fitur peta">
            <div className="lintas-rail-brand">L</div>
            {[
              ["overview", "⌂", "Overview"],
              ["inventory", "▤", "Inventaris"],
              ["layers", "◫", "Layer peta"],
              ["models", "⬡", "Model 3D"],
              ["analytics", "▥", "Analitik"],
              ["settings", "⚙", "Pengaturan"],
            ].map(([key, icon, label]) => (
              <button key={key} type="button" className={activeTool === key ? "active" : ""}
                onClick={() => openTool(key)} title={label} aria-label={label} aria-pressed={activeTool === key}>
                <span>{icon}</span><small>{label}</small>
              </button>
            ))}
            <div className="lintas-rail-spacer" />
            <button type="button" onClick={() => setFullscreen((value) => !value)} title={fullscreen ? "Keluar layar penuh" : "Layar penuh"}>
              <span>{fullscreen ? "⊡" : "⛶"}</span><small>Layar penuh</small>
            </button>
          </nav>

          {/* Panel fitur kiri */}
          {activeTool && (
            <aside className="lintas-feature-panel">
              <div className="lintas-feature-head">
                <div>
                  <span className="lintas-eyebrow">LINTAS · DIGITAL TWIN</span>
                  <h1>{({ overview: "Ringkasan", inventory: "Inventaris Jembatan", layers: "Layer Peta", models: "Katalog Model 3D", analytics: "Analitik Infrastruktur", settings: "Pengaturan Peta" } as Record<string, string>)[activeTool]}</h1>
                  <p>Informasi dan pemantauan aset jembatan Kota Yogyakarta</p>
                </div>
                <button type="button" className="lintas-panel-close" onClick={() => setActiveTool(null)} aria-label="Tutup panel">×</button>
              </div>

              {activeTool === "overview" && (
                <div className="lintas-feature-content">
                  <div className="lintas-overview-grid">
                    <div><strong>{bridges.length}</strong><span>Total aset</span></div>
                    <div><strong>{mappedCount}</strong><span>Titik terpetakan</span></div>
                    <div><strong>{modelBridges.length}</strong><span>Aset dengan model 3D</span></div>
                  </div>
                  <div className="lintas-section-title">Kondisi aset</div>
                  {conditionStats.map((item) => (
                    <div className="lintas-analytics-row" key={item.label}>
                      <div><span>{item.label}</span><b>{item.count}</b></div>
                      <div className="lintas-bar-track"><i style={{ width: `${(item.count / maxConditionCount) * 100}%` }} /></div>
                    </div>
                  ))}
                  <div className="lintas-data-note"><span className="lintas-live-dot" /> Data inventaris terhubung <b>{updated ? `Diperbarui ${updated}` : "Menunggu data"}</b></div>
                </div>
              )}

              {activeTool === "inventory" && (
                <div className="lintas-feature-content lintas-inventory-content">
                  <div className="lintas-overview-grid compact">
                    <div><strong>{bridges.length}</strong><span>Total aset</span></div>
                    <div><strong>{mappedCount}</strong><span>Terpetakan</span></div>
                    <div><strong>{modelBridges.length}</strong><span>Model 3D</span></div>
                  </div>
                  <label className="lintas-search-box"><span>⌕</span><input type="search" placeholder="Cari nama, ruas, kelurahan..." value={search} onChange={(event) => setSearch(event.target.value)} />{search && <button onClick={() => setSearch("")} aria-label="Hapus pencarian">×</button>}</label>
                  <div className="lintas-filter-row">
                    {["Semua", "Beroperasi", "Tidak Beroperasi"].map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
                  </div>
                  <div className="lintas-list-toolbar"><strong>{loading ? "Memuat aset..." : `${filteredBridges.length} aset ditemukan`}</strong><div><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Urutkan aset"><option value="nama">Nama</option><option value="kondisi">Kondisi</option></select><button onClick={() => void loadData()} disabled={loading} title="Muat ulang">↻</button></div></div>
                  {error && <div className="lintas-error-box"><b>Data gagal dimuat</b><span>{error}</span><button onClick={() => void loadData()}>Coba lagi</button></div>}
                  <div className="lintas-asset-list">
                    {filteredBridges.map((bridge) => (
                      <article key={bridge.id} className={`lintas-asset-card ${selectedBridge?.id === bridge.id ? "active" : ""}`}>
                        <button className="lintas-asset-main" onClick={() => handleFlyTo(bridge)}>
                          {bridge.photoUrl ? <img src={bridge.photoUrl} alt={bridge.nama} loading="lazy" /> : <div className="lintas-asset-placeholder"><span>▤</span></div>}
                          <div className="lintas-asset-info"><strong>{bridge.nama}</strong><small>{bridge.kelurahan !== "Belum diisi" ? `${bridge.kelurahan}, ` : ""}{bridge.kemantren}</small><span className="lintas-status-pill">{bridge.status}</span></div>
                        </button>
                        <div className="lintas-asset-actions"><span className="lintas-condition">{bridge.kondisi}</span><button className="lintas-fly-button" onClick={() => handleFlyTo(bridge)}>Fly to ↗</button><button className="lintas-load-button" onClick={() => handleLoadModel(bridge)} disabled={!hasBridge3DModel(bridge)} title={hasBridge3DModel(bridge) ? "Muat model 3D" : "Model 3D belum tersedia"}>3D</button></div>
                      </article>
                    ))}
                    {!loading && filteredBridges.length === 0 && <div className="lintas-empty">Tidak ada aset yang cocok dengan pencarian.</div>}
                  </div>
                  <div className="lintas-sidebar-footer"><span>{updated ? `Update: ${updated}` : "Menunggu data"}</span><span>GeoJSON · Cloudflare R2</span></div>
                </div>
              )}

              {activeTool === "layers" && (
                <div className="lintas-feature-content">
                  <div className="lintas-section-title">Peta dasar</div>
                  <button className={`lintas-layer-choice ${basemap === "esri" ? "active" : ""}`} onClick={() => setBasemap("esri")}><span className="lintas-layer-preview satellite"/><span><b>Satellite imagery</b><small>Esri World Imagery</small></span><i>{basemap === "esri" ? "✓" : "○"}</i></button>
                  <button className={`lintas-layer-choice ${basemap === "osm" ? "active" : ""}`} onClick={() => setBasemap("osm")}><span className="lintas-layer-preview street"/><span><b>Street map</b><small>OpenStreetMap</small></span><i>{basemap === "osm" ? "✓" : "○"}</i></button>
                  <div className="lintas-section-title">Layer tematik</div>
                  <div className="lintas-layer-status"><span className="lintas-layer-dot"/><div><b>Inventaris jembatan</b><small>{mappedCount} titik koordinat valid</small></div><em>Aktif</em></div>
                  <div className="lintas-layer-status"><span className="lintas-layer-dot area"/><div><b>Batas administrasi kelurahan</b><small>Area referensi pada peta</small></div><em>Aktif</em></div>
                  <p className="lintas-panel-hint">Layer tematik mengikuti konfigurasi data pada viewer. Pengaturan visibilitas lanjutan dapat ditambahkan setelah sumber layer terpisah tersedia.</p>
                </div>
              )}

              {activeTool === "models" && (
                <div className="lintas-feature-content">
                  <div className="lintas-model-summary"><strong>{modelBridges.length}</strong><span>aset memiliki referensi model 3D</span></div>
                  <p className="lintas-panel-hint">Pilih aset untuk memusatkan kamera dan memuat model 3D yang tersedia.</p>
                  <div className="lintas-model-list">
                    {modelBridges.map((bridge) => <div className="lintas-model-item" key={bridge.id}><div className="lintas-model-icon">⬡</div><div><b>{bridge.nama}</b><small>{bridge.kelurahan}, {bridge.kemantren}</small><span>Model tersedia</span></div><button onClick={() => { handleFlyTo(bridge); handleLoadModel(bridge); }} title={`Tampilkan model ${bridge.nama}`}>Muat 3D ↗</button></div>)}
                    {modelBridges.length === 0 && <div className="lintas-empty">Belum ada referensi model 3D yang tersedia.</div>}
                  </div>
                  <div className="lintas-model-foot">Ketersediaan model mengikuti katalog aset 3D yang terdaftar.</div>
                </div>
              )}

              {activeTool === "analytics" && (
                <div className="lintas-feature-content">
                  <div className="lintas-overview-grid"><div><strong>{bridges.length}</strong><span>Total aset</span></div><div><strong>{bridges.filter((b) => b.status.toLowerCase() === "beroperasi").length}</strong><span>Beroperasi</span></div><div><strong>{bridges.filter((b) => b.status.toLowerCase() === "tidak beroperasi").length}</strong><span>Tidak beroperasi</span></div></div>
                  <div className="lintas-section-title">Distribusi kondisi jembatan</div>
                  {conditionStats.map((item) => <div className="lintas-analytics-row" key={item.label}><div><span>{item.label}</span><b>{item.count}</b></div><div className="lintas-bar-track"><i style={{ width: `${(item.count / maxConditionCount) * 100}%` }} /></div></div>)}
                  <p className="lintas-panel-hint">Ringkasan dihitung langsung dari atribut kondisi dan status pada GeoJSON yang sedang dimuat.</p>
                </div>
              )}

              {activeTool === "settings" && (
                <div className="lintas-feature-content">
                  <div className="lintas-section-title">Tampilan peta</div>
                  <div className="lintas-setting-row"><div><b>Basemap aktif</b><small>{basemap === "esri" ? "Esri World Imagery" : "OpenStreetMap"}</small></div><button onClick={() => setBasemap(basemap === "esri" ? "osm" : "esri")}>Ganti</button></div>
                  <div className="lintas-setting-row"><div><b>Mode layar</b><small>Perluas area visualisasi</small></div><button onClick={() => setFullscreen((value) => !value)}>{fullscreen ? "Normal" : "Layar penuh"}</button></div>
                  <div className="lintas-setting-row"><div><b>Sinkronisasi data</b><small>{updated || "Belum ada pembaruan"}</small></div><button onClick={() => void loadData()} disabled={loading}>{loading ? "Memuat..." : "Refresh"}</button></div>
                  <div className="lintas-section-title">Informasi sistem</div>
                  <div className="lintas-system-card"><span>Koordinat</span><b>WGS 84 · EPSG:4326</b><span>Sumber data</span><b>GeoJSON / Cloudflare R2</b><span>Engine visualisasi</span><b>CesiumJS</b></div>
                </div>
              )}
            </aside>
          )}

          {/* Ringkasan wilayah terpilih */}
          {selectedKelurahan && selectedKelurahanStats && (
            <aside className="lintas-kelurahan-summary">
              <div className="lintas-kelurahan-summary-head"><div><strong>{selectedKelurahan.nama}</strong><span>{selectedKelurahan.kemantren || "Kota Yogyakarta"}</span></div><button type="button" onClick={() => setSelectedKelurahan(null)} aria-label="Tutup statistik kelurahan">×</button></div>
              <div className="lintas-kelurahan-total"><strong>{selectedKelurahanStats.total}</strong><span>Jumlah jembatan</span></div>
              <div className="lintas-kelurahan-breakdown">{selectedKelurahanStats.counts.map((item) => <div key={item.label}><span>{item.label}</span><strong>{item.count}</strong></div>)}{selectedKelurahanStats.unknown > 0 && <div><span>Kondisi belum terklasifikasi</span><strong>{selectedKelurahanStats.unknown}</strong></div>}</div>
            </aside>
          )}

          {/* Kontrol spasial */}
          <div className="lintas-map-toolbar">
            <button type="button" className="lintas-map-tool" title="Reset orientasi kompas" onClick={() => setCompassSignal((value) => value + 1)}><span>🧭</span></button>
            <button type="button" className={`lintas-map-tool ${measurementMode === "distance" ? "active" : ""}`} title="Ukur jarak" onClick={() => startMeasurement(measurementMode === "distance" ? "none" : "distance")}><span>↔</span></button>
            <button type="button" className={`lintas-map-tool ${measurementMode === "area" ? "active" : ""}`} title="Ukur luas" onClick={() => startMeasurement(measurementMode === "area" ? "none" : "area")}><span>⬠</span></button>
            <button type="button" className={`lintas-map-tool ${measurementMode === "identify" ? "active" : ""}`} title="Identifikasi koordinat dan elevasi" onClick={() => startMeasurement(measurementMode === "identify" ? "none" : "identify")}><span>⌖</span></button>
            <button type="button" className="lintas-map-tool" title="Kembali ke inventaris" onClick={() => openTool("inventory")}><span>ⓘ</span></button>
          </div>

          {/* Inspector kontekstual hanya muncul setelah aset dipilih */}
          {showInspector && selectedBridge && (
            <aside className="lintas-inspector">
              <div className="lintas-inspector-heading"><span>BRIDGE ASSET · DETAIL</span><button onClick={() => setShowInspector(false)} aria-label="Tutup panel">×</button></div>
              <h2>{selectedBridge.nama}</h2><p>{selectedBridge.kelurahan}, {selectedBridge.kemantren}</p>
              {selectedBridge.photoUrl && <img className="lintas-inspector-photo" src={selectedBridge.photoUrl} alt={selectedBridge.nama} />}
              <div className="lintas-inspector-grid"><div><span>Kondisi</span><strong>{selectedBridge.kondisi}</strong></div><div><span>Status</span><strong>{selectedBridge.status}</strong></div><div><span>Kemantapan</span><strong>{selectedBridge.kemantapan}</strong></div><div><span>Kabupaten/Kota</span><strong>{selectedBridge.kabupaten}</strong></div><div><span>Ruas jalan</span><strong>{selectedBridge.ruasJalan}</strong></div><div><span>Koordinat</span><strong>{selectedBridge.longitude !== null && selectedBridge.latitude !== null ? `${selectedBridge.longitude.toFixed(6)}, ${selectedBridge.latitude.toFixed(6)}` : "Belum tersedia"}</strong></div></div>
              <button className="lintas-inspector-load" onClick={() => handleLoadModel(selectedBridge)} disabled={!hasBridge3DModel(selectedBridge)}>{hasBridge3DModel(selectedBridge) ? "Muat model 3D" : "Model 3D belum tersedia"}</button>
            </aside>
          )}

          <div className="lintas-map-bottom"><span>WGS 84 · EPSG:4326</span><span>{mappedCount} / {bridges.length} titik terpetakan</span><span>{basemap === "esri" ? "Satellite" : "OpenStreetMap"}</span></div>

          {(measurementMode !== "none" || measurementResult !== null) && (
            <div className="lintas-measure-panel">
              <div className="lintas-measure-heading"><strong>{measurementMode === "distance" ? "PENGUKURAN JARAK" : measurementMode === "area" ? "PENGUKURAN LUAS" : "IDENTIFIKASI TITIK"}</strong><button type="button" onClick={finishMeasurement} title="Selesai">×</button></div>
              <p>{measurementMode === "distance" ? "Klik beberapa titik pada peta untuk mengukur jarak." : measurementMode === "area" ? "Klik minimal tiga titik untuk membentuk area." : "Klik satu titik pada peta untuk melihat koordinat dan elevasi."}</p>
              {measurementResult && <div className="lintas-measure-result">
                {measurementMode === "distance" && measurementResult.distanceM !== undefined && <div><span>Total jarak</span><strong>{measurementResult.distanceM >= 1000 ? `${(measurementResult.distanceM / 1000).toFixed(3)} km` : `${measurementResult.distanceM.toFixed(2)} m`}</strong></div>}
                {measurementMode === "area" && measurementResult.areaM2 !== undefined && <div><span>Luas area</span><strong>{measurementResult.areaM2 >= 10000 ? `${(measurementResult.areaM2 / 10000).toFixed(4)} ha` : `${measurementResult.areaM2.toFixed(2)} m²`}</strong></div>}
                {measurementMode === "identify" && <>{measurementResult.longitude !== undefined && <div><span>Longitude</span><strong>{measurementResult.longitude.toFixed(7)}</strong></div>}{measurementResult.latitude !== undefined && <div><span>Latitude</span><strong>{measurementResult.latitude.toFixed(7)}</strong></div>}{measurementResult.elevationM !== undefined && <div><span>Elevasi DTM</span><strong>{measurementResult.elevationM.toFixed(2)} m</strong></div>}</>}
                {measurementMode !== "identify" && <div><span>Jumlah titik</span><strong>{measurementResult.pointCount}</strong></div>}
              </div>}
              <div className="lintas-measure-actions"><button type="button" onClick={clearMeasurement}>Hapus hasil</button>{measurementMode !== "identify" && <button type="button" onClick={finishMeasurement}>Selesai</button>}</div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

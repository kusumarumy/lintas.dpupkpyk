import type { BridgeData } from "./types";
import { r2Asset } from "@/lib/assets";

export const sardjito: BridgeData = {
  id: null,
  slug: "tungkak",
  name: "Jembatan Tungkak",

  identity: {
    roadNumber: "N_2051",
    roadName: "Jalan Kol. Sugiyono",
    village: "Keparakan",
    district: "Mergangsan",
    city: "Kota Yogyakarta",

    // Titik tengah bounding envelope CityGML
    latitude: -7.815547222222222,
    longitude: 110.37466111111111,

    latitudeText: `7°48'55.97" LS`,
    longitudeText: `110°22'28.78" BT`,

    yearBuilt: 0,
    operationalStatus: "-",
    riverValue: 0,
    riverCondition: "0",
  },

  dimensions: {
    length: 29,
    width: 15.3,
    spans: 1,
  },

  history: [{
      year: 2020,
      value: 3,
      note: "Rusak Berat",
    },
    {
      year: 2021,
      value: 3,
      note: "Rusak Berat",
    },
    {
      year: 2022,
      value: 3,
      note: "Rusak Berat",
    },
    {
      year: 2023,
      value: 3,
      note: "Rusak Berat",
    },
    {
      year: 2024,
      value: 3,
      note: "Rusak Berat",
    },],

  currentCondition: {
    score: 2,
    condition: "Rusak Sedang",
    stability: "Mantap",
    handlingPlan: "Memerlukan Perbaikan Berkala",
    construction: "Rangka Baja",
    damage: ["Cat Rangka Baja Secara Keseluruhan Sudah Mengelupas, Baja Penopang Lantai Jembatan Sudah Mengalami Krosi, Baja Tulangan Plat Lantai Sudah Terlihat dan Korosi"],
    recommendations: ["Pengecatan Kembali Rangka Baja, Membongkar Lantai Jembatan, Memperbaiki Rangka Baja Penopang Lantai (Dibangun Sejak 184,  Secara Umur Jembatan Sudah 40 Tahun, Umur Jembatan Rata-Rata Diprediksi 50 Tahun)"],
  },

  components: {
    superstructure: [
      {
        name: "Struktur Atas",
        type: "Struktur Baja Komposit",
        value: 2,
      },
      {
        name: "Sistem Lantai",
        type: "Aspal",
        value: 1,
      },
      {
        name: "Perlengkapan (Sandaran, Railing, Pipa Cucuran)",
        type: "Beton dan Pas. Bata",
        value: 1,
      },
    ],

    substructure: [
      {
        name: "Abutmen/Pilar",
        type: "Beton Bertulang",
        value: 2,
      },
      {
        name: "Pondasi",
        type: "Beton",
        value: 0,
      },
      {
        name: "Dinding Penahan",
        type: "Pasangan Batu",
        value: 0,
      },
    ],
  },

  model: {
    mainAssetId: 6204253,
  },

  photos: [
    {
    title: "Foto Jembatan Sardjito 1",
    url: r2Asset("landscape/sardjito.JPG"),
  },
    {
    title: "Foto Jembatan Sardjito 2",
    url: r2Asset("landscape/sardjito 2.jpeg"),
  },
    {
    title: "Foto Jembatan Sardjito 3",
    url: r2Asset("landscape/sardjito 3.jpeg"),
  },
    {
    title: "Foto Jembatan Sardjito 4",
    url: r2Asset("landscape/sardjito4.jpeg"),
  },
  ],

  documents: [
    {
      title: "Dokumen Teknis Jembatan Sardjito",
      type: "pdf",
      url: r2Asset("Jembatan Sardjito.pdf", "data"),
    },
    {
      title: "Data DWG Jembatan Sardjito",
      type: "zip",
      url: r2Asset("jembatan_sardjito.zip", "data"),
    },
  ],
};

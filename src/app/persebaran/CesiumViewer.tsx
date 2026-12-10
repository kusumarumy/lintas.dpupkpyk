
// =========================================================
// DIGITAL TWIN - MODEL 3D LIFECYCLE
// =========================================================

useEffect(() => {
  const viewer = viewerRef.current;
  const Cesium = cesiumRef.current;
  const activeBridge = selectedBridge;

  if (
    !viewer ||
    viewer.isDestroyed() ||
    !Cesium ||
    activeBridge === null ||
    modelSignal <= 0
  ) {
    return;
  }

  // Gunakan referensi non-null untuk seluruh proses async.
  const bridge: BridgeMapItem = activeBridge;

  const requestId = ++modelLoadSequenceRef.current;
  let cancelled = false;
  const newTilesets: any[] = [];

  const isRequestActive = () =>
    !cancelled &&
    requestId === modelLoadSequenceRef.current &&
    !viewer.isDestroyed();

  async function loadBridge3D() {
    try {
      // 1. Validasi koordinat.
      if (
        bridge.longitude === null ||
        bridge.latitude === null
      ) {
        console.warn(
          "[Digital Twin] Koordinat tidak tersedia:",
          bridge.nama
        );
        return;
      }

      // 2. Ambil ID model.
      const assetIds = getBridgeAssetIds(bridge);

      if (assetIds.length === 0) {
        console.info(
          "[Digital Twin] Model 3D belum tersedia:",
          bridge.nama
        );
        return;
      }

      console.info(
        "[Digital Twin] Memulai pemuatan:",
        bridge.nama,
        assetIds
      );

      // 3. Siapkan DTM.
      if (!terrainLoadedRef.current) {
        try {
          await ensureTerrainLoaded(Cesium, viewer);

          console.info(
            "[Digital Twin] DTM berhasil disiapkan."
          );
        } catch (terrainError) {
          console.warn(
            "[Digital Twin] DTM belum tersedia:",
            terrainError
          );
        }
      }

      if (!isRequestActive()) return;

      // 4. Muat model 3D dari Cesium Ion.
      for (const assetId of assetIds) {
        if (!isRequestActive()) return;

        console.info(
          "[Digital Twin] Memuat asset:",
          assetId
        );

        const tileset =
          await Cesium.Cesium3DTileset.fromIonAssetId(
            assetId
          );

        // Cegah model lama muncul setelah pilihan jembatan berubah.
        if (!isRequestActive()) {
          if (tileset && !tileset.isDestroyed?.()) {
            tileset.destroy();
          }
          return;
        }

        tileset.maximumScreenSpaceError = 8;
        tileset.maximumNumberOfLoadedTiles = 1000;
        tileset.dynamicScreenSpaceError = true;

        viewer.scene.primitives.add(tileset);

        newTilesets.push(tileset);
        loadedTilesetsRef.current = [...newTilesets];

        viewer.scene.requestRender();

        console.info(
          "[Digital Twin] Asset berhasil ditambahkan:",
          assetId
        );
      }

      if (!isRequestActive() || newTilesets.length === 0) {
        return;
      }

      // 5. Arahkan kamera ke model.
      const primaryTileset = newTilesets[0];

      const radius = Math.max(
        primaryTileset.boundingSphere?.radius ?? 0,
        40
      );

      await viewer.flyTo(primaryTileset, {
        duration: 2,
        offset: new Cesium.HeadingPitchRange(
          0,
          Cesium.Math.toRadians(-28),
          Math.max(140, radius * 2.6)
        ),
      });

      if (!isRequestActive()) return;

      console.info(
        "[Digital Twin] Model selesai ditampilkan:",
        bridge.nama
      );

    } catch (error) {
      if (isRequestActive()) {
        console.error(
          "[Digital Twin] Gagal memuat model:",
          bridge.nama,
          error
        );
      }

      // Bersihkan tileset jika proses pemuatan gagal.
      if (!viewer.isDestroyed()) {
        for (const tileset of newTilesets) {
          if (
            tileset &&
            !tileset.isDestroyed?.() &&
            viewer.scene.primitives.contains(tileset)
          ) {
            viewer.scene.primitives.remove(tileset);
          }
        }

        viewer.scene.requestRender();
      }

      if (requestId === modelLoadSequenceRef.current) {
        loadedTilesetsRef.current = [];
      }
    }
  }

  void loadBridge3D();

  return () => {
    cancelled = true;

    if (modelLoadSequenceRef.current === requestId) {
      modelLoadSequenceRef.current += 1;
    }
  };
}, [modelSignal]);

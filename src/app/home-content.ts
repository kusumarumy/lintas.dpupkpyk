/**
 * LINTAS — Beranda (redesain)
 * Disajikan sebagai string HTML. Seluruh gaya ada di legacy-home.css dan
 * di-scope dengan .lintas-home-content.
 *
 * Catatan: toggle 2D/3D di bagian #viewer murni CSS (radio + :checked),
 * jadi tetap jalan walau HTML disuntikkan lewat dangerouslySetInnerHTML.
 */
const homeContent = `
<div class="home-landing">

  <!-- HERO -->
  <section class="hero" aria-labelledby="lintas-hero-title">
    <img class="hero-bg" src="assets/profil.JPG" fetchpriority="high"
         alt="Tampilan udara kawasan jembatan di Kota Yogyakarta">
    <div class="hero-shade"></div>
    <div class="hero-grid" aria-hidden="true"></div>

    <div class="hero-inner">
      <div class="hero-copy">
        <p class="hero-agency">Dikelola Dinas PUPKP Kota Yogyakarta</p>
        <h1 id="lintas-hero-title">Mengenal infrastruktur jembatan Yogyakarta, dari peta hingga model 3D.</h1>
        <p class="lead">
          LINTAS menyatukan data atribut, lokasi, dan visualisasi jembatan dalam
          satu platform geospasial untuk pengelolaan, pemantauan, dan perencanaan.
        </p>
        <div class="hero-actions">
          <a href="/persebaran" class="btn btn-gold">
            <span>Buka peta jembatan</span>
            <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
          </a>
          <a href="#viewer" class="btn btn-ghost">Lihat cara kerjanya</a>
        </div>
      </div>

      <nav class="hero-index" aria-label="Layanan LINTAS">
        <a href="/persebaran" class="hero-link">
          <i class="bi bi-map" aria-hidden="true"></i>
          <span><strong>Persebaran jembatan</strong><small>Peta 2D lokasi dan atribut jembatan</small></span>
        </a>
        <a href="/pemodelan-3d" class="hero-link">
          <i class="bi bi-box" aria-hidden="true"></i>
          <span><strong>Pemodelan 3D</strong><small>Model jembatan dan lingkungan sekitar</small></span>
        </a>
        <a href="/statistika" class="hero-link">
          <i class="bi bi-bar-chart-line" aria-hidden="true"></i>
          <span><strong>Statistika</strong><small>Jumlah, kondisi, dan klasifikasi</small></span>
        </a>
      </nav>
    </div>
  </section>

  <!-- VIEWER 2D / 3D -->
  <section id="viewer" class="viewer" aria-labelledby="viewer-title">
    <div class="wrap viewer-grid">
      <div class="viewer-copy">
        <p class="kicker">Visualisasi 2D dan 3D</p>
        <h2 id="viewer-title">Satu jembatan, dua cara melihatnya.</h2>
        <p class="sub">
          Mulai dari peta untuk menemukan lokasi dan membaca atributnya, lalu
          masuk ke model tiga dimensi untuk memeriksa bentuk jembatan dan
          kondisi lingkungan di sekitarnya.
        </p>
        <ul class="checks">
          <li><i class="bi bi-check2-circle" aria-hidden="true"></i><span>Temukan jembatan di peta dan buka data atributnya.</span></li>
          <li><i class="bi bi-check2-circle" aria-hidden="true"></i><span>Putar dan perbesar model 3D untuk melihat struktur dari berbagai sisi.</span></li>
          <li><i class="bi bi-check2-circle" aria-hidden="true"></i><span>Satu sumber data untuk peta, model, dan statistik.</span></li>
        </ul>
        <a href="/pemodelan-3d" class="btn btn-gold"><span>Jelajahi model 3D</span><i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>
      </div>

      <div class="vui" role="group" aria-label="Pratinjau tampilan 2D dan 3D">
        <input type="radio" name="vmode" id="vm2d" checked>
        <input type="radio" name="vmode" id="vm3d">

        <div class="vbar">
          <span class="vdots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="vtitle">Pratinjau tampilan</span>
          <div class="vswitch">
            <label for="vm2d">Peta 2D</label>
            <label for="vm3d">Model 3D</label>
          </div>
        </div>

        <div class="vstage">
          <svg class="vs v2d" viewBox="0 0 400 250" role="img" aria-label="Ilustrasi peta 2D dengan titik lokasi jembatan di sepanjang sungai">
            <path class="riv" d="M-10 165 C70 110 130 205 215 150 S340 85 410 115"/>
            <path class="rd" d="M15 40 L185 128 L395 55"/>
            <path class="rd" d="M55 245 L170 132 L305 235"/>
            <path class="rd" d="M255 0 L235 140"/>
            <g class="pin"><circle cx="118" cy="150" r="5"/><circle class="ring" cx="118" cy="150" r="5"/></g>
            <g class="pin"><circle cx="228" cy="146" r="5"/><circle class="ring" cx="228" cy="146" r="5"/></g>
            <g class="pin"><circle cx="318" cy="104" r="5"/><circle class="ring" cx="318" cy="104" r="5"/></g>
            <g class="pin"><circle cx="62" cy="178" r="5"/><circle class="ring" cx="62" cy="178" r="5"/></g>
            <text class="lbl" x="236" y="132">Jembatan</text>
          </svg>

          <svg class="vs v3d" viewBox="0 0 400 250" role="img" aria-label="Ilustrasi model 3D jembatan kabel dengan dua pilon">
            <path class="wat" d="M10 205 H390 M30 220 H370 M55 235 H345"/>
            <path class="pyl" d="M135 175 V52 M265 175 V52"/>
            <path class="cab" d="M135 52 L45 175 M135 52 L70 175 M135 52 L95 175 M135 52 L120 175 M135 52 L160 175 M135 52 L185 175 M265 52 L215 175 M265 52 L240 175 M265 52 L280 175 M265 52 L305 175 M265 52 L330 175 M265 52 L355 175"/>
            <path class="deck" d="M20 175 H380"/>
            <path class="pier" d="M135 175 V205 M265 175 V205"/>
            <text class="lbl" x="150" y="40">Pilon</text>
            <text class="lbl" x="300" y="195">Lantai jembatan</text>
          </svg>
        </div>

        <div class="vfoot">
          <span><i class="bi bi-layers" aria-hidden="true"></i>Atribut jembatan</span>
          <span><i class="bi bi-geo-alt" aria-hidden="true"></i>Lokasi</span>
          <span><i class="bi bi-box" aria-hidden="true"></i>Model 3D</span>
          <small>Ilustrasi. Viewer interaktif tersedia di halaman Persebaran dan Pemodelan 3D.</small>
        </div>
      </div>
    </div>
  </section>

  <!-- TENTANG -->
  <section id="tentang-lintas" class="about" aria-labelledby="about-title">
    <div class="wrap about-grid">
      <figure class="about-img">
        <img src="assets/background.jpg" alt="Kawasan Tugu Yogyakarta" loading="lazy">
        <figcaption>Kota Yogyakarta</figcaption>
      </figure>
      <div>
        <p class="kicker">Tentang LINTAS</p>
        <h2 id="about-title">Informasi terpadu untuk infrastruktur yang terpantau.</h2>
        <p><strong>Layanan Informasi Jembatan Kota Yogyakarta (LINTAS)</strong> adalah platform digital internal yang dikembangkan oleh <strong>Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman Kota Yogyakarta</strong>.</p>
        <p>LINTAS menyajikan pemodelan tiga dimensi jembatan, kondisi lingkungan sekitar, dan informasi pendukung untuk membantu pengelolaan, pemantauan, serta perencanaan.</p>
      </div>
    </div>
  </section>

  <!-- LAYANAN -->
  <section id="fitur" class="features" aria-labelledby="features-title">
    <div class="wrap">
      <div class="features-head">
        <p class="kicker">Layanan</p>
        <h2 id="features-title">Pilih cara menjelajahi data jembatan.</h2>
      </div>

      <div class="bento">
        <a href="/persebaran" class="card card-main">
          <span class="card-ic"><i class="bi bi-map" aria-hidden="true"></i></span>
          <div class="card-body">
            <p class="tag">Peta dan model</p>
            <h3>Persebaran jembatan</h3>
            <p>Lihat lokasi seluruh jembatan di peta, telusuri atributnya, lalu lanjutkan ke model 3D dari titik yang sama.</p>
            <span class="go">Buka peta <i class="bi bi-arrow-up-right" aria-hidden="true"></i></span>
          </div>
        </a>

        <a href="/pemodelan-3d" class="card">
          <span class="card-ic"><i class="bi bi-box" aria-hidden="true"></i></span>
          <div class="card-body">
            <p class="tag">Visualisasi</p>
            <h3>Pemodelan jembatan 3D</h3>
            <p>Periksa bentuk jembatan dan informasi pendukungnya dalam tiga dimensi.</p>
            <span class="go">Buka model <i class="bi bi-arrow-up-right" aria-hidden="true"></i></span>
          </div>
        </a>

        <a href="/statistika" class="card">
          <span class="card-ic"><i class="bi bi-bar-chart-line" aria-hidden="true"></i></span>
          <div class="card-body">
            <p class="tag">Data</p>
            <h3>Statistika jembatan</h3>
            <p>Jumlah, kondisi, dan klasifikasi jembatan di Kota Yogyakarta.</p>
            <span class="go">Buka statistika <i class="bi bi-arrow-up-right" aria-hidden="true"></i></span>
          </div>
        </a>
      </div>

      <p class="note"><i class="bi bi-shield-lock" aria-hidden="true"></i>Layanan internal LINTAS memerlukan login pengguna.</p>
    </div>
  </section>

  <!-- FOOTER -->
  <footer class="footer">
    <div class="footer-main">
      <div class="footer-top">
        <div class="footer-id">
          <div class="footer-logos">
            <img src="assets/logo.png" alt="Logo DPUPKP Kota Yogyakarta" loading="lazy">
            <img src="assets/jogja.png" alt="Logo Pemerintah Kota Yogyakarta" loading="lazy">
          </div>
          <div class="footer-agency">
            <p class="footer-label">Pengelola platform</p>
            <h2>Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman</h2>
            <p>Pemerintah Kota Yogyakarta</p>
          </div>
        </div>

        <div class="footer-contact">
          <div>
            <p class="footer-label">Hubungi kami</p>
            <h3>Kontak dan informasi</h3>
          </div>
          <div class="social">
            <a href="https://youtube.com/@dinaspupkpkotayogyakarta" aria-label="YouTube" target="_blank" rel="noopener noreferrer"><i class="bi bi-youtube"></i></a>
            <a href="https://www.instagram.com/dpupkpkotajogja" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><i class="bi bi-instagram"></i></a>
            <a href="https://pu.jogjakota.go.id/" aria-label="Situs web DPUPKP" target="_blank" rel="noopener noreferrer"><i class="bi bi-globe"></i></a>
            <a href="mailto:puperkim@jogjakota.go.id" aria-label="Email"><i class="bi bi-envelope-fill"></i></a>
          </div>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2025 Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman Kota Yogyakarta. Seluruh hak cipta dilindungi.</span>
    </div>
  </footer>

</div>
`;

export default homeContent;

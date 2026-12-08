
const homeContent = `
<div class="home-landing">

  <section class="hero-section" aria-labelledby="lintas-hero-title">
    <img class="hero-background" src="assets/profil.JPG" alt="Tampilan udara kawasan jembatan Kota Yogyakarta">
    <div class="hero-overlay"></div>
    <div class="hero-grid-pattern" aria-hidden="true"></div>

    <div class="hero-inner">
      <div class="hero-copy" data-aos="fade-up">
        <div class="hero-eyebrow">
          <span class="hero-eyebrow-mark"><i class="bi bi-crosshair"></i></span>
          <span>SISTEM INFORMASI GEOSPASIAL</span>
        </div>

        <h1 id="lintas-hero-title">
          <span class="hero-title-white">Layanan Informasi</span>
          <span class="hero-title-yellow">Jembatan Kota</span>
          <span class="hero-title-white">Yogyakarta <span class="hero-acronym">(LINTAS)</span></span>
        </h1>

        <div class="hero-title-line"></div>

        <p class="hero-description">
          Satu platform digital untuk mengenali, memantau, dan memahami
          kondisi infrastruktur jembatan Kota Yogyakarta melalui informasi geospasial.
        </p>

        <div class="hero-actions">
          <a href="/persebaran" class="hero-cta">
            <i class="bi bi-map-fill"></i>
            <span>Jelajahi WebGIS</span>
            <i class="bi bi-arrow-up-right"></i>
          </a>

          <a href="#tentang-lintas" class="hero-secondary-link">
            Kenali LINTAS <i class="bi bi-arrow-down"></i>
          </a>
        </div>

        <div class="hero-meta">
          <span class="hero-meta-line"></span>
          <span>DINAS PUPKP KOTA YOGYAKARTA</span>
        </div>
      </div>

      <aside class="hero-info-card" data-aos="fade-left" data-aos-delay="150">
        <div class="hero-info-heading">
          <span class="status-dot"></span>
          <span>RUANG INFORMASI LINTAS</span>
        </div>

        <div class="hero-info-item">
          <div class="hero-info-icon"><i class="bi bi-cone-striped"></i></div>
          <div><strong>Data Jembatan</strong><span>Informasi infrastruktur</span></div>
          <i class="bi bi-arrow-up-right item-arrow"></i>
        </div>

        <div class="hero-info-item">
          <div class="hero-info-icon"><i class="bi bi-geo-alt"></i></div>
          <div><strong>Data Geospasial</strong><span>Lokasi dan persebaran</span></div>
          <i class="bi bi-arrow-up-right item-arrow"></i>
        </div>

        <div class="hero-info-item">
          <div class="hero-info-icon"><i class="bi bi-box"></i></div>
          <div><strong>Model Tiga Dimensi</strong><span>Visualisasi infrastruktur</span></div>
          <i class="bi bi-arrow-up-right item-arrow"></i>
        </div>

        <div class="hero-card-footer">
          <span>GEOSPATIAL</span><span>•</span><span>INFRASTRUCTURE</span>
        </div>
      </aside>
    </div>

    <a href="#tentang-lintas" class="hero-scroll-indicator">
      <span class="scroll-mouse"><i class="bi bi-mouse"></i></span>
      <span class="scroll-label">SCROLL UNTUK MENJELAJAHI</span>
      <i class="bi bi-chevron-down scroll-chevron"></i>
    </a>

    <svg class="hero-wave" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,64 C230,12 420,22 650,57 C900,96 1160,68 1440,18 L1440,100 L0,100 Z" fill="#ffffff"/>
    </svg>
  </section>

  <section id="tentang-lintas" class="about-section">
    <div class="about-container">

      <div class="about-visual" data-aos="fade-right">
        <div class="about-image-frame">
          <img src="assets/background.jpg" alt="Jembatan dan kawasan Kota Yogyakarta" class="about-image">
        </div>

        <div class="about-image-caption">
          <span class="caption-icon"><i class="bi bi-pin-map-fill"></i></span>
          <span><strong>Infrastruktur Jembatan</strong><small>Kota Yogyakarta</small></span>
        </div>

        <div class="about-coordinate">
          <i class="bi bi-crosshair2"></i> GEO-INFORMATION
        </div>
      </div>

      <div class="about-right" data-aos="fade-left">
        <div class="section-kicker"><span></span> MENGENAL LINTAS</div>

        <div class="about-heading">
          <h2>Informasi Terpadu,<br><span>Infrastruktur Terpantau.</span></h2>
          <div class="about-underline"></div>
        </div>

        <p>
          <strong>Layanan Informasi Jembatan Kota Yogyakarta (LINTAS)</strong>
          merupakan platform digital internal yang dikembangkan oleh
          <strong>Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman Kota Yogyakarta.</strong>
        </p>

        <p>
          LINTAS menyajikan pemodelan tiga dimensi jembatan, kondisi lingkungan
          sekitar, serta informasi pendukung lainnya untuk mendukung proses
          pengelolaan, pemantauan, dan perencanaan infrastruktur jembatan.
        </p>

        <div class="about-highlight">
          <span class="about-highlight-icon"><i class="bi bi-layers"></i></span>
          <span>
            <strong>Data dalam satu ruang informasi</strong>
            <small>Menghubungkan informasi atribut, lokasi, dan visualisasi infrastruktur.</small>
          </span>
        </div>
      </div>

    </div>
  </section>

  <section id="fitur" class="features-section">
    <div class="features-container">

      <div class="features-heading" data-aos="fade-up">
        <div class="section-kicker section-kicker-center">
          <span></span> LAYANAN DIGITAL <span></span>
        </div>

        <h2>Jelajahi Fitur <strong>LINTAS</strong></h2>
        <p>Pilih layanan untuk memperoleh informasi infrastruktur jembatan Kota Yogyakarta.</p>
      </div>

      <div class="features-grid">

        <a href="/statistika" class="feature-card" data-aos="fade-up">
          <div class="feature-card-top">
            <span class="feature-number">01</span>
            <span class="feature-icon"><i class="bi bi-bar-chart-line"></i></span>
          </div>
          <div class="feature-card-content">
            <span class="feature-label">DATA & ANALISIS</span>
            <h3>Statistika Jembatan</h3>
            <p>Informasi statistik jumlah, kondisi, dan klasifikasi jembatan di Kota Yogyakarta.</p>
          </div>
          <div class="feature-card-link">
            <span>Lihat layanan</span><i class="bi bi-arrow-up-right"></i>
          </div>
        </a>

        <a href="/persebaran" class="feature-card feature-card-primary" data-aos="fade-up" data-aos-delay="100">
          <div class="feature-card-top">
            <span class="feature-number">02</span>
            <span class="feature-icon"><i class="bi bi-geo-alt"></i></span>
          </div>
          <div class="feature-card-content">
            <span class="feature-label">INFORMASI SPASIAL</span>
            <h3>Persebaran Jembatan</h3>
            <p>Visualisasi lokasi dan persebaran geografis infrastruktur jembatan melalui WebGIS.</p>
          </div>
          <div class="feature-card-link">
            <span>Lihat layanan</span><i class="bi bi-arrow-up-right"></i>
          </div>
        </a>

        <a href="/pemodelan-3d" class="feature-card" data-aos="fade-up" data-aos-delay="200">
          <div class="feature-card-top">
            <span class="feature-number">03</span>
            <span class="feature-icon"><i class="bi bi-box"></i></span>
          </div>
          <div class="feature-card-content">
            <span class="feature-label">VISUALISASI DIGITAL</span>
            <h3>Pemodelan Jembatan 3D</h3>
            <p>Visualisasi model tiga dimensi dan informasi pendukung infrastruktur jembatan.</p>
          </div>
          <div class="feature-card-link">
            <span>Lihat layanan</span><i class="bi bi-arrow-up-right"></i>
          </div>
        </a>

      </div>

      <div class="features-note">
        <i class="bi bi-shield-lock"></i>
        <span>Layanan internal LINTAS memerlukan autentikasi pengguna.</span>
      </div>
    </div>
  </section>

  <footer class="footer-custom">
    <div class="footer-top">
      <div class="footer-container">

        <div class="footer-left">
          <img src="assets/logo.png" alt="Logo DPUPKP Kota Yogyakarta" class="footer-logo">
          <div>
            <strong>Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman</strong>
            <p>Kota Yogyakarta</p>
          </div>
        </div>

        <div class="footer-right">
          <div>
            <span class="footer-kicker">TERHUBUNG DENGAN KAMI</span>
            <h3>Kontak & Informasi</h3>
          </div>

          <div class="social-links">
            <a href="https://youtube.com/@dinaspupkpkotayogyakarta" class="social-icon" aria-label="YouTube"><i class="bi bi-youtube"></i></a>
            <a href="https://www.instagram.com/dpupkpkotajogja" class="social-icon" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
            <a href="https://pu.jogjakota.go.id/" class="social-icon" aria-label="Website DPUPKP"><i class="bi bi-globe"></i></a>
            <a href="mailto:puperkim@jogjakota.go.id" class="social-icon" aria-label="Email"><i class="bi bi-envelope-fill"></i></a>
          </div>
        </div>

      </div>
    </div>

    <div class="footer-bottom">
      <span>© 2025 Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman Kota Yogyakarta</span>
      <span class="footer-bottom-tag">LINTAS · INFORMASI GEOSPASIAL</span>
    </div>
  </footer>

</div>
`;

export default homeContent;

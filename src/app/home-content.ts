
const homeContent = `
<div class="home-landing">

  <!-- HERO -->
  <section class="hero-section" aria-labelledby="lintas-hero-title">
    <img class="hero-background" src="assets/profil.JPG" alt="Tampilan udara kawasan infrastruktur Kota Yogyakarta">
    <div class="hero-overlay"></div>
    <div class="hero-grid-pattern" aria-hidden="true"></div>
    <div class="hero-glow hero-glow-one" aria-hidden="true"></div>
    <div class="hero-glow hero-glow-two" aria-hidden="true"></div>

    <div class="hero-coordinate" aria-hidden="true">
      <span>07°47' LS</span><span>110°22' BT</span>
    </div>

    <div class="hero-inner">
      <div class="hero-copy" data-aos="fade-up">
        <div class="hero-eyebrow">
          <span class="hero-eyebrow-mark"><i class="bi bi-crosshair"></i></span>
          <span>SISTEM INFORMASI GEOSPASIAL</span>
          <span class="hero-eyebrow-line"></span>
        </div>

        <div class="hero-overline">INFRASTRUCTURE INTELLIGENCE PLATFORM</div>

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

      <aside class="hero-info-card" data-aos="fade-left" data-aos-delay="150" aria-label="Cakupan informasi LINTAS">
        <div class="hero-info-heading">
          <span class="status-dot"></span>
          <span>RUANG INFORMASI LINTAS</span>
          <span class="hero-info-index">01 — 03</span>
        </div>

        <div class="hero-info-item">
          <div class="hero-info-icon"><i class="bi bi-bar-chart-line"></i></div>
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
          <span class="hero-card-live"><i></i> DIGITAL PLATFORM</span>
        </div>
      </aside>
    </div>

    <div class="hero-bottom-line" aria-hidden="true">
      <span>YOGYAKARTA</span>
      <span>GEOSPATIAL INFORMATION SYSTEM</span>
      <span>EST. DPUPKP</span>
    </div>

    <a href="#tentang-lintas" class="hero-scroll-indicator" aria-label="Gulir ke bagian Tentang LINTAS">
      <span class="scroll-mouse"><i class="bi bi-mouse"></i></span>
      <span class="scroll-label">SCROLL UNTUK MENJELAJAHI</span>
      <i class="bi bi-chevron-down scroll-chevron"></i>
    </a>

    <svg class="hero-wave" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,64 C230,12 420,22 650,57 C900,96 1160,68 1440,18 L1440,100 L0,100 Z" fill="#f3f7fb"/>
    </svg>
  </section>

  <!-- TENTANG LINTAS -->
  <section id="tentang-lintas" class="about-section">
    <div class="about-background-grid" aria-hidden="true"></div>

    <div class="about-container">
      <div class="about-visual" data-aos="fade-right">
        <div class="about-visual-top">
          <span><i class="bi bi-broadcast"></i> GEOSPATIAL OVERVIEW</span>
          <span class="about-visual-status"><i></i> LINTAS SYSTEM</span>
        </div>

        <div class="about-image-frame">
          <img src="assets/background.jpg" alt="Kawasan Kota Yogyakarta" class="about-image">
          <div class="about-image-overlay"></div>
          <div class="about-image-caption">
            <span class="about-caption-icon"><i class="bi bi-geo-alt-fill"></i></span>
            <span><strong>KOTA YOGYAKARTA</strong><small>INFRASTRUCTURE SPATIAL DATA</small></span>
          </div>
          <div class="about-image-corner about-corner-tl"></div>
          <div class="about-image-corner about-corner-tr"></div>
          <div class="about-image-corner about-corner-bl"></div>
          <div class="about-image-corner about-corner-br"></div>
        </div>

        <div class="about-coordinate">
          <i class="bi bi-crosshair2"></i>
          <span>GEO-INFORMATION</span>
          <span class="about-coordinate-line"></span>
          <span>YOGYAKARTA, ID</span>
        </div>
      </div>

      <div class="about-right" data-aos="fade-left">
        <div class="section-kicker"><span></span> MENGENAL LINTAS <span class="section-kicker-number">01 / ABOUT</span></div>

        <div class="about-heading">
          <h2>Informasi Terpadu,<br><span>Infrastruktur Terpantau.</span></h2>
          <div class="about-underline"></div>
        </div>

        <p><strong>Layanan Informasi Jembatan Kota Yogyakarta (LINTAS)</strong> merupakan platform digital internal yang dikembangkan oleh <strong>Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman Kota Yogyakarta.</strong></p>

        <p>LINTAS menyajikan pemodelan tiga dimensi jembatan, kondisi lingkungan sekitar, serta informasi pendukung lainnya untuk mendukung proses pengelolaan, pemantauan, dan perencanaan infrastruktur jembatan.</p>

        <div class="about-highlight">
          <span class="about-highlight-icon"><i class="bi bi-layers"></i></span>
          <span><strong>Data dalam satu ruang informasi</strong><small>Menghubungkan informasi atribut, lokasi, dan visualisasi infrastruktur.</small></span>
          <i class="bi bi-arrow-up-right about-highlight-arrow"></i>
        </div>

        <div class="about-bottom-meta">
          <span><i class="bi bi-shield-check"></i> INFORMASI TERINTEGRASI</span>
          <span><i class="bi bi-globe2"></i> BERBASIS GEOSPASIAL</span>
        </div>
      </div>
    </div>
  </section>

  <!-- ALUR INFORMASI -->
  <section class="workflow-section">
    <div class="workflow-container">
      <div class="workflow-heading" data-aos="fade-up">
        <div class="section-kicker section-kicker-center">
          <span></span> EKOSISTEM INFORMASI <span></span>
        </div>
        <p class="workflow-overline">FROM DATA TO SPATIAL INSIGHT</p>
        <h2>Satu Platform,<br><span>Beragam Sudut Pandang.</span></h2>
        <p class="workflow-intro">
          LINTAS menghubungkan informasi infrastruktur jembatan dalam satu
          lingkungan digital yang mudah ditelusuri dan divisualisasikan.
        </p>
      </div>

      <div class="workflow-grid">
        <article class="workflow-card" data-aos="fade-up" data-aos-delay="0">
          <div class="workflow-card-top">
            <span class="workflow-number">01</span>
            <span class="workflow-icon"><i class="bi bi-database"></i></span>
          </div>
          <span class="workflow-label">INFORMASI</span>
          <h3>Data Infrastruktur</h3>
          <p>Informasi atribut dan karakteristik jembatan sebagai bagian dari basis informasi infrastruktur.</p>
          <div class="workflow-card-bottom"><span>DATA & ATRIBUT</span><i class="bi bi-arrow-up-right"></i></div>
        </article>

        <article class="workflow-card workflow-card-featured" data-aos="fade-up" data-aos-delay="100">
          <div class="workflow-card-top">
            <span class="workflow-number">02</span>
            <span class="workflow-icon"><i class="bi bi-geo-alt"></i></span>
          </div>
          <span class="workflow-label">LOKASI</span>
          <h3>Informasi Geospasial</h3>
          <p>Informasi lokasi dan persebaran jembatan yang disajikan melalui pendekatan WebGIS.</p>
          <div class="workflow-card-bottom"><span>DATA SPASIAL</span><i class="bi bi-arrow-up-right"></i></div>
        </article>

        <article class="workflow-card" data-aos="fade-up" data-aos-delay="200">
          <div class="workflow-card-top">
            <span class="workflow-number">03</span>
            <span class="workflow-icon"><i class="bi bi-box"></i></span>
          </div>
          <span class="workflow-label">VISUALISASI</span>
          <h3>Model Tiga Dimensi</h3>
          <p>Visualisasi objek jembatan dalam bentuk tiga dimensi beserta informasi pendukungnya.</p>
          <div class="workflow-card-bottom"><span>VISUALISASI 3D</span><i class="bi bi-arrow-up-right"></i></div>
        </article>
      </div>
    </div>
  </section>

  <!-- FITUR -->
  <section id="fitur" class="features-section">
    <div class="features-background-glow" aria-hidden="true"></div>

    <div class="features-container">
      <div class="features-heading" data-aos="fade-up">
        <div class="section-kicker section-kicker-center"><span></span> LAYANAN DIGITAL <span></span></div>
        <div class="features-overline">EXPLORE THE PLATFORM</div>
        <h2>Jelajahi Fitur <strong>LINTAS</strong></h2>
        <p>Pilih layanan untuk memperoleh informasi infrastruktur jembatan Kota Yogyakarta.</p>
      </div>

      <div class="features-grid">
        <a href="/statistika" class="feature-card" data-aos="fade-up" data-aos-delay="0">
          <div class="feature-card-top">
            <span class="feature-number">01</span>
            <span class="feature-icon"><i class="bi bi-bar-chart-line"></i></span>
          </div>
          <div class="feature-card-content">
            <span class="feature-label">DATA & ANALISIS</span>
            <h3>Statistika Jembatan</h3>
            <p>Informasi statistik jumlah, kondisi, dan klasifikasi jembatan di Kota Yogyakarta.</p>
          </div>
          <div class="feature-card-link"><span>Lihat layanan</span><i class="bi bi-arrow-up-right"></i></div>
          <div class="feature-card-decoration" aria-hidden="true">01</div>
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
          <div class="feature-card-link"><span>Lihat layanan</span><i class="bi bi-arrow-up-right"></i></div>
          <div class="feature-card-decoration" aria-hidden="true">02</div>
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
          <div class="feature-card-link"><span>Lihat layanan</span><i class="bi bi-arrow-up-right"></i></div>
          <div class="feature-card-decoration" aria-hidden="true">03</div>
        </a>
      </div>

      <div class="features-note">
        <span class="features-note-icon"><i class="bi bi-shield-lock"></i></span>
        <span>Layanan internal LINTAS memerlukan autentikasi pengguna.</span>
        <span class="features-note-tag">RESTRICTED ACCESS</span>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer class="footer-custom">
    <div class="footer-main">
      <div class="footer-container">
        <div class="footer-identity">
          <div class="footer-logos">
            <img src="assets/logo.png" alt="Logo DPUPKP Kota Yogyakarta" class="footer-logo footer-logo-dpupkp">
            <img src="assets/jogja.png" alt="Logo Pemerintah Kota Yogyakarta" class="footer-logo footer-logo-jogja">
          </div>

          <div class="footer-agency">
            <span class="footer-kicker">PENGELOLA PLATFORM</span>
            <h2>Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman</h2>
            <p>Pemerintah Kota Yogyakarta</p>
          </div>
        </div>

        <div class="footer-contact">
          <div class="footer-contact-heading">
            <span class="footer-kicker">TERHUBUNG DENGAN KAMI</span>
            <h3>Kontak & Informasi</h3>
            <p>Ikuti kanal resmi dan informasi instansi.</p>
          </div>

          <div class="social-links">
            <a href="https://youtube.com/@dinaspupkpkotayogyakarta" class="social-icon" aria-label="YouTube" target="_blank" rel="noopener noreferrer"><i class="bi bi-youtube"></i></a>
            <a href="https://www.instagram.com/dpupkpkotajogja" class="social-icon" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><i class="bi bi-instagram"></i></a>
            <a href="https://pu.jogjakota.go.id/" class="social-icon" aria-label="Website DPUPKP" target="_blank" rel="noopener noreferrer"><i class="bi bi-globe"></i></a>
            <a href="mailto:puperkim@jogjakota.go.id" class="social-icon" aria-label="Email"><i class="bi bi-envelope-fill"></i></a>
          </div>
        </div>
      </div>

      <div class="footer-divider"></div>

      <div class="footer-signature">
        <span class="footer-signature-mark"></span>
        <span>LAYANAN INFORMASI JEMBATAN KOTA YOGYAKARTA</span>
        <span class="footer-signature-right">GEOSPATIAL INFORMATION SYSTEM</span>
      </div>
    </div>

    <div class="footer-bottom">
      <span>© 2025 Dinas Pekerjaan Umum, Perumahan dan Kawasan Permukiman Kota Yogyakarta. Seluruh hak cipta dilindungi.</span>
      <span class="footer-bottom-tag">LINTAS <i class="bi bi-dot"></i> INFORMASI GEOSPASIAL</span>
    </div>
  </footer>

</div>
`;

export default homeContent;

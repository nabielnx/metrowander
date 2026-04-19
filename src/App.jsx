import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'

/* ── ICONS ── */
const I = {
  discover: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>,
  cards: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>,
  nope: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  yes: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  garage: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="16" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>,
  pin: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  car: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0 0 13.7 5H10.3a2 2 0 0 0-1.6.9L6 9l-2.5 1.1C2.7 10.3 2 11.1 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>,
  wa: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
}

/* ── DATA ── */
const STORIES = [
  { img: '/images/hero-skyline.png', title: 'Jakarta\nTanpa\nBatas', desc: 'Sisi lain ibukota yang belum kamu kenal.' },
  { img: '/images/pkg-nighttour.png', title: 'City\nLights', desc: 'Nikmati gemerlap metropolitan di malam hari.' },
  { img: '/images/pkg-kotatua.png', title: 'Jejak\nBatavia', desc: 'Menelusuri warisan sejarah yang melegenda.' }
]

const CATEGORIES = ['Semua', 'City', 'Sejarah', 'Malam', 'Alam']

const PKGS = [
  { id: 1, category: 'Sejarah', img: '/images/semarang_kota_lama.png', badge: 'Best Seller', badgeCls: 'hot', title: 'Semarang Heritage Walk', dest: 'Lawang Sewu & Kota Lama', vehicle: 'Toyota HiAce', price: 'Rp 450k', locId: 1, duration: '1 Hari', slots: 5, rating: 4.9, reviews: 312, topReview: '"Guide-nya sangat informatif, pengalaman luar biasa!" — Rina A.', itinerary: ['06:00 Meeting Point Hotel', '07:00 Lawang Sewu', '09:00 Kota Lama & Taman Srigunting', '11:00 Sam Poo Kong', '12:30 Makan Siang Lumpia Gang Lombok', '14:00 Kembali ke Hotel'], includes: ['Transportasi AC', 'Guide Lokal', 'Makan Siang', 'Tiket Masuk', 'Air Mineral'], excludes: ['Tiket Pesawat', 'Penginapan', 'Tips Guide'] },
  { id: 2, category: 'Alam', img: '/images/dieng_telaga_warna.png', badge: 'Adventure', badgeCls: 'adv', title: 'Explore Dieng Plateau', dest: 'Sikidang & Telaga Warna', vehicle: 'Minibus Mercedes', price: 'Rp 550k', locId: 2, duration: '2H 1M', slots: 2, rating: 4.8, reviews: 189, topReview: '"Sunrise di Dieng bikin speechless. Worth it banget!" — Budi K.', itinerary: ['Hari 1: 05:00 Berangkat dari Semarang', '10:00 Candi Arjuna & Museum Kailasa', '12:00 Makan Siang', '14:00 Telaga Warna', '16:00 Check-in Homestay', 'Hari 2: 04:00 Sunrise Sikunir', '07:00 Kawah Sikidang', '10:00 Kembali ke Semarang'], includes: ['Transportasi AC', 'Guide', '1 Malam Homestay', '2x Makan', 'Tiket Masuk'], excludes: ['Tiket Pesawat', 'Snack Pribadi'] },
  { id: 3, category: 'Sejarah', img: '/images/borobudur.png', badge: 'Popular', badgeCls: 'pop', title: 'Borobudur Sunrise', dest: 'Borobudur & Prambanan', vehicle: 'Toyota HiAce', price: 'Rp 750k', locId: 3, duration: '1 Hari', slots: 8, rating: 4.9, reviews: 524, topReview: '"Bucket list checked! Sunrise Borobudur memang juara." — Sarah D.', itinerary: ['03:30 Jemput di Hotel Yogyakarta', '04:30 Tiba di Borobudur', '05:15 Sunrise Session', '07:00 Eksplorasi Candi', '09:00 Sarapan', '10:30 Candi Prambanan', '13:00 Makan Siang', '14:30 Kembali ke Hotel'], includes: ['Transportasi AC', 'Tiket Sunrise', 'Tiket Prambanan', 'Sarapan & Makan Siang', 'Guide Bersertifikat'], excludes: ['Tiket Pesawat', 'Hotel', 'Tips Guide'] },
  { id: 4, category: 'Alam', img: '/images/malang.png', badge: 'Exclusive', badgeCls: 'exc', title: 'Bromo & Malang Tour', dest: 'Gunung Bromo & Jodipan', vehicle: 'Jeep 4x4', price: 'Rp 950k', locId: 4, duration: '3H 2M', slots: 1, rating: 5.0, reviews: 98, topReview: '"Jeep ride ke Bromo seru banget, pelayanan top!" — Dimas P.', itinerary: ['Hari 1: Tiba di Malang, City Tour Jodipan', 'Hari 2: 02:00 Jeep ke Bromo, Sunrise Penanjakan', '07:00 Kawah Bromo, Pasir Berbisik', '12:00 Kembali & Makan Siang', 'Hari 3: Air Terjun Tumpak Sewu, Kembali'], includes: ['Jeep 4x4', '2 Malam Hotel', 'Guide', '3x Makan', 'Semua Tiket Masuk', 'Dokumentasi'], excludes: ['Tiket Pesawat', 'Asuransi Perjalanan'] },
  { id: 5, category: 'City', img: '/images/jakarta_scbd.png', badge: 'Must Visit', badgeCls: 'pop', title: 'Jakarta City Lights', dest: 'Monas & SCBD', vehicle: 'Minibus Mercedes', price: 'Rp 450k', locId: 5, duration: '1 Hari', slots: 10, rating: 4.7, reviews: 456, topReview: '"Night tour Jakarta keren, foto-foto di SCBD aesthetic!" — Anisa M.', itinerary: ['08:00 Meeting Point Monas', '09:30 Museum Nasional', '11:30 Kota Tua & Museum Fatahillah', '13:00 Makan Siang di Cafe Batavia', '15:00 Masjid Istiqlal & Katedral', '17:00 SCBD & Bundaran HI', '19:00 Selesai'], includes: ['Transportasi AC', 'Guide', 'Makan Siang', 'Tiket Museum', 'Air Mineral'], excludes: ['Makan Malam', 'Tips Guide'] }
]

const FLEET = [
  { img: '/images/fleet-hiace.png', name: 'HiAce Premio', tag: 'Nyaman di Setiap Jalan', specs: ['10–14 Orang', 'AC', 'WiFi', 'USB'] },
  { img: '/images/fleet-doubledecker.png', name: 'Double Decker', tag: 'Lihat Jakarta dari Atas', specs: ['30-40 Orang', 'Open Roof', 'Audio Guide'] },
  { img: '/images/fleet-mercedes.png', name: 'Mercedes Sprinter', tag: 'Eksklusif & Elegan', specs: ['20-25 Orang', 'Leather Seat', 'Toilet'] },
  { img: '/images/fleet-escooter.png', name: 'E-Scooter', tag: 'Explore Bebas & Santai', specs: ['1 Orang', 'Eco-Friendly', 'GPS'] }
]

/* ── COMPONENTS ── */

/* ── MAP MODE (Replaces Discover) ── */
const MAP_LOCATIONS = [
  { id: 1, name: 'Lawang Sewu, Semarang', type: 'Sejarah & Budaya', desc: 'Ikon bersejarah peninggalan kolonial Belanda di Semarang.', lat: -6.9828, lng: 110.4108, img: '/images/semarang.png', imgs: ['/images/semarang.png', '/images/semarang_kota_lama.png', '/images/semarang_sam_poo_kong.png'] },
  { id: 2, name: 'Dieng Plateau', type: 'Alam & Pegunungan', desc: 'Kawasan vulkanik aktif dengan pemandangan dan candi kuno.', lat: -7.2031, lng: 109.9045, img: '/images/dieng.png', imgs: ['/images/dieng.png', '/images/dieng_telaga_warna.png', '/images/dieng_sikidang.png'] },
  { id: 3, name: 'Borobudur & Prambanan', type: 'Warisan Dunia', desc: 'Mahakarya arsitektur candi Buddha dan Hindu terbesar.', lat: -7.6079, lng: 110.2038, img: '/images/borobudur.png', imgs: ['/images/borobudur.png', '/images/prambanan_temple.png', '/images/borobudur_detail.png'] },
  { id: 4, name: 'Malang', type: 'City & Nature', desc: 'Kota sejuk dengan pesona alam pegunungan dan tata kota rapi.', lat: -7.9797, lng: 112.6304, img: '/images/malang.png', imgs: ['/images/malang.png', '/images/malang_waterfall.png', '/images/malang_jodipan.png'] },
  { id: 5, name: 'Jakarta Metropolitan', type: 'City & Modern', desc: 'Jelajahi gemerlap ibukota, mulai dari wisata sejarah Kota Tua hingga megahnya SCBD.', lat: -6.2088, lng: 106.8456, img: '/images/jakarta_monas.png', imgs: ['/images/jakarta_monas.png', '/images/jakarta_scbd.png', '/images/pkg-kotatua.png'] },
]

function MapController({ activeLoc }) {
  const map = useMap();
  useEffect(() => {
    if (activeLoc) {
      map.flyTo([activeLoc.lat, activeLoc.lng], 10, { duration: 1.5 });
    } else {
      map.flyTo([-7.5, 110.5], 7, { duration: 1.5 });
    }
  }, [activeLoc, map]);
  return null;
}

function MapMode({ onNavigateToTours }) {
  const [activeLoc, setActiveLoc] = useState(null)
  const [activeImg, setActiveImg] = useState(0)
  const galleryRef = useRef(null)

  const center = [-7.5, 110.5]
  const zoom = 7

  useEffect(() => {
    setActiveImg(0)
    if (galleryRef.current) galleryRef.current.scrollLeft = 0
  }, [activeLoc])

  const handleGalleryScroll = () => {
    const el = galleryRef.current
    if (!el) return
    const idx = Math.round(el.scrollLeft / (el.scrollWidth / (activeLoc?.imgs?.length || 1)))
    setActiveImg(idx)
  }

  return (
    <div className="map-mode fade-in">
      <div className="map-header" style={{ pointerEvents: 'none' }}>
        <h2>Peta Destinasi</h2>
        <p>Eksplorasi Jangkauan MetroWander</p>
      </div>

      <div className="map-container" style={{ padding: 0 }}>
        <MapContainer center={center} zoom={zoom} style={{ width: '100%', height: '100%', zIndex: 1 }} zoomControl={true} attributionControl={true}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <MapController activeLoc={activeLoc} />
          {MAP_LOCATIONS.map(loc => {
            const isActive = activeLoc?.id === loc.id;
            const markerHtml = `<div class="hotspot-dot ${isActive ? 'active' : ''}" style="position:absolute; left:0; top:0; display:flex; flex-direction:column; align-items:center; gap:6px; transform:translate(-26px, -52px);"><div class="marker-image-container"><img src="${loc.img}" alt="${loc.name}" draggable="false"></div><span class="dot-label" style="${isActive ? 'color: var(--accent); opacity: 1;' : ''}">${loc.name}</span></div>`;
            
            return (
              <Marker 
                key={loc.id} 
                position={[loc.lat, loc.lng]} 
                eventHandlers={{
                  click: () => setActiveLoc(loc),
                }}
                icon={L.divIcon({
                  className: 'custom-map-marker',
                  html: markerHtml,
                  iconSize: [0, 0],
                  iconAnchor: [0, 0]
                })}
              >
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Location Bottom Sheet */}
      {activeLoc && (
        <div className="loc-sheet slide-up">
          <button className="close-sheet" onClick={() => setActiveLoc(null)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <div className="gallery-scroller" ref={galleryRef} onScroll={handleGalleryScroll}>
            {activeLoc.imgs.map((src, i) => <img key={i} src={src} alt="" draggable="false" />)}
          </div>
          <div className="gallery-dots">
            {activeLoc.imgs.map((_, i) => <span key={i} className={activeImg === i ? 'active' : ''} />)}
          </div>
          <div className="loc-info">
            <span className="loc-type">{activeLoc.type}</span>
            <h3>{activeLoc.name}</h3>
            <p>{activeLoc.desc}</p>
            <button 
              className="book-loc-btn"
              onClick={() => onNavigateToTours(activeLoc.id)}
            >
              Lihat Paket Tour
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SwipeCard({ pkg, onBook, onDetail }) {
  return (
    <div className="swipe-card">
      <img src={pkg.img} className="swipe-card-img" alt={pkg.title} draggable="false" />
      <div className={`badge ${pkg.badgeCls}`}>{pkg.badge}</div>

      <div className="swipe-card-info">
        <div>
          <div className="swipe-card-rating">★ {pkg.rating} <span>({pkg.reviews} ulasan)</span></div>
          <div className="swipe-card-title">{pkg.title}</div>
          <div className="swipe-card-meta">
            <span>{I.pin} {pkg.dest}</span>
            <span>{I.car} {pkg.vehicle} &bull; {pkg.duration}</span>
          </div>
          <div className="swipe-card-review">"{pkg.topReview.split('"')[1]}" <em>— {pkg.topReview.split('—')[1]}</em></div>
        </div>
        <div className="swipe-card-bottom">
          <div className="price">{pkg.price}</div>
          <div className={`slots-info ${pkg.slots <= 2 ? 'warning' : ''}`}>
            Sisa {pkg.slots} slot
          </div>
        </div>
        <div className="swipe-card-actions">
          <button className="detail-btn" onClick={(e) => { e.stopPropagation(); onDetail(pkg); }}>Lihat Detail</button>
          <button className="book-btn-card" onClick={(e) => { e.stopPropagation(); onBook(pkg); }}>Pesan Sekarang</button>
        </div>
      </div>
    </div>
  )
}

function ItineraryModal({ pkg, onClose, onBook }) {
  return (
    <div className="itin-modal fade-in">
      <div className="itin-content slide-up">
        <button className="close-corp" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>

        <img src={pkg.img} className="itin-hero" alt={pkg.title} />

        <div className="itin-body">
          <span className="loc-type">{pkg.category}</span>
          <h2>{pkg.title}</h2>
          <div className="itin-stats">
            <span>★ {pkg.rating} ({pkg.reviews})</span>
            <span>&bull;</span>
            <span>{pkg.duration}</span>
            <span>&bull;</span>
            <span>{pkg.price}/pax</span>
          </div>

          <h3>Jadwal Perjalanan</h3>
          <ol className="timeline">
            {pkg.itinerary.map((step, i) => <li key={i}>{step}</li>)}
          </ol>

          <div className="incl-excl">
            <div className="incl">
              <h4>✓ Termasuk</h4>
              <ul>{pkg.includes.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </div>
            <div className="excl">
              <h4>✗ Tidak Termasuk</h4>
              <ul>{pkg.excludes.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </div>
          </div>

          <button className="submit-book" onClick={() => onBook(pkg)}>
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a5.8 5.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.88 11.88 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413z"/></svg>
            Pesan via WhatsApp
          </button>
        </div>
      </div>
    </div>
  )
}

function ToursMode({ onBook, onDetail, filterLocId }) {
  const [activeCategory, setActiveCategory] = useState('Semua')
  
  const filteredPkgs = filterLocId 
    ? PKGS.filter(p => p.locId === filterLocId)
    : (activeCategory === 'Semua' ? PKGS : PKGS.filter(p => p.category === activeCategory))

  return (
    <div className="tours-mode fade-in">
      {!filterLocId && (
        <>
          <div className="promo-banner">
            <span className="promo-icon">🔥</span>
            <span>Early Bird <strong>Diskon 20%</strong> — booking sebelum akhir bulan!</span>
          </div>
          <div className="category-nav">
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                className={`cat-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </>
      )}
      
      <div className="deck-container" style={{ marginTop: filterLocId ? '85px' : '0' }}>
        {filteredPkgs.map((pkg) => (
          <SwipeCard 
            key={pkg.id} 
            pkg={pkg} 
            onBook={onBook}
            onDetail={onDetail}
          />
        ))}
        
        {filteredPkgs.length === 0 && (
          <div className="empty-deck fade-in">
            {I.cards}
            <h3>Belum ada paket di kategori ini</h3>
          </div>
        )}
      </div>

      <div className="swipe-hint fade-in">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 8l4 4-4 4M7 16l-4-4 4-4M3 12h18"/></svg>
      </div>
    </div>
  )
}

function GarageMode({ onBook }) {
  return (
    <div className="garage-mode fade-in">
      <div className="garage-bg-glow" />
      <div className="garage-header">
        <h2>Showroom Armada</h2>
        <p>Swipe Kiri-Kanan</p>
      </div>

      <div className="garage-scroller">
        {FLEET.map((f, i) => (
          <div className="garage-item" key={i}>
            <div className="garage-img-container">
              <img src={f.img} alt={f.name} />
            </div>
            <div className="garage-info">
              <h3>{f.name}</h3>
              <p>{f.tag}</p>
              <div className="specs">
                {f.specs.map(s => <span className="spec-tag" key={s}>{s}</span>)}
              </div>
              <button 
                className="book-armada-btn" 
                onClick={() => onBook({ title: `Sewa ${f.name}`, vehicle: f.name, price: 'Harga Menyesuaikan', image: f.img, category: 'Sewa' })}
              >
                Cek Ketersediaan
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── BOOKING MODAL ── */
function BookingModal({ pkg, onClose }) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [pax, setPax] = useState(2)
  const [vehicle, setVehicle] = useState(pkg.vehicle || 'Toyota HiAce')

  const handleBook = () => {
    const text = `Halo MetroWander! Saya ingin pesan:%0A%0A*Layanan:* ${pkg.title}%0A*Tanggal:* ${startDate ? startDate + ' s/d ' + (endDate || '...') : 'Belum ditentukan'}%0A*Peserta:* ${pax} Orang%0A*Armada:* ${vehicle}%0A%0AMohon info lebih lanjut, terima kasih.`
    window.open(`https://wa.me/6281234567890?text=${text}`, '_blank')
  }

  return (
    <div className="booking-modal fade-in">
      <div className="booking-content slide-up">
        <button className="close-corp" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>

        <div className="booking-header">
           <img src={pkg.img || pkg.image} alt={pkg.title} />
           <div className="bh-info">
             <h2>{pkg.title}</h2>
             <p>{pkg.price}</p>
           </div>
        </div>

        <div className="booking-form">
           <div className="form-group row">
             <div>
               <label>Mulai Tanggal</label>
               <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
             </div>
             <div>
               <label>Sampai Tanggal</label>
               <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
             </div>
           </div>

           <div className="form-group">
             <label>Jumlah Peserta (Pax)</label>
             <div className="counter">
               <button onClick={() => setPax(p => Math.max(1, p-1))}>-</button>
               <span>{pax}</span>
               <button onClick={() => setPax(p => p+1)}>+</button>
             </div>
           </div>

           <div className="form-group">
             <label>Pilihan Armada</label>
             <select value={vehicle} onChange={e => setVehicle(e.target.value)}>
               <option value="Toyota HiAce">Toyota HiAce (Kapasitas 14)</option>
               <option value="Toyota Alphard">Toyota Alphard (Kapasitas 5)</option>
               <option value="Innova Zenix">Innova Zenix (Kapasitas 6)</option>
               <option value="Medium Bus">Medium Bus (Kapasitas 30)</option>
             </select>
           </div>
        </div>

        <button className="submit-book" onClick={handleBook}>
           <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a5.8 5.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.88 11.88 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413z"/></svg>
           Lanjutkan ke WhatsApp
        </button>
      </div>
    </div>
  )
}

function CorporateModal({ onClose }) {
  const [openFaq, setOpenFaq] = useState(null)
  const faqs = [
    { q: 'Bagaimana cara pembayaran?', a: 'Kami menerima transfer bank (BCA, Mandiri, BNI), virtual account, dan pembayaran korporat via invoice NET 30.' },
    { q: 'Apakah bisa custom itinerary?', a: 'Tentu! Tim kami akan bantu rancang itinerary sesuai kebutuhan. Hubungi kami via WhatsApp untuk konsultasi gratis.' },
    { q: 'Minimal berapa orang untuk booking?', a: 'Minimum 2 orang untuk paket reguler, 10 orang untuk paket korporat/MICE.' },
    { q: 'Bagaimana kebijakan pembatalan?', a: 'Pembatalan H-7: refund 100%. H-3: refund 50%. Kurang dari H-3: tidak ada refund. Force majeure dikecualikan.' },
  ]
  return (
    <div className="corp-modal fade-in">
      <div className="corp-content slide-up">
        <button className="close-corp" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        
        <h2>MetroWander Group</h2>
        <p className="corp-subtitle">PT MetroWander Pariwisata Global</p>

        <div className="stats-bar">
          <div className="stat-item"><strong>500+</strong><span>Event</span></div>
          <div className="stat-item"><strong>10K+</strong><span>Tamu</span></div>
          <div className="stat-item"><strong>50+</strong><span>Perusahaan</span></div>
          <div className="stat-item"><strong>4.9</strong><span>Rating</span></div>
        </div>

        <div className="corp-section">
          <h3>Profil Perusahaan</h3>
          <p>MetroWander Jakarta adalah agen perjalanan korporat premium yang berfokus pada pengalaman urban tanpa batas. Kami telah melayani lebih dari 500+ klien B2B dan 10,000+ wisatawan domestik maupun internasional sejak 2018.</p>
        </div>

        <div className="corp-section">
          <h3>Layanan B2B & MICE</h3>
          <p>Kami menyediakan layanan korporat komprehensif untuk Corporate Gathering, Outbound, Meeting, Incentive, Convention, dan Exhibition (MICE) dengan armada eksklusif dan standar operasional bintang 5.</p>
        </div>

        <div className="corp-section">
          <h3>Dipercaya Oleh</h3>
          <div className="client-logos">
            <span className="client-tag">Pertamina</span>
            <span className="client-tag">Telkom Indonesia</span>
            <span className="client-tag">Bank Mandiri</span>
            <span className="client-tag">Unilever</span>
            <span className="client-tag">Astra International</span>
            <span className="client-tag">GoTo Group</span>
          </div>
        </div>

        <div className="corp-section">
          <h3>FAQ</h3>
          {faqs.map((faq, i) => (
            <div className={`faq-item ${openFaq === i ? 'open' : ''}`} key={i}>
              <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                {faq.q}
                <span className="faq-arrow">{openFaq === i ? '−' : '+'}</span>
              </button>
              {openFaq === i && <p className="faq-a">{faq.a}</p>}
            </div>
          ))}
        </div>

        <div className="corp-section">
          <h3>Kantor Pusat</h3>
          <p>Gedung Sahid Sudirman Center Lt. 42<br/>Jl. Jend. Sudirman Kav. 86, Jakarta Pusat 10220<br/>cs@metrowander.co.id</p>
        </div>

        <div className="corp-footer">
          <a href="#">Syarat & Ketentuan</a>
          <span>&bull;</span>
          <a href="#">Kebijakan Privasi</a>
          <span>&bull;</span>
          <a href="#">Karier</a>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [mode, setMode] = useState('tours')
  const [showCorp, setShowCorp] = useState(false)
  const [bookingPackage, setBookingPackage] = useState(null)
  const [activeTourLocId, setActiveTourLocId] = useState(null)
  const [itineraryPkg, setItineraryPkg] = useState(null)

  const navigateToTours = (locId) => {
    setActiveTourLocId(locId);
    setMode('tours');
  }

  return (
    <div className="app-container">
      {/* GLOBAL HEADER (Corporate Standard) */}
      <header className="global-header">
        <div className="logo">MetroWander.</div>
        <button className="burger-btn" onClick={() => setShowCorp(true)} aria-label="Menu Perusahaan">
          <span className="burger-text">Tentang Kami</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </header>

      {/* Dynamic Content Based on Mode */}
      {mode === 'discover' && <MapMode onNavigateToTours={navigateToTours} />}
      {mode === 'tours' && <ToursMode onBook={setBookingPackage} onDetail={setItineraryPkg} filterLocId={activeTourLocId} />}
      {mode === 'garage' && <GarageMode onBook={setBookingPackage} />}

      {/* The Dial Navigation */}
      <nav className="dial-nav">
        <button className={`dial-btn ${mode === 'discover' ? 'active' : ''}`} onClick={() => setMode('discover')}>
          {I.discover} Peta
        </button>
        <button className={`dial-btn ${mode === 'tours' && !activeTourLocId ? 'active' : ''}`} onClick={() => { setActiveTourLocId(null); setMode('tours'); }}>
          {I.cards} Paket
        </button>
        <button className={`dial-btn ${mode === 'garage' ? 'active' : ''}`} onClick={() => setMode('garage')}>
          {I.garage} Armada
        </button>
        
        <div className="nav-divider"></div>
        
        <a href="https://wa.me/6281234567890" target="_blank" className="dial-wa-btn" aria-label="WhatsApp">
          {I.wa}
        </a>
      </nav>

      {/* Corporate Info Modal */}
      {showCorp && <CorporateModal onClose={() => setShowCorp(false)} />}
      
      {/* Itinerary Detail Modal */}
      {itineraryPkg && <ItineraryModal pkg={itineraryPkg} onClose={() => setItineraryPkg(null)} onBook={(pkg) => { setItineraryPkg(null); setBookingPackage(pkg); }} />}

      {/* Booking Form Modal */}
      {bookingPackage && <BookingModal pkg={bookingPackage} onClose={() => setBookingPackage(null)} />}
    </div>
  )
}

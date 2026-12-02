import React from 'react'
import './LandingPage.css'
import SponsorsMarquee from '../../components/SponsorsMarquee/SponsorsMarquee'

// Logos y assets recibidos
import logoCodevco from '../../assets/images/logo-codevco.png'
import logoIcon from '../../assets/images/logo-icon.png'
import speakersBanner from '../../assets/images/speakers-banner.jpg'
import mascotChill from '../../assets/images/mascot-fox-chill.jpg'
import mascotHype from '../../assets/images/mascot-fox-hype.jpg'
import { GGJ_OFFICIAL_URL } from '../../constants/programs'

export default function LandingPage({ onGoToRegister, onGoToGeneralRegister, onGoToAdmin }) {
  const ggjOfficialUrl = GGJ_OFFICIAL_URL

  return (
    <div className="landing-container">
      {/* Barra de navegación superior */}
      <header className="navbar">
        <div className="nav-brand">
          <img src={logoIcon} alt="Codevco Icon" className="nav-logo-icon" />
          <img src={logoCodevco} alt="CODEVCO" className="nav-logo-codevco" />
          <span className="nav-tag">GGJ 2027</span>
        </div>
        <ul className="nav-links">
          <li><a href="#about">Acerca de</a></li>
          <li><a href="#speakers">Speakers</a></li>
          <li><a href="#venue">Sede Bogotá</a></li>
          <li><a href="#faq">Preguntas</a></li>
          <li>
            <a
              href={ggjOfficialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-cta-btn"
            >
              Sitio Global GGJ
            </a>
          </li>
        </ul>
      </header>

      {/* Hero Section con la estética Wireframe / Console Card */}
      <section className="hero-wrapper" id="home">
        <div className="hero-console-card">
          <div className="hero-content-col">
            <div className="hero-badge-row">
              <span className="hero-badge-pill bogota">📍 Bogotá, Colombia</span>
              <span className="hero-badge-pill">Global Game Jam 2027</span>
              <span className="hero-badge-pill dates">Enero 2027</span>
            </div>

            <h1 className="hero-title">
              GGJ27 <span className="highlight">BOGOTÁ</span> <br />
              <span className="accent-jam">CODEVCO</span>
            </h1>

            <p className="hero-description">
              El evento de desarrollo y creación de videojuegos más grande del planeta llega a Bogotá.
              Únete a 48 horas intensivas de creatividad, diseño, música y programación junto a la
              comunidad más activa de desarrolladores de Colombia.
            </p>

            <div className="hero-actions">
              {onGoToRegister && (
                <button
                  type="button"
                  onClick={onGoToRegister}
                  className="btn-primary"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #0284c7)' }}
                >
                  Inscripción Estudiantes U. Sergio Arboleda 🎓
                </button>
              )}
              {onGoToGeneralRegister && (
                <button
                  type="button"
                  onClick={onGoToGeneralRegister}
                  className="btn-primary"
                  style={{ background: 'linear-gradient(135deg, #ca8a04, #ea580c)' }}
                >
                  Registro General (Externos) 🌍
                </button>
              )}
              <a
                href={ggjOfficialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Sitio Oficial GGJ 🚀
              </a>
              <a href="#speakers" className="btn-secondary">
                Speakers 🎙️
              </a>
            </div>
          </div>

          <div className="hero-visual-card">
            <img
              src={mascotHype}
              alt="Mascota GGJ27 Bogotá CODEVCO"
              className="hero-mascot-img"
            />
            <div className="hero-floating-stat">
              <div className="stat-num">48h</div>
              <div className="stat-label">Non-Stop<br />Game Jam</div>
            </div>
          </div>
        </div>
      </section>

      {/* Cinta continua de Patrocinadores / Aliados */}
      <SponsorsMarquee />

      {/* Métricas y resumen del evento en 2 columnas */}
      <section className="stats-strip">
        <div className="stat-box">
          <h3>48 Horas</h3>
          <p>Para crear un videojuego completo en equipo</p>
        </div>
        <div className="stat-box">
          <h3>100%</h3>
          <p>Comunidad y colaboración en Bogotá</p>
        </div>
        <div className="stat-box">
          <h3>Multidisciplinar</h3>
          <p>Programadores, artistas, músicos, diseñadores y testers</p>
        </div>
        <div className="stat-box">
          <h3>Global</h3>
          <p>Conectados con miles de desarrolladores en todo el mundo</p>
        </div>
      </section>

      {/* Convocatoria de Speakers */}
      <section className="section" id="speakers">
        <div className="speakers-banner-card">
          <div className="speakers-text">
            <span className="section-tag">Convocatoria Abierta</span>
            <h2>Se buscan <span>speakers</span> para GGJ27</h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: '1.6' }}>
              ¿Tienes conocimientos o experiencia en la industria de videojuegos que quieras compartir?
              Estamos calentando motores para la Global Game Jam 2027.
            </p>

            <div className="speakers-categories">
              <span className="cat-chip">• Conferencia</span>
              <span className="cat-chip">• Charla</span>
              <span className="cat-chip">• Masterclass</span>
              <span className="cat-chip">• Podcast</span>
            </div>

            <a
              href={ggjOfficialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ background: '#38bdf8', color: '#0f172a' }}
            >
              Postular mi propuesta
            </a>
          </div>

          <div className="speakers-img-box">
            <img src={speakersBanner} alt="Convocatoria Speakers GGJ27 Bogotá" />
          </div>
        </div>
      </section>

      {/* Qué es y Cómo Funciona */}
      <section className="section" id="about">
        <div className="section-header">
          <span className="section-tag">¿De qué se trata?</span>
          <h2 className="section-title">La experiencia Global Game Jam</h2>
          <p className="section-subtitle">
            Un fin de semana diseñado para innovar, experimentar ideas fuera de la caja y conectar con la industria.
          </p>
        </div>

        <div className="details-grid">
          <div className="detail-card">
            <div className="card-icon">💡</div>
            <h3>Tema Secreto</h3>
            <p>
              El tema central del jam se revela al inicio del evento de forma sincronizada a nivel mundial. A partir de allí, ¡la imaginación manda!
            </p>
          </div>

          <div className="detail-card">
            <div className="card-icon gold">🤝</div>
            <h3>Forma tu Equipo</h3>
            <p>
              No importa si llegas solo o con amigos: ayudamos a conectar desarrolladores para formar equipos balanceados con talento diverso.
            </p>
          </div>

          <div className="detail-card">
            <div className="card-icon red">🎮</div>
            <h3>Publica tu Juego</h3>
            <p>
              Al finalizar las 48 horas, todos los proyectos son subidos a la plataforma oficial de Global Game Jam para que el mundo entero los juegue.
            </p>
          </div>
        </div>
      </section>

      {/* Acerca de CODEVCO y los organizadores */}
      <section className="section" id="venue">
        <div className="community-panel">
          <div>
            <div className="community-badge">
              <img src={logoIcon} alt="Icono" style={{ width: 22, height: 22 }} />
              ORGANIZADOR LOCAL
            </div>
            <h2>CODEVCO</h2>
            <h3 style={{ fontSize: '1.2rem', color: '#b45309', marginBottom: '1rem', fontWeight: 700 }}>
              Colectivo de Desarrollo de Videojuegos Colombianos
            </h3>
            <p>
              Somos una comunidad sin ánimo de lucro dedicada a empoderar, apoyar y visibilizar el ecosistema de creación de videojuegos en Colombia.
              Organizamos jams, talleres técnicos, conferencias y encuentros de networking para que nuevos creadores y estudios consolidados crezcan juntos.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <a
                href={ggjOfficialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Conocer la sede en GGJ
              </a>
            </div>
          </div>

          <div className="community-logos-group">
            <img src={logoCodevco} alt="CODEVCO Logo Oficial" className="brand-full-logo" />
            <img src={mascotChill} alt="Fox Gamer CODEVCO" style={{ width: '100%', maxWidth: '280px', borderRadius: '16px' }} />
          </div>
        </div>
      </section>

      {/* Preguntas Frecuentes (FAQ) */}
      <section className="section" id="faq">
        <div className="section-header">
          <span className="section-tag">Resolviendo Dudas</span>
          <h2 className="section-title">Preguntas Frecuentes</h2>
        </div>

        <div className="faq-grid">
          <div className="faq-item">
            <h4>¿Necesito experiencia previa para participar?</h4>
            <p>¡No! Los Game Jams son el mejor lugar para aprender. Si eres principiante, estudiante o entusiasta, encontrarás mentores y compañeros listos para colaborar.</p>
          </div>
          <div className="faq-item">
            <h4>¿Qué herramientas o motores puedo utilizar?</h4>
            <p>Eres libre de usar cualquier motor (Unity, Unreal Engine, Godot, GameMaker, construct) o frameworks web e incluso juegos analógicos/de mesa.</p>
          </div>
          <div className="faq-item">
            <h4>¿Quién se queda con los derechos de mi juego?</h4>
            <p>Tú y tu equipo son 100% dueños de la propiedad intelectual de todo lo que desarrollen durante el evento.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <img src={logoCodevco} alt="CODEVCO" />
            <p>
              GGJ27 Bogotá es una sede oficial de la Global Game Jam, organizada por CODEVCO para impulsar la industria de videojuegos en Colombia.
            </p>
          </div>
          <div className="footer-col">
            <h5>Navegación</h5>
            <ul>
              <li><a href="#home">Inicio</a></li>
              <li><a href="#about">Acerca de GGJ</a></li>
              <li><a href="#speakers">Convocatoria Speakers</a></li>
              <li><a href="#venue">Sede Bogotá Codevco</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Enlaces Oficiales</h5>
            <ul>
              <li>
                <a href={ggjOfficialUrl} target="_blank" rel="noopener noreferrer">
                  GGJ27 Jam Site
                </a>
              </li>
              <li>
                <a href="https://globalgamejam.org" target="_blank" rel="noopener noreferrer">
                  Global Game Jam Org
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2027 GGJ Bogotá - CODEVCO (Colectivo de Desarrollo de Videojuegos Colombianos).</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <p>Configurado y optimizado para despliegue en GitHub Pages.</p>
            {onGoToAdmin && (
              <button 
                type="button" 
                onClick={onGoToAdmin} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: '#64748b', 
                  fontSize: '0.8rem', 
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Acceso Admin 🔐
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}

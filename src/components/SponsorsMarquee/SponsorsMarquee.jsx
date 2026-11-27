import React from 'react'
import logoSergioArboleda from '../../assets/images/logo-sergio-arboleda.png'
import logoCodevco from '../../assets/images/logo-codevco.png'
import './SponsorsMarquee.css'

export default function SponsorsMarquee() {
  const sponsors = [
    {
      name: 'Universidad Sergio Arboleda',
      logo: logoSergioArboleda,
      role: 'Sede Académica & Aliado Principal',
    },
    {
      name: 'CODEVCO',
      logo: logoCodevco,
      role: 'Organizador Comunitario',
    },
    {
      name: 'Universidad Sergio Arboleda',
      logo: logoSergioArboleda,
      role: 'Sede Académica & Aliado Principal',
    },
    {
      name: 'CODEVCO',
      logo: logoCodevco,
      role: 'Comunidad de Videojuegos',
    },
  ]

  const trackItems = [...sponsors, ...sponsors, ...sponsors]

  return (
    <section className="sponsors-tape-section">
      <div className="sponsors-tape-header">
        <span className="sponsors-badge">PATROCINADORES Y ALIADOS OFICIALES</span>
        <h3 className="sponsors-title">Impulsando el talento y la industria en Bogotá</h3>
      </div>

      <div className="marquee-container" aria-label="Carrusel de patrocinadores">
        <div className="marquee-track">
          {trackItems.map((sponsor, index) => (
            <div key={index} className="sponsor-card">
              <div className="sponsor-logo-box">
                <img 
                  src={sponsor.logo} 
                  alt={sponsor.name} 
                  className="sponsor-logo-img" 
                />
              </div>
              <div className="sponsor-info">
                <span className="sponsor-name">{sponsor.name}</span>
                <span className="sponsor-role">{sponsor.role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

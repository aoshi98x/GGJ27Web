import React, { useEffect } from 'react'
import './TermsModal.css'

export default function TermsModal({ isOpen, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="terms-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="terms-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="terms-modal-header">
          <div>
            <span className="terms-tag">DOCUMENTACIÓN LEGAL & POLÍTICAS</span>
            <h2 className="terms-title">Términos, Políticas GGJ y Tratamiento de Datos</h2>
          </div>
          <button className="terms-close-btn" onClick={onClose} aria-label="Cerrar modal">
            ✕
          </button>
        </div>

        <div className="terms-modal-body">
          <section className="terms-block">
            <h3>1. Políticas Oficiales de Global Game Jam (GGJ)</h3>
            <p>
              Al inscribirte en la sede <strong>GGJ27 Bogotá - CODEVCO</strong>, te comprometes a respetar y cumplir las directrices y el Código de Conducta de la Global Game Jam.
            </p>
            <ul>
              <li>
                <strong>Inclusión y Respeto:</strong> GGJ es un evento abierto, seguro e inclusivo para personas de todas las edades, géneros, orientaciones, orígenes y niveles de experiencia.
              </li>
              <li>
                <strong>Propiedad Intelectual:</strong> Todos los juegos desarrollados durante la jam pertenecen exclusivamente a sus creadores (tú y tu equipo). Sin embargo, GGJ se reserva el derecho no exclusivo de exhibir los proyectos en su catálogo público oficial.
              </li>
              <li>
                Consulta el documento oficial completo en:{' '}
                <a 
                  href="https://globalgamejam.org/policies" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="terms-link"
                >
                  globalgamejam.org/policies
                </a>.
              </li>
            </ul>
          </section>

          <section className="terms-block">
            <h3>2. Tratamiento de Datos Personales (Ley 1581 de 2012)</h3>
            <p>
              De conformidad con lo dispuesto en la <strong>Ley Estatutaria 1581 de 2012</strong> de la República de Colombia y sus decretos reglamentarios, el titular de la información autoriza de manera voluntaria, previa, explícita e informada a <strong>CODEVCO</strong> y a la <strong>Universidad Sergio Arboleda</strong> para recolectar, almacenar, usar y circular sus datos personales con las siguientes finalidades:
            </p>
            <ul>
              <li>Gestionar el registro, acreditación, logística, seguridad y control de acceso a las instalaciones físicas de la Universidad Sergio Arboleda durante la jam.</li>
              <li>Creación y asignación de credenciales, equipos, mentores y entrega de certificados de participación.</li>
              <li>Envío de comunicaciones oficiales, avisos de cronograma y convocatorias de la GGJ27 Bogotá.</li>
              <li>
                <strong>Comunicaciones de Patrocinadores:</strong> Los datos de contacto podrán ser utilizados para que patrocinadores y aliados estratégicos del evento puedan remitir comunicaciones de interés académico, profesional, ofertas de empleo, convocatorias y oportunidades en la industria de videojuegos.
              </li>
              <li>
                El titular podrá ejercer en cualquier momento sus derechos de conocer, actualizar, rectificar y suprimir sus datos conforme a la norma vigente en Colombia ({' '}
                <a 
                  href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="terms-link"
                >
                  Ley 1581 de 2012 - Gestor Normativo
                </a>).
              </li>
            </ul>
          </section>

          <section className="terms-block">
            <h3>3. Menores de Edad</h3>
            <p>
              En caso de ser menor de 18 años, el participante declara y garantiza que cuenta con la autorización expresa y por escrito de sus padres o acudientes legales para participar en las jornadas presenciales y actividades del evento, asumiendo su acudiente la respectiva responsabilidad.
            </p>
          </section>
        </div>

        <div className="terms-modal-footer">
          <button className="btn-primary" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>
            He leído y comprendo los términos
          </button>
        </div>
      </div>
    </div>
  )
}

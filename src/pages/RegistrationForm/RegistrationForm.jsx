import React, { useState } from 'react'
import './RegistrationForm.css'
import TermsModal from '../../components/TermsModal/TermsModal'
import { SERGIO_ARBOLEDA_PROGRAMS, TECHNICAL_AREAS, LEY_1581_URL, GGJ_POLICIES_URL } from '../../constants/programs'
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient'

import logoSergioArboleda from '../../assets/images/logo-sergio-arboleda.png'
import logoCodevco from '../../assets/images/logo-codevco.png'

// Función auxiliar para capitalizar: Primera letra mayúscula, el resto minúsculas
const capitalizeRole = (text) => {
  if (!text) return ''
  const trimmed = text.trim()
  if (!trimmed) return ''
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase()
}

export default function RegistrationForm({ onBack }) {
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    programa: '',
    otroPrograma: '',
    edad: '',
    esMayorEdad: '', // 'si' | 'no' (calculado automáticamente)
    autorizacionPadres: false,
    email: '',
    telefono: '',
    areasTecnicas: [],
    otroRolChecked: false,
    otroRolTexto: '',
    participoAntes: '', // 'si' | 'no'
    experienciaDetalle: '',
    aceptaTerminos: false,
    aceptaComunicacionesSponsors: false,
  })

  const [errors, setErrors] = useState({})
  const [showTermsModal, setShowTermsModal] = useState(false)
  const [showConfirmationPopup, setShowConfirmationPopup] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [duplicateError, setDuplicateError] = useState(null)

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => {
      const next = { ...prev, [name]: type === 'checkbox' ? checked : value }

      // 1. Selección automática si es mayor o menor de edad (>= 18 == mayor de edad)
      if (name === 'edad') {
        const num = parseInt(value, 10)
        if (!isNaN(num) && num > 0) {
          next.esMayorEdad = num >= 18 ? 'si' : 'no'
          // Si pasa a ser mayor de 18, limpiamos la casilla de padres si la tenía marcada
          if (num >= 18) {
            next.autorizacionPadres = false
          }
        } else {
          next.esMayorEdad = ''
        }
      }

      return next
    })

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }))
    }
    if (name === 'edad' && errors.esMayorEdad) {
      setErrors((prev) => ({ ...prev, esMayorEdad: null }))
    }
  }

  // Manejador específico para el campo Otro Rol que fuerza primera mayúscula y resto minúsculas
  const handleOtroRolChange = (e) => {
    const rawValue = e.target.value
    // Permitir escribir con fluidez pero manteniendo primera letra mayúscula y resto minúsculas
    let formatted = ''
    if (rawValue.length > 0) {
      formatted = rawValue.charAt(0).toUpperCase() + rawValue.slice(1).toLowerCase()
    }

    setFormData((prev) => ({
      ...prev,
      otroRolTexto: formatted,
    }))

    if (errors.otroRolTexto) {
      setErrors((prev) => ({ ...prev, otroRolTexto: null }))
    }
  }

  const handleAreaToggle = (areaId) => {
    setFormData((prev) => {
      const exists = prev.areasTecnicas.includes(areaId)
      const nextAreas = exists
        ? prev.areasTecnicas.filter((id) => id !== areaId)
        : [...prev.areasTecnicas, areaId]
      return { ...prev, areasTecnicas: nextAreas }
    })
    if (errors.areasTecnicas) {
      setErrors((prev) => ({ ...prev, areasTecnicas: null }))
    }
  }

  const handleOtroRolToggle = () => {
    setFormData((prev) => {
      const nextChecked = !prev.otroRolChecked
      return {
        ...prev,
        otroRolChecked: nextChecked,
        otroRolTexto: nextChecked ? prev.otroRolTexto : '',
      }
    })
    if (errors.areasTecnicas) {
      setErrors((prev) => ({ ...prev, areasTecnicas: null }))
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.nombres.trim()) newErrors.nombres = 'Ingresa tus nombres completos.'
    if (!formData.apellidos.trim()) newErrors.apellidos = 'Ingresa tus apellidos completos.'
    if (!formData.programa) newErrors.programa = 'Selecciona tu programa académico de la Universidad.'
    if (formData.programa === 'Otro programa / Doble titulación' && !formData.otroPrograma.trim()) {
      newErrors.otroPrograma = 'Por favor especifica tu programa.'
    }
    if (!formData.edad || isNaN(formData.edad) || parseInt(formData.edad, 10) <= 0) {
      newErrors.edad = 'Ingresa una edad válida.'
    }
    if (!formData.esMayorEdad) {
      newErrors.esMayorEdad = 'Ingresa tu edad para determinar tu condición de mayoría de edad.'
    }
    if (formData.esMayorEdad === 'no' && !formData.autorizacionPadres) {
      newErrors.autorizacionPadres = 'Debes confirmar que cuentas con la autorización expresa de tus padres o acudientes.'
    }
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Ingresa un correo electrónico personal válido.'
    }
    if (!formData.telefono.trim() || formData.telefono.length < 7) {
      newErrors.telefono = 'Ingresa un número de teléfono o celular válido.'
    }

    const hasAnyRole = formData.areasTecnicas.length > 0 || (formData.otroRolChecked && formData.otroRolTexto.trim())
    if (!hasAnyRole) {
      newErrors.areasTecnicas = 'Selecciona al menos un rol o área técnica (o especifica uno en "Otros").'
    }
    if (formData.otroRolChecked && !formData.otroRolTexto.trim()) {
      newErrors.otroRolTexto = 'Escribe el rol que te gustaría desempeñar.'
    }

    if (!formData.participoAntes) {
      newErrors.participoAntes = 'Indica si has participado antes en un Game Jam.'
    }
    if (!formData.aceptaTerminos) {
      newErrors.aceptaTerminos = 'Debes aceptar los Términos, Políticas GGJ y Tratamiento de Datos (Ley 1581).'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setDuplicateError(null)

    if (!validate()) {
      window.scrollTo({ top: 350, behavior: 'smooth' })
      return
    }

    setIsSubmitting(true)

    try {
      const emailNormalized = formData.email.trim().toLowerCase()
      const telefonoNormalized = formData.telefono.trim().replace(/\s+/g, '')

      // 1. Verificación SEGURA de duplicados sin exponer datos (vía RPC Security Definer)
      if (isSupabaseConfigured && supabase) {
        // Invocamos la función segura que solo retorna booleanos sin exponer registros ajenos
        const { data: dupCheck, error: checkError } = await supabase.rpc('check_inscripcion_duplicada', {
          p_email: emailNormalized,
          p_telefono: telefonoNormalized,
        })

        if (!checkError && dupCheck && dupCheck.duplicado) {
          let message = 'Ya existe una inscripción registrada con estos datos: '
          if (dupCheck.motivo === 'email_y_telefono') {
            message += 'el correo electrónico y el teléfono ya están en uso.'
          } else if (dupCheck.motivo === 'email') {
            message += 'el correo electrónico ya se encuentra registrado.'
          } else {
            message += 'el número de teléfono ya se encuentra registrado.'
          }

          setDuplicateError(message)
          setIsSubmitting(false)
          window.scrollTo({ top: 400, behavior: 'smooth' })
          return
        }

        // 2. Inserción a ciegas del registro en Supabase (Solo escritura, no lectura)
        const payload = {
          nombres: formData.nombres.trim(),
          apellidos: formData.apellidos.trim(),
          edad: parseInt(formData.edad, 10),
          es_mayor_edad: formData.esMayorEdad === 'si',
          autorizacion_padres: formData.esMayorEdad === 'no' ? formData.autorizacionPadres : false,
          email: emailNormalized,
          telefono: telefonoNormalized,
          programa: formData.programa,
          otro_programa: formData.programa === 'Otro programa / Doble titulación' ? formData.otroPrograma.trim() : null,
          areas_tecnicas: formData.areasTecnicas,
          otro_rol: formData.otroRolChecked ? capitalizeRole(formData.otroRolTexto) : null,
          participo_antes: formData.participoAntes === 'si',
          experiencia_detalle: formData.participoAntes === 'si' ? formData.experienciaDetalle.trim() : null,
          acepta_terminos: formData.aceptaTerminos,
          acepta_comunicaciones_sponsors: formData.aceptaComunicacionesSponsors,
        }

        const { error: insertError } = await supabase
          .from('inscripciones_sergio_arboleda')
          .insert([payload])

        if (insertError) {
          // Si falló por restricción UNIQUE de base de datos (seguridad atómica)
          if (insertError.code === '23505') {
            setDuplicateError('Ya existe una inscripción registrada con este correo electrónico o teléfono.')
            setIsSubmitting(false)
            return
          }
          throw insertError
        }
      } else {
        console.info('Supabase no está configurado aún con credenciales reales en .env. Simulación de guardado exitosa.')
      }

      // 3. Confirmación exitosa: Mostramos el pop-up solicitado al usuario
      setShowConfirmationPopup(true)
    } catch (err) {
      console.error('Error al procesar la inscripción:', err)
      setDuplicateError('Ocurrió un error inesperado al procesar tu inscripción. Por favor intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="registration-wrapper">

      <div className="reg-card-container">
        {/* Cabecera del formulario con protagonismo central al logo de la Universidad Sergio Arboleda */}
        <div className="reg-card-header">
          <div className="reg-hero-sponsor-showcase">
            <div className="reg-sponsor-logo-large">
              <img
                src={logoSergioArboleda}
                alt="Universidad Sergio Arboleda - Sede Oficial GGJ27"
                className="reg-sponsor-main-img"
              />
            </div>
          </div>

          <div className="reg-chip-row">
            <span className="reg-badge-tag">SEDE OFICIAL BOGOTÁ</span>
            <span className="reg-badge-tag uni">UNIVERSIDAD SERGIO ARBOLEDA</span>
          </div>
          <h1 className="reg-main-title">
            Inscripción para Estudiantes <br />
            <span>Global Game Jam 2027 Bogotá - CODEVCO</span>
          </h1>
          <p className="reg-subtitle">
            Diligencia el siguiente formulario para reservar tu cupo presencial en las instalaciones
            de la Universidad Sergio Arboleda durante la Global Game Jam 2027.
          </p>
        </div>

        {/* VÍDEO EXPLICATIVO ARRIBA CON SUBTÍTULOS EN ESPAÑOL LATINOAMERICANO AUTOMÁTICOS */}
        <div className="video-explanation-card">
          <div className="video-card-header">
            <div className="video-card-title-box">
              <span className="video-icon">📺</span>
              <div>
                <h4>¿Tienes dudas sobre qué es una Game Jam?</h4>
                <p>Mira este video explicativo oficial con subtítulos en español latinoamericano activados:</p>
              </div>
            </div>
          </div>
          <div className="video-embed-responsive">
            <iframe
              src="https://www.youtube.com/embed/PPJGLTXfH6o?cc_load_policy=1&cc_lang_pref=es-419&hl=es-419&rel=0"
              title="¿Qué es una Game Jam? - Video explicativo"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>

        {/* FORMULARIO */}
        <form className="reg-form" onSubmit={handleSubmit} noValidate>
          {duplicateError && (
            <div className="duplicate-alert-banner">
              <span className="dup-icon">⛔</span>
              <div>
                <strong>Inscripción duplicada detectada:</strong>
                <p>{duplicateError}</p>
              </div>
            </div>
          )}

          {/* SECCIÓN 1: DATOS PERSONALES */}
          <div className="form-section-title">
            <span className="section-number">01</span>
            <h3>Datos del Estudiante</h3>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="nombres">Nombres completos *</label>
              <input
                type="text"
                id="nombres"
                name="nombres"
                value={formData.nombres}
                onChange={handleInputChange}
                placeholder="Ej. Juan Carlos"
                className={errors.nombres ? 'input-error' : ''}
              />
              {errors.nombres && <span className="error-text">{errors.nombres}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="apellidos">Apellidos completos *</label>
              <input
                type="text"
                id="apellidos"
                name="apellidos"
                value={formData.apellidos}
                onChange={handleInputChange}
                placeholder="Ej. Pérez Gómez"
                className={errors.apellidos ? 'input-error' : ''}
              />
              {errors.apellidos && <span className="error-text">{errors.apellidos}</span>}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="edad">Edad en años *</label>
              <input
                type="number"
                id="edad"
                name="edad"
                value={formData.edad}
                onChange={handleInputChange}
                placeholder="Digita tu edad (ej. 19)"
                min="12"
                max="99"
                className={errors.edad ? 'input-error' : ''}
              />
              {errors.edad && <span className="error-text">{errors.edad}</span>}
            </div>

            <div className="form-group">
              <label>Condición de Mayoría de Edad (Cálculo automático) *</label>
              <div className="age-auto-status">
                {formData.esMayorEdad === 'si' && (
                  <span className="age-pill adult">
                    ✓ Mayor de edad (18+ años)
                  </span>
                )}
                {formData.esMayorEdad === 'no' && (
                  <span className="age-pill minor">
                    ⚠️ Menor de edad (&lt; 18 años) - Requiere autorización
                  </span>
                )}
                {!formData.esMayorEdad && (
                  <span className="age-pill pending">
                    Ingresa tu edad para calcular automáticamente
                  </span>
                )}
              </div>
              {errors.esMayorEdad && <span className="error-text">{errors.esMayorEdad}</span>}
            </div>
          </div>

          {/* AVISO AUTOMÁTICO PARA MENORES DE EDAD (SI ES MENOR A 18) */}
          {formData.esMayorEdad === 'no' && (
            <div className="minor-alert-card">
              <div className="minor-alert-header">
                <span className="minor-icon">⚠️</span>
                <h4>Aviso Obligatorio para Menores de Edad</h4>
              </div>
              <p>
                Por políticas de seguridad de la Universidad Sergio Arboleda y la Global Game Jam,
                los participantes menores de 18 años deben estar debidamente
                <strong> autorizados por sus padres o acudiente legal</strong> para
                ingresar y participar en el campus durante la jam.
              </p>
              <label className="checkbox-label minor-check">
                <input
                  type="checkbox"
                  name="autorizacionPadres"
                  checked={formData.autorizacionPadres}
                  onChange={handleInputChange}
                />
                <span>
                  Confirmo que mis padres/acudientes están al tanto y cuento con su autorización expresa para participar en la jam. *
                </span>
              </label>
              {errors.autorizacionPadres && (
                <span className="error-text" style={{ marginTop: '0.4rem', display: 'block' }}>
                  {errors.autorizacionPadres}
                </span>
              )}
            </div>
          )}

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="email">Correo Electrónico Personal *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="tu_correo@gmail.com"
                className={errors.email ? 'input-error' : ''}
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="telefono">Número de Teléfono / WhatsApp *</label>
              <input
                type="tel"
                id="telefono"
                name="telefono"
                value={formData.telefono}
                onChange={handleInputChange}
                placeholder="Ej. 310 123 4567"
                className={errors.telefono ? 'input-error' : ''}
              />
              {errors.telefono && <span className="error-text">{errors.telefono}</span>}
            </div>
          </div>

          {/* SECCIÓN 2: PROGRAMA ACADÉMICO */}
          <div className="form-section-title" style={{ marginTop: '2.5rem' }}>
            <span className="section-number">02</span>
            <h3>Programa en la Universidad Sergio Arboleda</h3>
          </div>

          <div className="form-group">
            <label htmlFor="programa">Programa de Pregrado *</label>
            <select
              id="programa"
              name="programa"
              value={formData.programa}
              onChange={handleInputChange}
              className={errors.programa ? 'input-error' : ''}
            >
              <option value="">-- Selecciona tu programa académico --</option>
              {SERGIO_ARBOLEDA_PROGRAMS.map((prog, idx) => (
                <option key={idx} value={prog}>
                  {prog}
                </option>
              ))}
            </select>
            {errors.programa && <span className="error-text">{errors.programa}</span>}
          </div>

          {formData.programa === 'Otro programa / Doble titulación' && (
            <div className="form-group">
              <label htmlFor="otroPrograma">Especifica tu carrera o programa académico *</label>
              <input
                type="text"
                id="otroPrograma"
                name="otroPrograma"
                value={formData.otroPrograma}
                onChange={handleInputChange}
                placeholder="Ej. Doble titulación..."
                className={errors.otroPrograma ? 'input-error' : ''}
              />
              {errors.otroPrograma && <span className="error-text">{errors.otroPrograma}</span>}
            </div>
          )}

          {/* SECCIÓN 3: ROL Y ÁREAS TÉCNICAS */}
          <div className="form-section-title" style={{ marginTop: '2.5rem' }}>
            <span className="section-number">03</span>
            <h3>Rol y Áreas Técnicas en la Jam</h3>
          </div>

          <div className="form-group">
            <label>¿Qué áreas técnicas o roles te gustaría desempeñar? (Selecciona una o varias) *</label>
            <div className="technical-areas-grid">
              {TECHNICAL_AREAS.map((area) => {
                const isChecked = formData.areasTecnicas.includes(area.id)
                return (
                  <div
                    key={area.id}
                    className={`tech-checkbox-card ${isChecked ? 'selected' : ''}`}
                    onClick={() => handleAreaToggle(area.id)}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => { }}
                      aria-label={area.label}
                    />
                    <span>{area.label}</span>
                  </div>
                )
              })}

              {/* OPCIÓN OTROS ROLES */}
              <div
                className={`tech-checkbox-card ${formData.otroRolChecked ? 'selected' : ''}`}
                onClick={handleOtroRolToggle}
              >
                <input
                  type="checkbox"
                  checked={formData.otroRolChecked}
                  onChange={() => { }}
                  aria-label="Otros roles"
                />
                <span><strong>Otros roles</strong> (especificar rol)</span>
              </div>
            </div>
            {errors.areasTecnicas && <span className="error-text">{errors.areasTecnicas}</span>}

            {/* CAMPO DE TEXTO PARA OTRO ROL CON AUTO-CAPITALIZACIÓN (Primera mayúscula, resto minúsculas) */}
            {formData.otroRolChecked && (
              <div className="otro-rol-field-box">
                <label htmlFor="otroRolTexto">
                  Escribe tu rol deseado (se ajustará automáticamente: Primera letra mayúscula y resto minúsculas):
                </label>
                <input
                  type="text"
                  id="otroRolTexto"
                  name="otroRolTexto"
                  value={formData.otroRolTexto}
                  onChange={handleOtroRolChange}
                  placeholder="Ej. Animador de sprites / Diseñador sonoro..."
                  className={errors.otroRolTexto ? 'input-error' : ''}
                />
                {errors.otroRolTexto && <span className="error-text">{errors.otroRolTexto}</span>}
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginTop: '1.2rem' }}>
            <label>¿Has participado antes en un Game Jam? *</label>
            <div className="radio-group-row">
              <label className="radio-label">
                <input
                  type="radio"
                  name="participoAntes"
                  value="si"
                  checked={formData.participoAntes === 'si'}
                  onChange={handleInputChange}
                />
                <span>Sí, ya he participado</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="participoAntes"
                  value="no"
                  checked={formData.participoAntes === 'no'}
                  onChange={handleInputChange}
                />
                <span>No, ¡esta será mi primera vez! 🎮</span>
              </label>
            </div>
            {errors.participoAntes && <span className="error-text">{errors.participoAntes}</span>}
          </div>

          {formData.participoAntes === 'si' && (
            <div className="form-group">
              <label htmlFor="experienciaDetalle">Cuéntanos brevemente en qué jams has participado o qué juegos has creado (Opcional)</label>
              <textarea
                id="experienciaDetalle"
                name="experienciaDetalle"
                rows="3"
                value={formData.experienciaDetalle}
                onChange={handleInputChange}
                placeholder="Ej. Participé en GGJ anterior, creamos un prototipo en Unity..."
              />
            </div>
          )}

          {/* SECCIÓN 4: POLÍTICAS Y TRATAMIENTO DE DATOS */}
          <div className="form-section-title" style={{ marginTop: '2.5rem' }}>
            <span className="section-number">04</span>
            <h3>Políticas y Consentimiento Legal</h3>
          </div>

          <div className="terms-consent-box">
            <label className="checkbox-label required-terms">
              <input
                type="checkbox"
                name="aceptaTerminos"
                checked={formData.aceptaTerminos}
                onChange={handleInputChange}
              />
              <span>
                He leído y acepto los{' '}
                <button
                  type="button"
                  className="terms-trigger-btn"
                  onClick={() => setShowTermsModal(true)}
                >
                  Términos, Políticas GGJ y Tratamiento de Datos Personales
                </button>{' '}
                conforme a la{' '}
                <a
                  href={LEY_1581_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-legal-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  Ley 1581 de 2012
                </a>{' '}
                y las{' '}
                <a
                  href={GGJ_POLICIES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-legal-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  Políticas de GGJ
                </a>. *
              </span>
            </label>
            {errors.aceptaTerminos && (
              <span className="error-text" style={{ marginTop: '0.4rem', display: 'block' }}>
                {errors.aceptaTerminos}
              </span>
            )}

            <label className="checkbox-label" style={{ marginTop: '1rem' }}>
              <input
                type="checkbox"
                name="aceptaComunicacionesSponsors"
                checked={formData.aceptaComunicacionesSponsors}
                onChange={handleInputChange}
              />
              <span>
                Acepto que mis datos puedan ser utilizados para que los patrocinadores y aliados del evento me envíen comunicaciones de interés académico, profesional y convocatorias en la industria.
              </span>
            </label>
          </div>

          {/* BOTONES DE ACCIÓN */}
          <div className="form-actions-row">
            <button type="button" className="btn-secondary" onClick={onBack} disabled={isSubmitting}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary-glow" disabled={isSubmitting}>
              {isSubmitting ? 'Verificando y enviando... ⏳' : 'Completar Inscripción Estudiantil 🚀'}
            </button>
          </div>
        </form>
      </div>

      {/* MODAL FLOTANTE DE TÉRMINOS Y CONDICIONES */}
      <TermsModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />

      {/* POP-UP MODAL DE AGRADECIMIENTO Y CONFIRMACIÓN */}
      {showConfirmationPopup && (
        <div className="confirm-popup-overlay" role="dialog" aria-modal="true">
          <div className="confirm-popup-card">
            <div className="confirm-popup-icon">🎉</div>
            <h2 className="confirm-popup-title">¡Muchas gracias por inscribirte!</h2>
            <p className="confirm-popup-desc">
              Hemos recibido tus datos correctamente para participar en la sede{' '}
              <strong>GGJ27 Bogotá - CODEVCO en la Universidad Sergio Arboleda</strong>.
            </p>

            <div className="confirm-notice-box">
              <div className="notice-item">
                <span className="notice-icon">💬</span>
                <div>
                  <strong>Atento a tu WhatsApp:</strong> Si nos proporcionaste tu número, te contactaremos por allí con recordatorios y novedades del evento.
                </div>
              </div>
              <div className="notice-item">
                <span className="notice-icon">📬</span>
                <div>
                  <strong>Revisa tu Correo Electrónico:</strong> Te enviaremos información oficial importante. <em>(¡No olvides revisar tu carpeta de Spam o Correo no deseado!)</em>.
                </div>
              </div>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}
              onClick={() => {
                setShowConfirmationPopup(false)
                onBack()
              }}
            >
              Entendido, volver al inicio
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

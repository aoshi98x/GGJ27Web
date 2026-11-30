import React, { useState, useEffect, useMemo } from 'react'
import './AdminDashboard.css'
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient'
import { SERGIO_ARBOLEDA_PROGRAMS, TECHNICAL_AREAS } from '../../constants/programs'

import logoSergioArboleda from '../../assets/images/logo-sergio-arboleda.png'
import logoCodevco from '../../assets/images/logo-codevco.png'

const ENV_ADMIN_USER = import.meta.env.VITE_ADMIN_USER || 'admin'
const ENV_ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'Admin.2027*+'

const ENV_COLAB_USER = import.meta.env.VITE_COLAB_USER || 'colab'
const ENV_COLAB_PASSWORD = import.meta.env.VITE_COLAB_PASSWORD || 'Colab.2027*+'

// Capitalizar: Primera letra mayúscula, resto minúsculas
const capitalize = (str) => {
  if (!str) return ''
  const t = str.trim()
  if (!t) return ''
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()
}

const initialModalForm = {
  id: null,
  nombres: '',
  apellidos: '',
  edad: '',
  es_mayor_edad: true,
  autorizacion_padres: false,
  email: '',
  telefono: '',
  programa: SERGIO_ARBOLEDA_PROGRAMS[0],
  otro_programa: '',
  areas_tecnicas: [],
  otro_rol: '',
  participo_antes: false,
  experiencia_detalle: '',
  acepta_terminos: true,
  acepta_comunicaciones_sponsors: false,
  estado: 'confirmado',
}

export default function AdminDashboard({ onBack }) {
  const [userRole, setUserRole] = useState(() => {
    return sessionStorage.getItem('ggj27_user_role') || null // 'admin' | 'colab' | null
  })

  const [activePassword, setActivePassword] = useState(() => {
    return sessionStorage.getItem('ggj27_user_secret') || ''
  })

  const isAuthenticated = Boolean(userRole)
  const isAdmin = userRole === 'admin'
  const isColab = userRole === 'colab'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState(null)

  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState(null)
  const [actionSuccess, setActionSuccess] = useState(null)

  // Filtros
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPrograma, setFilterPrograma] = useState('')
  const [filterMayoriaEdad, setFilterMayoriaEdad] = useState('')
  const [filterParticipo, setFilterParticipo] = useState('')
  const [filterArea, setFilterArea] = useState('')

  // Estados de Modales CRUD
  const [modalMode, setModalMode] = useState(null) // 'create' | 'edit' | null
  const [modalForm, setModalForm] = useState(initialModalForm)
  const [modalError, setModalError] = useState(null)
  const [modalSubmitting, setModalSubmitting] = useState(false)

  // Modal de Confirmación de Eliminación
  const [recordToDelete, setRecordToDelete] = useState(null)
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)

  // Login para rol admin o colab
  const handleLogin = (e) => {
    e.preventDefault()
    setLoginError(null)

    const u = username.trim().toLowerCase()
    const p = password

    if (u === ENV_ADMIN_USER.toLowerCase() && p === ENV_ADMIN_PASSWORD) {
      setUserRole('admin')
      setActivePassword(p)
      sessionStorage.setItem('ggj27_user_role', 'admin')
      sessionStorage.setItem('ggj27_user_secret', p)
    } else if (u === ENV_COLAB_USER.toLowerCase() && p === ENV_COLAB_PASSWORD) {
      setUserRole('colab')
      setActivePassword(p)
      sessionStorage.setItem('ggj27_user_role', 'colab')
      sessionStorage.setItem('ggj27_user_secret', p)
    } else {
      setLoginError('Credenciales incorrectas. Verifica tu usuario y contraseña.')
    }
  }

  const handleLogout = () => {
    setUserRole(null)
    setActivePassword('')
    sessionStorage.removeItem('ggj27_user_role')
    sessionStorage.removeItem('ggj27_user_secret')
  }

  // Carga de datos
  const loadRecords = async () => {
    setLoading(true)
    setFetchError(null)

    if (!isSupabaseConfigured || !supabase) {
      setFetchError('Supabase no está configurado en las variables de entorno.')
      setLoading(false)
      return
    }

    try {
      const secretToUse = activePassword || (userRole === 'admin' ? ENV_ADMIN_PASSWORD : ENV_COLAB_PASSWORD)
      const { data, error } = await supabase.rpc('get_inscripciones_admin', {
        p_secret: secretToUse,
      })

      if (error) {
        // Fallback SELECT
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('inscripciones_sergio_arboleda')
          .select('*')
          .order('created_at', { ascending: false })

        if (fallbackError) throw fallbackError
        setRecords(fallbackData || [])
      } else {
        setRecords(data || [])
      }
    } catch (err) {
      console.error('Error cargando respuestas:', err)
      setFetchError('No se pudieron cargar las inscripciones. Recuerda ejecutar el script SQL actualizado en Supabase.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      loadRecords()
    }
  }, [isAuthenticated])

  // Abrir modal de creación
  const openCreateModal = () => {
    setModalForm({
      ...initialModalForm,
      programa: SERGIO_ARBOLEDA_PROGRAMS[0],
    })
    setModalError(null)
    setModalMode('create')
  }

  // Abrir modal de edición
  const openEditModal = (rec) => {
    setModalForm({
      id: rec.id,
      nombres: rec.nombres || '',
      apellidos: rec.apellidos || '',
      edad: rec.edad || '',
      es_mayor_edad: Boolean(rec.es_mayor_edad),
      autorizacion_padres: Boolean(rec.autorizacion_padres),
      email: rec.email || '',
      telefono: rec.telefono || '',
      programa: rec.programa || SERGIO_ARBOLEDA_PROGRAMS[0],
      otro_programa: rec.otro_programa || '',
      areas_tecnicas: rec.areas_tecnicas || [],
      otro_rol: rec.otro_rol || '',
      participo_antes: Boolean(rec.participo_antes),
      experiencia_detalle: rec.experiencia_detalle || '',
      acepta_terminos: rec.acepta_terminos !== undefined ? rec.acepta_terminos : true,
      acepta_comunicaciones_sponsors: Boolean(rec.acepta_comunicaciones_sponsors),
      estado: rec.estado || 'confirmado',
    })
    setModalError(null)
    setModalMode('edit')
  }

  const closeModal = () => {
    setModalMode(null)
    setModalError(null)
  }

  // Manejo de cambios en formulario modal
  const handleModalInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setModalForm((prev) => {
      const next = { ...prev, [name]: type === 'checkbox' ? checked : value }

      if (name === 'edad') {
        const num = parseInt(value, 10)
        if (!isNaN(num) && num > 0) {
          next.es_mayor_edad = num >= 18
          if (num >= 18) next.autorizacion_padres = false
        }
      }

      if (name === 'otro_rol') {
        next.otro_rol = capitalize(value)
      }

      return next
    })
  }

  const handleModalAreaToggle = (areaId) => {
    setModalForm((prev) => {
      const exists = prev.areas_tecnicas.includes(areaId)
      const nextAreas = exists
        ? prev.areas_tecnicas.filter((id) => id !== areaId)
        : [...prev.areas_tecnicas, areaId]
      return { ...prev, areas_tecnicas: nextAreas }
    })
  }

  // Guardar (Crear o Editar)
  const handleModalSubmit = async (e) => {
    e.preventDefault()
    setModalError(null)

    if (!modalForm.nombres.trim() || !modalForm.apellidos.trim()) {
      setModalError('Nombres y apellidos son obligatorios.')
      return
    }
    if (!modalForm.email.trim() || !/^\S+@\S+\.\S+$/.test(modalForm.email)) {
      setModalError('Ingresa un correo electrónico válido.')
      return
    }
    if (!modalForm.telefono.trim()) {
      setModalError('El número de teléfono es obligatorio.')
      return
    }
    const edadNum = parseInt(modalForm.edad, 10)
    if (isNaN(edadNum) || edadNum <= 0) {
      setModalError('Ingresa una edad válida en años.')
      return
    }

    setModalSubmitting(true)

    try {
      const payload = {
        p_secret: ENV_ADMIN_PASSWORD,
        p_id: modalForm.id, // null si es create, uuid si es edit
        p_nombres: modalForm.nombres.trim(),
        p_apellidos: modalForm.apellidos.trim(),
        p_edad: edadNum,
        p_es_mayor_edad: edadNum >= 18,
        p_autorizacion_padres: edadNum < 18 ? modalForm.autorizacion_padres : false,
        p_email: modalForm.email.trim().toLowerCase(),
        p_telefono: modalForm.telefono.trim().replace(/\s+/g, ''),
        p_programa: modalForm.programa,
        p_otro_programa: modalForm.programa === 'Otro programa / Doble titulación' ? modalForm.otro_programa.trim() : null,
        p_areas_tecnicas: modalForm.areas_tecnicas,
        p_otro_rol: modalForm.otro_rol ? capitalize(modalForm.otro_rol) : null,
        p_participo_antes: modalForm.participo_antes,
        p_experiencia_detalle: modalForm.participo_antes ? modalForm.experiencia_detalle.trim() : null,
        p_acepta_terminos: modalForm.acepta_terminos,
        p_acepta_comunicaciones_sponsors: modalForm.acepta_comunicaciones_sponsors,
        p_estado: modalForm.estado,
      }

      const { data, error } = await supabase.rpc('save_inscripcion_admin', payload)

      if (error) {
        throw error
      }

      setActionSuccess(modalMode === 'create' ? '¡Participante creado con éxito!' : '¡Participante actualizado con éxito!')
      setTimeout(() => setActionSuccess(null), 4000)
      closeModal()
      loadRecords()
    } catch (err) {
      console.error('Error guardando participante:', err)
      setModalError(err.message || 'Error al guardar los datos del participante.')
    } finally {
      setModalSubmitting(false)
    }
  }

  // Eliminar participante
  const confirmDelete = async () => {
    if (!recordToDelete) return
    setDeleteSubmitting(true)

    try {
      const { error } = await supabase.rpc('delete_inscripcion_admin', {
        p_secret: ENV_ADMIN_PASSWORD,
        p_id: recordToDelete.id,
      })

      if (error) throw error

      setActionSuccess(`Participante ${recordToDelete.nombres} ${recordToDelete.apellidos} eliminado.`)
      setTimeout(() => setActionSuccess(null), 4000)
      setRecordToDelete(null)
      loadRecords()
    } catch (err) {
      console.error('Error eliminando participante:', err)
      alert(err.message || 'No se pudo eliminar el participante.')
    } finally {
      setDeleteSubmitting(false)
    }
  }

  // Filtrado reactivo en memoria
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase()
        const fullName = `${r.nombres || ''} ${r.apellidos || ''}`.toLowerCase()
        const email = (r.email || '').toLowerCase()
        const telefono = (r.telefono || '').toLowerCase()
        if (!fullName.includes(query) && !email.includes(query) && !telefono.includes(query)) {
          return false
        }
      }

      if (filterPrograma) {
        if (r.programa !== filterPrograma) return false
      }

      if (filterMayoriaEdad === 'mayor' && !r.es_mayor_edad) return false
      if (filterMayoriaEdad === 'menor' && r.es_mayor_edad) return false

      if (filterParticipo === 'si' && !r.participo_antes) return false
      if (filterParticipo === 'no' && r.participo_antes) return false

      if (filterArea) {
        if (filterArea === 'otro') {
          if (!r.otro_rol) return false
        } else {
          const areas = r.areas_tecnicas || []
          if (!areas.includes(filterArea)) return false
        }
      }

      return true
    })
  }, [records, searchTerm, filterPrograma, filterMayoriaEdad, filterParticipo, filterArea])

  // Exportar a CSV
  const exportToCSV = () => {
    if (filteredRecords.length === 0) return

    const headers = [
      'Fecha',
      'Nombres',
      'Apellidos',
      'Edad',
      'Mayor de Edad',
      'Autorización Padres',
      'Email',
      'Teléfono',
      'Programa',
      'Otro Programa',
      'Áreas Técnicas',
      'Otro Rol',
      'Participó Antes',
      'Experiencia Detalle',
      'Estado',
      'Acepta Sponsors',
    ]

    const rows = filteredRecords.map((r) => [
      new Date(r.created_at).toLocaleString(),
      `"${(r.nombres || '').replace(/"/g, '""')}"`,
      `"${(r.apellidos || '').replace(/"/g, '""')}"`,
      r.edad,
      r.es_mayor_edad ? 'Sí' : 'No',
      r.autorizacion_padres ? 'Sí' : 'No',
      r.email,
      r.telefono,
      `"${(r.programa || '').replace(/"/g, '""')}"`,
      `"${(r.otro_programa || '').replace(/"/g, '""')}"`,
      `"${(r.areas_tecnicas || []).join(', ')}"`,
      `"${(r.otro_rol || '').replace(/"/g, '""')}"`,
      r.participo_antes ? 'Sí' : 'No',
      `"${(r.experiencia_detalle || '').replace(/"/g, '""')}"`,
      r.estado || 'confirmado',
      r.acepta_comunicaciones_sponsors ? 'Sí' : 'No',
    ])

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `inscripciones_ggj27_sergio_arboleda_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Vista de Login
  if (!isAuthenticated) {
    return (
      <div className="admin-login-wrapper">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <div className="admin-logo-group">
              <img src={logoSergioArboleda} alt="Universidad Sergio Arboleda" className="admin-logo-uni" />
              <img src={logoCodevco} alt="CODEVCO" className="admin-logo-codevco" />
            </div>
            <span className="admin-badge">PANEL PRIVADO DE CONTROL</span>
            <h2>Acceso Administrativo</h2>
            <p>Ingresa tus credenciales para gestionar y consultar las inscripciones de GGJ27 Bogotá.</p>
          </div>

          {loginError && (
            <div className="admin-login-error">
              <span>⚠️</span> {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="admin-form-group">
              <label htmlFor="admin-user">Usuario</label>
              <input
                type="text"
                id="admin-user"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingresa tu usuario"
                autoComplete="username"
                required
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="admin-password">Contraseña</label>
              <input
                type="password"
                id="admin-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="btn-admin-submit">
              Iniciar Sesión en el Panel 🔐
            </button>
          </form>

          <button type="button" className="admin-btn-back" onClick={onBack}>
            ← Volver a la página principal
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-dashboard-wrapper">
      {/* Barra superior de navegación del admin */}
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <button className="admin-back-btn" onClick={onBack}>
            ← Volver al Sitio
          </button>
          <div className="admin-brand-info">
            <img src={logoSergioArboleda} alt="Sergio Arboleda" className="admin-badge-img" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3>Panel de Inscripciones GGJ27</h3>
                <span className={`admin-role-badge ${userRole}`}>
                  {isAdmin ? 'ADMINISTRADOR' : 'COLABORADOR (SOLO LECTURA)'}
                </span>
              </div>
              <p>Sede Universidad Sergio Arboleda & CODEVCO</p>
            </div>
          </div>
        </div>

        <div className="admin-topbar-right">
          {isAdmin && (
            <button className="admin-btn-create" onClick={openCreateModal}>
              ➕ Nuevo Participante
            </button>
          )}
          <button className="admin-btn-refresh" onClick={loadRecords} disabled={loading} title="Recargar respuestas">
            🔄 {loading ? 'Cargando...' : 'Actualizar'}
          </button>
          <button className="admin-btn-export" onClick={exportToCSV} disabled={filteredRecords.length === 0}>
            📥 Exportar CSV ({filteredRecords.length})
          </button>
          <button className="admin-btn-logout" onClick={handleLogout}>
            Cerrar Sesión ✕
          </button>
        </div>
      </header>

      {/* Alerta de acción exitosa */}
      {actionSuccess && (
        <div className="admin-banner-success">
          ✅ {actionSuccess}
        </div>
      )}

      {/* Métricas rápidas */}
      <section className="admin-metrics-row">
        <div className="metric-card">
          <span className="metric-label">Total Inscritos</span>
          <span className="metric-value">{records.length}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Mayores de Edad</span>
          <span className="metric-value green">
            {records.filter((r) => r.es_mayor_edad).length}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Menores de Edad</span>
          <span className="metric-value orange">
            {records.filter((r) => !r.es_mayor_edad).length}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Primera Vez en Jam</span>
          <span className="metric-value blue">
            {records.filter((r) => !r.participo_antes).length}
          </span>
        </div>
      </section>

      {fetchError && (
        <div className="admin-banner-error">
          ⚠️ {fetchError}
        </div>
      )}

      {/* Barra de Filtros */}
      <section className="admin-filters-panel">
        <div className="filter-group search">
          <label>Buscar por Estudiante:</label>
          <input
            type="text"
            placeholder="Buscar por nombre, email o celular..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Programa:</label>
          <select value={filterPrograma} onChange={(e) => setFilterPrograma(e.target.value)}>
            <option value="">Todos los programas</option>
            {SERGIO_ARBOLEDA_PROGRAMS.map((prog, idx) => (
              <option key={idx} value={prog}>
                {prog}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Mayoría de Edad:</label>
          <select value={filterMayoriaEdad} onChange={(e) => setFilterMayoriaEdad(e.target.value)}>
            <option value="">Todos</option>
            <option value="mayor">Solo Mayores (18+)</option>
            <option value="menor">Solo Menores (&lt; 18)</option>
          </select>
        </div>

        <div className="filter-group">
          <label>¿Ha participado antes?:</label>
          <select value={filterParticipo} onChange={(e) => setFilterParticipo(e.target.value)}>
            <option value="">Todos</option>
            <option value="si">Sí, ya participó</option>
            <option value="no">Primera vez</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Área Técnica / Rol:</label>
          <select value={filterArea} onChange={(e) => setFilterArea(e.target.value)}>
            <option value="">Todas las áreas</option>
            {TECHNICAL_AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label.split('(')[0].trim()}
              </option>
            ))}
            <option value="otro">Otros roles personalizados</option>
          </select>
        </div>
      </section>

      {/* Tabla de Resultados */}
      <section className="admin-table-container">
        <div className="admin-table-header-info">
          <span>Mostrando <strong>{filteredRecords.length}</strong> de <strong>{records.length}</strong> participantes</span>
          {(searchTerm || filterPrograma || filterMayoriaEdad || filterParticipo || filterArea) && (
            <button
              className="admin-clear-filters"
              onClick={() => {
                setSearchTerm('')
                setFilterPrograma('')
                setFilterMayoriaEdad('')
                setFilterParticipo('')
                setFilterArea('')
              }}
            >
              Limpiar filtros ✕
            </button>
          )}
        </div>

        <div className="table-responsive-box">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Edad / Condición</th>
                <th>Contacto</th>
                <th>Programa</th>
                <th>Roles / Áreas</th>
                <th>¿Jam Previa?</th>
                <th>Estado</th>
                {isAdmin && <th style={{ textAlign: 'center' }}>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 8 : 7} className="table-empty-cell">
                    Cargando respuestas desde Supabase... ⏳
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 8 : 7} className="table-empty-cell">
                    No se encontraron participantes con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-user-cell">
                        <span className="user-name">{item.nombres} {item.apellidos}</span>
                        {item.acepta_comunicaciones_sponsors && (
                          <span className="sponsor-tag" title="Aceptó recibir comunicaciones de sponsors">
                            Aliados OK
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-age-cell">
                        <span className="age-num">{item.edad} años</span>
                        {item.es_mayor_edad ? (
                          <span className="badge-tag adult">18+ Mayor</span>
                        ) : (
                          <span className="badge-tag minor" title={item.autorizacion_padres ? 'Autorizado por padres' : 'Sin autorizar'}>
                            Menor {item.autorizacion_padres ? '✓ Autorizado' : '⚠️ Pendiente'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-contact-cell">
                        <a href={`mailto:${item.email}`} className="contact-link">{item.email}</a>
                        <a href={`https://wa.me/${(item.telefono || '').replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="phone-link">
                          💬 {item.telefono}
                        </a>
                      </div>
                    </td>
                    <td>
                      <div className="table-program-cell">
                        <span>{item.programa}</span>
                        {item.otro_programa && (
                          <small className="sub-program">{item.otro_programa}</small>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-roles-cell">
                        <div className="roles-chips">
                          {(item.areas_tecnicas || []).map((areaId, i) => (
                            <span key={i} className="role-chip">
                              {areaId}
                            </span>
                          ))}
                          {item.otro_rol && (
                            <span className="role-chip custom" title="Rol personalizado">
                              ★ {item.otro_rol}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="table-exp-cell">
                        <span className={`exp-badge ${item.participo_antes ? 'yes' : 'no'}`}>
                          {item.participo_antes ? 'Experiencia' : 'Primera vez'}
                        </span>
                        {item.experiencia_detalle && (
                          <small className="exp-tooltip" title={item.experiencia_detalle}>
                            {item.experiencia_detalle.slice(0, 30)}...
                          </small>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`status-pill ${item.estado || 'confirmado'}`}>
                        {item.estado || 'confirmado'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="table-actions-cell">
                          <button
                            className="btn-action-edit"
                            onClick={() => openEditModal(item)}
                            title="Editar participante"
                          >
                            ✏️ Editar
                          </button>
                          <button
                            className="btn-action-delete"
                            onClick={() => setRecordToDelete(item)}
                            title="Eliminar participante"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MODAL CREAR / EDITAR PARTICIPANTE */}
      {modalMode && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true" onClick={closeModal}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-badge">
                  {modalMode === 'create' ? 'NUEVO REGISTRO' : 'MODIFICAR DATOS'}
                </span>
                <h3>{modalMode === 'create' ? 'Inscribir Nuevo Participante' : `Editar a ${modalForm.nombres}`}</h3>
              </div>
              <button className="admin-modal-close" onClick={closeModal}>✕</button>
            </div>

            {modalError && (
              <div className="admin-modal-error">
                <span>⚠️</span> {modalError}
              </div>
            )}

            <form onSubmit={handleModalSubmit} className="admin-modal-form">
              <div className="form-row-2">
                <div className="admin-field">
                  <label>Nombres *</label>
                  <input
                    type="text"
                    name="nombres"
                    value={modalForm.nombres}
                    onChange={handleModalInputChange}
                    placeholder="Ej. Carlos Eduardo"
                    required
                  />
                </div>
                <div className="admin-field">
                  <label>Apellidos *</label>
                  <input
                    type="text"
                    name="apellidos"
                    value={modalForm.apellidos}
                    onChange={handleModalInputChange}
                    placeholder="Ej. Gómez Ruiz"
                    required
                  />
                </div>
              </div>

              <div className="form-row-3">
                <div className="admin-field">
                  <label>Edad (Años) *</label>
                  <input
                    type="number"
                    name="edad"
                    value={modalForm.edad}
                    onChange={handleModalInputChange}
                    min="10"
                    max="99"
                    required
                  />
                </div>
                <div className="admin-field">
                  <label>Mayoría de Edad</label>
                  <div className="readonly-indicator">
                    {parseInt(modalForm.edad, 10) >= 18 ? '✓ Mayor (18+)' : '⚠️ Menor (< 18)'}
                  </div>
                </div>
                <div className="admin-field">
                  <label>Estado</label>
                  <select name="estado" value={modalForm.estado} onChange={handleModalInputChange}>
                    <option value="confirmado">Confirmado</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="asistio">Asistió</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
              </div>

              {parseInt(modalForm.edad, 10) < 18 && (
                <div className="admin-minor-box">
                  <label className="admin-checkbox-label">
                    <input
                      type="checkbox"
                      name="autorizacion_padres"
                      checked={modalForm.autorizacion_padres}
                      onChange={handleModalInputChange}
                    />
                    <span>Cuenta con autorización física/digital firmada por padres o acudientes</span>
                  </label>
                </div>
              )}

              <div className="form-row-2">
                <div className="admin-field">
                  <label>Correo Electrónico *</label>
                  <input
                    type="email"
                    name="email"
                    value={modalForm.email}
                    onChange={handleModalInputChange}
                    placeholder="correo@ejemplo.com"
                    required
                  />
                </div>
                <div className="admin-field">
                  <label>Teléfono / WhatsApp *</label>
                  <input
                    type="tel"
                    name="telefono"
                    value={modalForm.telefono}
                    onChange={handleModalInputChange}
                    placeholder="Ej. 3101234567"
                    required
                  />
                </div>
              </div>

              <div className="admin-field">
                <label>Programa Académico (Sergio Arboleda) *</label>
                <select name="programa" value={modalForm.programa} onChange={handleModalInputChange}>
                  {SERGIO_ARBOLEDA_PROGRAMS.map((prog, idx) => (
                    <option key={idx} value={prog}>
                      {prog}
                    </option>
                  ))}
                </select>
              </div>

              {modalForm.programa === 'Otro programa / Doble titulación' && (
                <div className="admin-field">
                  <label>Especificar Carrera / Doble titulación</label>
                  <input
                    type="text"
                    name="otro_programa"
                    value={modalForm.otro_programa}
                    onChange={handleModalInputChange}
                    placeholder="Nombre del programa alterno..."
                  />
                </div>
              )}

              <div className="admin-field">
                <label>Áreas Técnicas / Roles:</label>
                <div className="modal-roles-grid">
                  {TECHNICAL_AREAS.map((a) => {
                    const checked = modalForm.areas_tecnicas.includes(a.id)
                    return (
                      <label key={a.id} className={`modal-role-pill ${checked ? 'active' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleModalAreaToggle(a.id)}
                        />
                        <span>{a.label.split('(')[0].trim()}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="admin-field">
                <label>Otro Rol Personalizado (Opcional):</label>
                <input
                  type="text"
                  name="otro_rol"
                  value={modalForm.otro_rol}
                  onChange={handleModalInputChange}
                  placeholder="Ej. Productor de audio, QA..."
                />
              </div>

              <div className="form-row-2">
                <div className="admin-field">
                  <label>¿Participó antes en Jam?</label>
                  <select
                    name="participo_antes"
                    value={modalForm.participo_antes ? 'si' : 'no'}
                    onChange={(e) => setModalForm((prev) => ({ ...prev, participo_antes: e.target.value === 'si' }))}
                  >
                    <option value="no">No, es su primera vez</option>
                    <option value="si">Sí, ya ha participado</option>
                  </select>
                </div>
                {modalForm.participo_antes && (
                  <div className="admin-field">
                    <label>Detalle de Experiencia</label>
                    <input
                      type="text"
                      name="experiencia_detalle"
                      value={modalForm.experiencia_detalle}
                      onChange={handleModalInputChange}
                      placeholder="Jams previas o motores..."
                    />
                  </div>
                )}
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-cancel" onClick={closeModal} disabled={modalSubmitting}>
                  Cancelar
                </button>
                <button type="submit" className="admin-btn-save" disabled={modalSubmitting}>
                  {modalSubmitting ? 'Guardando... ⏳' : modalMode === 'create' ? 'Crear Participante 🚀' : 'Guardar Cambios 💾'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
      {recordToDelete && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true" onClick={() => setRecordToDelete(null)}>
          <div className="admin-delete-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-icon">🗑️</div>
            <h3>¿Eliminar participante?</h3>
            <p>
              Estás a punto de eliminar a <strong>{recordToDelete.nombres} {recordToDelete.apellidos}</strong> ({recordToDelete.email}).
            </p>
            <p style={{ color: '#f87171', fontSize: '0.85rem' }}>
              Esta acción no se puede deshacer. Se removerá de la lista de inscritos.
            </p>

            <div className="delete-actions-row">
              <button
                type="button"
                className="admin-btn-cancel"
                onClick={() => setRecordToDelete(null)}
                disabled={deleteSubmitting}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="admin-btn-confirm-delete"
                onClick={confirmDelete}
                disabled={deleteSubmitting}
              >
                {deleteSubmitting ? 'Eliminando...' : 'Sí, Eliminar Registro'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

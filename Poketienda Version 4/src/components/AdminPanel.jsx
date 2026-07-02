/* eslint-disable react/prop-types */
import { useState } from 'react';

function AdminPanel({ products = [], setProducts, onLogout }) {
  const [form, setForm] = useState({ nombre: '', precio: '', tipo: '', img: '', seccion: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [editIndex, setEditIndex] = useState(-1);
  const [mensaje, setMensaje] = useState('');

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((prevForm) => ({ ...prevForm, [id]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const tempImageUrl = URL.createObjectURL(file);
      setForm((prevForm) => ({ ...prevForm, img: tempImageUrl }));
    }
  };

  const resetForm = () => {
    setForm({ nombre: '', precio: '', tipo: '', img: '', seccion: '' });
    setEditIndex(-1);
    setMensaje('');
  };

  const saveProducts = (nextProducts) => {
    setProducts(nextProducts);
  };

  const generateId = (nombre) =>
    `${String(nombre || 'producto').toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}-${Date.now()}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    const nombre = form.nombre.trim();
    const tipo = form.tipo.trim();
    const img = typeof form.img === 'string' ? form.img.trim() : '';
    const precio = Number(form.precio);
    const seccion = form.seccion.trim();

    if (!nombre || !tipo || !img || !form.precio || !seccion) {
      setMensaje('Por favor completa todos los campos antes de crear o guardar.');
      return;
    }

    if (Number.isNaN(precio) || precio <= 0) {
      setMensaje('El precio debe ser un número mayor a cero.');
      return;
    }

    const product = {
      id: editIndex >= 0 ? products[editIndex].id : generateId(nombre),
      nombre,
      precio,
      tipo,
      img,
      seccion: seccion.toLowerCase(),
    };

    const nextProducts = editIndex >= 0
      ? products.map((item, index) => (index === editIndex ? product : item))
      : [...products, product];

    saveProducts(nextProducts);
    setMensaje(editIndex >= 0 ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.');
    resetForm();
  };

  const handleEdit = (index) => {
    const product = products[index];
    setForm({
      nombre: product.nombre,
      precio: String(product.precio),
      tipo: product.tipo,
      img: product.img,
      seccion: product.seccion || '',
    });
    setEditIndex(index);
    setMensaje('Edita los campos y guarda los cambios.');
  };

  const handleDelete = (index) => {
    if (!globalThis.confirm('¿Eliminar este producto?')) return;
    const nextProducts = products.filter((_, itemIndex) => itemIndex !== index);
    saveProducts(nextProducts);
    if (editIndex === index) {
      resetForm();
    }
  };

  const handleSearch = async () => {
    const query = searchTerm.trim();
    if (!query) {
      setMensaje('Ingresa el nombre de una carta para buscar.');
      return;
    }

    setIsSearching(true);
    setMensaje('');
    setSearchResults([]);

    try {
      const response = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:${encodeURIComponent(query)}`);
      if (!response.ok) {
        throw new Error('Error al consultar la API');
      }
      const data = await response.json();
      const cards = Array.isArray(data.data) ? data.data.slice(0, 8) : [];
      setSearchResults(cards);
      if (cards.length === 0) {
        setMensaje('No se encontraron cartas con ese nombre.');
      }
    } catch (error) {
      console.error(error);
      setMensaje('No fue posible buscar la carta. Intenta de nuevo.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleLoadToForm = (card) => {
    const cardType = Array.isArray(card.types) ? card.types.join(' / ') : card.supertype || '';
    const cardImage = card.images?.small || card.images?.large || '';

    setForm({
      nombre: card.name || '',
      precio: '',
      tipo: cardType,
      img: cardImage,
      seccion: '',
    });
    setImageFile(null);
    setMensaje('Carta cargada al formulario. Completa precio y sección antes de guardar.');
  };

  return (
    <div className="admin-page">
      <section className="banner-color" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Panel de Administración</h2>
        {onLogout && (
          <button
            onClick={onLogout}
            className="btn-logout"
            style={{ marginLeft: 'auto' }}
            title="Cerrar sesión de administrador"
          >
            🚪 Cerrar Sesión
          </button>
        )}
      </section>

      <div className="admin-panel">
        <div className="admin-card tarjeta-formulario">
          <h3>Buscar e Importar Carta</h3>
          <div className="tarjeta-formulario">
            <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="admin-form">
              <div className="grupo-control">
                <label htmlFor="searchTerm">Nombre de la carta</label>
                <input
                  id="searchTerm"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Busca por nombre de carta"
                />
                <small style={{ marginTop: '6px', display: 'block', color: '#334e68' }}>
                  Ejemplo: Charizard, Pikachu o Mewtwo
                </small>
              </div>
              <div className="grupo-control" style={{ marginTop: '6px' }}>
                <button type="button" className="btn-negro btn-abrir" onClick={handleSearch} disabled={isSearching}>
                  {isSearching ? 'Buscando...' : 'Buscar Carta'}
                </button>
              </div>
            </form>
          </div>

          {searchResults.length > 0 && (
            <div className="search-results-grid" style={{ marginTop: '20px', display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
              {searchResults.map((card) => (
                <div key={card.id} className="admin-card" style={{ padding: '12px', borderRadius: '14px', background: '#fff', boxShadow: '0 0 0 1px rgba(16, 42, 67, 0.06)' }}>
                  <img
                    src={card.images?.small || card.images?.large}
                    alt={card.name}
                    style={{ width: '100%', height: '200px', objectFit: 'contain', borderRadius: '10px', marginBottom: '10px' }}
                  />
                  <p style={{ fontWeight: '700', marginBottom: '10px' }}>{card.name}</p>
                  <button type="button" className="btn-comprar" onClick={() => handleLoadToForm(card)} style={{ width: '100%' }}>
                    Cargar al Formulario
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-card tarjeta-formulario">
          <h3>{editIndex >= 0 ? 'Editar Producto' : 'Crear Producto'}</h3>
          <form onSubmit={handleSubmit} className="tarjeta-formulario">
            <div className="admin-form-grid">
              <div className="grupo-control">
                <label htmlFor="nombre">Nombre del Pokémon/Producto</label>
                <input id="nombre" type="text" value={form.nombre} onChange={handleChange} placeholder="Ej. Charizard Holo" />
              </div>

              <div className="grupo-control" style={{ maxWidth: '280px', margin: '0 auto', textAlign: 'center' }}>
                <label htmlFor="img" style={{ display: 'block', marginBottom: '8px' }}>Imagen del Producto</label>
                <input
                  id="img"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{
                    cursor: 'pointer',
                    width: '100%',
                    padding: '8px 10px',
                    fontSize: '0.95rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(0, 0, 0, 0.15)',
                    background: '#fff',
                  }}
                />
                <small style={{ marginTop: '6px', display: 'block', color: '#334e68' }}>
                  O usa el buscador para cargar URL de carta.
                </small>
              </div>

              <div className="grupo-control">
                <label htmlFor="precio">Precio</label>
                <input id="precio" type="number" value={form.precio} onChange={handleChange} placeholder="Ej. 25000" min="0" step="1" />
              </div>

              <div className="grupo-control">
                <label htmlFor="tipo">Tipo</label>
                <input id="tipo" type="text" value={form.tipo} onChange={handleChange} placeholder="Ej. Fire / TCG" />
              </div>

              <div className="grupo-control">
                <label htmlFor="seccion">Sección</label>
                <input id="seccion" type="text" list="secciones" value={form.seccion} onChange={handleChange} placeholder="Oferta, Subasta, Clasico, Tableros" />
                <datalist id="secciones">
                  <option value="Oferta" />
                  <option value="Subasta" />
                  <option value="Clasico" />
                  <option value="Tableros" />
                </datalist>
              </div>
            </div>

            {form.img && (
              <div className="admin-image-preview-wrapper" style={{ margin: '16px 0' }}>
                <p>Previsualización de imagen</p>
                <img src={form.img} alt="Vista previa" className="admin-image-preview" style={{ maxWidth: '100%', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.08)' }} />
              </div>
            )}

            <div className="admin-actions" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="submit" className="btn-negro btn-abrir admin-action-btn" style={{ width: '100%', minWidth: '160px' }}>
                {editIndex >= 0 ? 'Guardar cambios' : 'Crear producto'}
              </button>
              {editIndex >= 0 && (
                <button type="button" className="btn-cerrar admin-action-btn" onClick={resetForm} style={{ width: '100%', minWidth: '160px' }}>
                  Cancelar
                </button>
              )}
            </div>

            {mensaje && <p className="admin-message" style={{ marginTop: '14px' }}>{mensaje}</p>}
          </form>
        </div>

        <div className="admin-card" style={{ width: '100%', background: 'rgba(245, 250, 255, 0.95)', border: '1px solid rgba(26, 35, 126, 0.12)' }}>
          <h3>Productos registrados</h3>
          <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--card)', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: '14px', overflow: 'hidden', color: 'var(--text)' }}>
              <thead style={{ background: '#d5e7ff', color: '#102a43' }}>
                <tr>
                  <th style={{ padding: '14px 12px', textAlign: 'left', width: '110px' }}>Imagen</th>
                  <th style={{ padding: '14px 12px', textAlign: 'left' }}>Nombre</th>
                  <th style={{ padding: '14px 12px', textAlign: 'left', width: '130px' }}>Precio</th>
                  <th style={{ padding: '14px 12px', textAlign: 'left', width: '140px' }}>Tipo</th>
                  <th style={{ padding: '14px 12px', textAlign: 'left', width: '140px' }}>Sección</th>
                  <th style={{ padding: '14px 12px', textAlign: 'left', width: '180px' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => (
                  <tr key={`${product.nombre}-${index}`} style={{ borderBottom: '1px solid rgba(16, 42, 67, 0.08)', color: 'var(--text)' }}>
                    <td style={{ padding: '12px' }}>
                      <img
                        src={product.img}
                        alt={product.nombre}
                        style={{ width: '80px', height: '80px', objectFit: 'contain', display: 'block', margin: '0 auto', borderRadius: '12px', border: '1px solid rgba(0, 0, 0, 0.08)', background: '#f7fbff' }}
                      />
                    </td>
                    <td style={{ padding: '12px', verticalAlign: 'middle', color: 'var(--text)' }}>{product.nombre}</td>
                    <td style={{ padding: '12px', verticalAlign: 'middle', color: 'var(--text)' }}>${product.precio.toLocaleString('es-CL')}</td>
                    <td style={{ padding: '12px', verticalAlign: 'middle', color: 'var(--text)' }}>{product.tipo}</td>
                    <td style={{ padding: '12px', verticalAlign: 'middle', textTransform: 'capitalize', color: 'var(--text)' }}>{product.seccion}</td>
                    <td style={{ padding: '12px', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button className="btn-comprar" type="button" onClick={() => handleEdit(index)} style={{ padding: '8px 14px', minWidth: '90px' }}>
                          Editar
                        </button>
                        <button className="btn-cerrar" type="button" onClick={() => handleDelete(index)} style={{ padding: '8px 14px', minWidth: '90px' }}>
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text)' }}>
                      No hay productos registrados aún.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;

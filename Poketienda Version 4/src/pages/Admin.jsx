import AdminPanel from '../components/AdminPanel';

function Admin({ products, setProducts, onLogout }) {
  return <AdminPanel products={products} setProducts={setProducts} onLogout={onLogout} />;
}

export default Admin;

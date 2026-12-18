import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

export default function SellerInventory() {
  const [products, setProducts] = useState(null);
  const [qty, setQty] = useState({});

  const load = () => api.get('/inventory').then((res) => setProducts(res.data.products));

  useEffect(() => {
    load();
  }, []);

  const restock = async (id) => {
    try {
      await api.post(`/inventory/${id}/restock`, { quantity: Number(qty[id]) });
      toast.success('Stock updated');
      setQty({ ...qty, [id]: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update stock');
    }
  };

  if (!products) return <p className="text-center mt-5 text-muted">Loading...</p>;

  const low = products.filter((p) => p.stock <= p.reorderPoint);

  return (
    <div className="container my-4" style={{ maxWidth: 900 }}>
      <h3 className="mb-3">Inventory</h3>
      {low.length > 0 && (
        <div className="alert alert-warning">
          {low.length} product{low.length > 1 ? 's are' : ' is'} at or below the reorder point.
        </div>
      )}
      {products.length === 0 ? (
        <p>No products yet. Add one from the Seller Dashboard.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Reorder at</th>
                <th>Status</th>
                <th style={{ width: 200 }}>Restock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>{p.stock}</td>
                  <td>{p.reorderPoint}</td>
                  <td>
                    {p.stock === 0 ? (
                      <span className="badge bg-danger">Out of stock</span>
                    ) : p.stock <= p.reorderPoint ? (
                      <span className="badge bg-warning text-dark">Low stock</span>
                    ) : (
                      <span className="badge bg-success">OK</span>
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      <input
                        className="form-control form-control-sm"
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={qty[p._id] || ''}
                        onChange={(e) => setQty({ ...qty, [p._id]: e.target.value })}
                      />
                      <button
                        className="btn btn-dark btn-sm"
                        disabled={!qty[p._id]}
                        onClick={() => restock(p._id)}
                      >
                        Add
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
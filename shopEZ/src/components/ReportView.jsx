import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#212529', '#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1', '#20c997', '#fd7e14', '#6c757d'];

function Panel({ title, children }) {
  return (
    <div className="card p-3 h-100">
      <h6 className="mb-3">{title}</h6>
      {children}
    </div>
  );
}

export default function ReportView({ report }) {
  const { totals, daily, topProducts, byStatus, lowStock } = report;
  const statusData = byStatus.map((s) => ({
    name: s.status.replaceAll('_', ' '),
    value: s.count,
  }));

  return (
    <>
      <div className="row row-cols-1 row-cols-md-3 g-3 mb-2">
        {[
          ['Revenue', `₹${totals.revenue}`],
          ['Orders', totals.orders],
          ['Units sold', totals.units],
        ].map(([label, value]) => (
          <div className="col" key={label}>
            <div className="card p-3">
              <div className="text-muted small">{label}</div>
              <div className="fs-3 fw-bold">{value}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="text-muted small">Totals exclude cancelled and returned orders.</p>

      <div className="row g-3 mb-3">
        <div className="col-12 col-lg-8">
          <Panel title="Revenue, last 14 days (₹)">
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={daily}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" />
                  <YAxis allowDecimals={false} />
                  <Tooltip formatter={(v) => `₹${v}`} />
                  <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#212529" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
        <div className="col-12 col-lg-4">
          <Panel title="Orders by status">
            {statusData.length === 0 ? (
              <p className="text-muted">No orders yet.</p>
            ) : (
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={70} label>
                      {statusData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <Panel title="Top products (units sold)">
            {topProducts.length === 0 ? (
              <p className="text-muted">No sales yet.</p>
            ) : (
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={100} />
                    <Tooltip />
                    <Bar dataKey="units" name="Units sold" fill="#0d6efd" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>
        </div>
        <div className="col-12 col-lg-6">
          <Panel title="Low stock">
            {lowStock.length === 0 ? (
              <p className="text-muted">All products are well stocked.</p>
            ) : (
              <table className="table table-sm mb-0">
                <thead>
                  <tr><th>Product</th><th>SKU</th><th>Stock</th><th>Reorder at</th></tr>
                </thead>
                <tbody>
                  {lowStock.map((p) => (
                    <tr key={p._id}>
                      <td>{p.name}</td>
                      <td>{p.sku}</td>
                      <td>
                        <span className={`badge bg-${p.stock === 0 ? 'danger' : 'warning text-dark'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td>{p.reorderPoint}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
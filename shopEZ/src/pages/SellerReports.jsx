import { useEffect, useState } from 'react';
import api from '../api/axios';
import ReportView from '../components/ReportView';

export default function SellerReports() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get('/reports/seller').then((res) => setReport(res.data));
  }, []);

  return (
    <div className="container my-4" style={{ maxWidth: 1000 }}>
      <h3 className="mb-3">Sales & inventory reports</h3>
      {report ? <ReportView report={report} /> : <p className="text-muted">Loading...</p>}
    </div>
  );
}
import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function IssueRegister() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRegister = async () => {
      try {
        const res = await API.get('/issues/register');
        setRecords(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load issue register');
      }
    };
    fetchRegister();
  }, []);

  return (
    <div>
      <h3>Issue Register</h3>
      {error && <p className="error">{error}</p>}
      <table className="tool-table">
        <thead>
          <tr>
            <th>Tool</th>
            <th>Mechanic</th>
            <th>Qty</th>
            <th>Issue Date</th>
            <th>Return Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r._id}>
              <td>{r.tool?.name} ({r.tool?.inventoryNumber})</td>
              <td>{r.mechanic?.name} - {r.mechanic?.level}</td>
              <td>{r.quantityIssued}</td>
              <td>{new Date(r.issueDate).toLocaleString()}</td>
              <td>{r.returnDate ? new Date(r.returnDate).toLocaleString() : '-'}</td>
              <td>{r.status}</td>
            </tr>
          ))}
          {records.length === 0 && (
            <tr>
              <td colSpan={6}>No records found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

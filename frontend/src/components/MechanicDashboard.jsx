import { useEffect, useState } from 'react';
import API from '../api/axios';
import ToolList from './ToolList';
import { useAuth } from '../context/AuthContext';

export default function MechanicDashboard() {
  const { user } = useAuth();
  const [tools, setTools] = useState([]);
  const [myIssues, setMyIssues] = useState([]);
  const [tab, setTab] = useState('inventory');
  const [message, setMessage] = useState('');

  const fetchTools = async () => {
    const res = await API.get('/tools');
    setTools(res.data);
  };

  const fetchMyIssues = async () => {
    const res = await API.get('/issues/my');
    setMyIssues(res.data);
  };

  useEffect(() => {
    fetchTools();
    fetchMyIssues();
  }, []);

  const handleIssue = async (tool) => {
    try {
      await API.post('/issues/issue', { toolId: tool._id, quantity: 1 });
      setMessage(`${tool.name} issued successfully`);
      fetchTools();
      fetchMyIssues();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to issue tool');
    }
  };

  const handleReturn = async (recordId) => {
    try {
      await API.put(`/issues/return/${recordId}`);
      setMessage('Tool returned successfully');
      fetchTools();
      fetchMyIssues();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to return tool');
    }
  };

  return (
    <div className="dashboard">
      <h2>Welcome, {user?.name} ({user?.level})</h2>
      <div className="tabs">
        <button onClick={() => setTab('inventory')} className={tab === 'inventory' ? 'active' : ''}>
          Available Tools
        </button>
        <button onClick={() => setTab('myissues')} className={tab === 'myissues' ? 'active' : ''}>
          My Issued Tools
        </button>
      </div>

      {message && <p className="success">{message}</p>}

      {tab === 'inventory' && <ToolList tools={tools} showIssueButton={true} onIssue={handleIssue} />}

      {tab === 'myissues' && (
        <table className="tool-table">
          <thead>
            <tr>
              <th>Tool</th>
              <th>Qty</th>
              <th>Issue Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {myIssues.map((r) => (
              <tr key={r._id}>
                <td>{r.tool?.name} ({r.tool?.inventoryNumber})</td>
                <td>{r.quantityIssued}</td>
                <td>{new Date(r.issueDate).toLocaleString()}</td>
                <td>{r.status}</td>
                <td>
                  {r.status === 'Issued' && (
                    <button onClick={() => handleReturn(r._id)}>Return</button>
                  )}
                </td>
              </tr>
            ))}
            {myIssues.length === 0 && (
              <tr>
                <td colSpan={5}>No tools issued yet</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

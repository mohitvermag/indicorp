import { useEffect, useState } from 'react';
import API from '../api/axios';
import AddTool from './AddTool';
import ToolList from './ToolList';
import IssueRegister from './IssueRegister';

export default function AdminDashboard() {
  const [tools, setTools] = useState([]);
  const [tab, setTab] = useState('inventory');

  const fetchTools = async () => {
    try {
      const res = await API.get('/tools');
      setTools(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTools();
  }, []);

  return (
    <div className="dashboard">
      <h2>Admin Dashboard</h2>
      <div className="tabs">
        <button onClick={() => setTab('inventory')} className={tab === 'inventory' ? 'active' : ''}>
          Tools Inventory
        </button>
        <button onClick={() => setTab('add')} className={tab === 'add' ? 'active' : ''}>
          Add Tool
        </button>
        <button onClick={() => setTab('register')} className={tab === 'register' ? 'active' : ''}>
          Issue Register
        </button>
      </div>

      {tab === 'inventory' && <ToolList tools={tools} showIssueButton={false} />}
      {tab === 'add' && <AddTool onToolAdded={(tool) => setTools([tool, ...tools])} />}
      {tab === 'register' && <IssueRegister />}
    </div>
  );
}

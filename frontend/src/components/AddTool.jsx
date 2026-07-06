import { useState } from 'react';
import API from '../api/axios';

export default function AddTool({ onToolAdded }) {
  const [form, setForm] = useState({ name: '', category: '', inventoryNumber: '', totalQuantity: 1 });
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, value));
      if (image) data.append('image', image);

      const res = await API.post('/tools', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Tool added to inventory');
      setForm({ name: '', category: '', inventoryNumber: '', totalQuantity: 1 });
      setImage(null);
      onToolAdded?.(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add tool');
    }
  };

  return (
    <div className="form-container">
      <h3>Add New Tool</h3>
      <form onSubmit={handleSubmit}>
        <label>Tool Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>Tool Category</label>
        <input
          name="category"
          value={form.category}
          onChange={handleChange}
          placeholder="Screwdriver, Wrench, Plier, Hammer..."
          required
        />

        <label>Inventory Number</label>
        <input name="inventoryNumber" value={form.inventoryNumber} onChange={handleChange} required />

        <label>Total Quantity</label>
        <input
          name="totalQuantity"
          type="number"
          min="1"
          value={form.totalQuantity}
          onChange={handleChange}
        />

        <label>Tool Image</label>
        <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} required />

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
        <button type="submit">Add Tool</button>
      </form>
    </div>
  );
}


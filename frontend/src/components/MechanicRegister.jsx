import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{6,}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobileRegex = /^[0-9]{10}$/;

export default function MechanicRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    level: 'New Recruit',
  });
  const [picture, setPicture] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!emailRegex.test(form.email)) errs.email = 'Enter a valid email address';
    if (!mobileRegex.test(form.mobile)) errs.mobile = 'Mobile number must be exactly 10 digits';
    if (!passwordRegex.test(form.password))
      errs.password = 'Password must be alphanumeric with a special character (min 6 chars)';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');
    if (!validate()) return;

    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, value));
      if (picture) data.append('picture', picture);

      await API.post('/auth/register', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Registration successful! You can now login.');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="form-container">
      <h2>Mechanic Registration</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} />
        {errors.name && <p className="error">{errors.name}</p>}

        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} />
        {errors.email && <p className="error">{errors.email}</p>}

        <label>Mobile No.</label>
        <input name="mobile" value={form.mobile} onChange={handleChange} maxLength={10} />
        {errors.mobile && <p className="error">{errors.mobile}</p>}

        <label>Password</label>
        <input name="password" type="password" value={form.password} onChange={handleChange} />
        {errors.password && <p className="error">{errors.password}</p>}

        <label>Level of Mechanic</label>
        <select name="level" value={form.level} onChange={handleChange}>
          <option>Expert</option>
          <option>Medium</option>
          <option>New Recruit</option>
          <option>Trainee</option>
        </select>

        <label>Picture</label>
        <input type="file" accept="image/*" onChange={(e) => setPicture(e.target.files[0])} />

        {serverError && <p className="error">{serverError}</p>}
        {success && <p className="success">{success}</p>}

        <button type="submit">Register</button>
      </form>
    </div>
  );
}

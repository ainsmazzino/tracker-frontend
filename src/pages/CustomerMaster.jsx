import { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  customer_name: '', address_line1: '', address_line2: '', address_line3: '',
  gst: '', unit_count: 1, pin_code: '', email: ''
};

export default function CustomerMaster() {
  const { canEdit, canDelete } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [records, setRecords] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchRecords = async () => {
    try {
      const res = await api.get('/customers');
      setRecords(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchRecords(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleUnitChange = (delta) => {
    setForm((f) => ({ ...f, unit_count: Math.max(1, (f.unit_count || 1) + delta) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customer_name.trim()) return;
    setLoading(true);
    setMsg('');
    try {
      if (editId) {
        await api.put(`/customers/${editId}`, form);
        setMsg('Customer updated successfully');
        setEditId(null);
      } else {
        await api.post('/customers', form);
        setMsg('Customer added successfully');
      }
      setForm(emptyForm);
      fetchRecords();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error saving customer');
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const handleEdit = (rec) => {
    setEditId(rec.id);
    setForm({
      customer_name: rec.customer_name || '',
      address_line1: rec.address_line1 || '',
      address_line2: rec.address_line2 || '',
      address_line3: rec.address_line3 || '',
      gst: rec.gst || '',
      unit_count: rec.unit_count || 1,
      pin_code: rec.pin_code || '',
      email: rec.email || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return;
    try {
      await api.delete(`/customers/${id}`);
      setMsg('Customer deleted');
      fetchRecords();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error deleting');
    }
    setTimeout(() => setMsg(''), 3000);
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm(emptyForm);
  };

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Customer Master</h1>

      {msg && (
        <div className={`mb-4 p-3 rounded-xl text-sm text-center ${msg.includes('Error') || msg.includes('error') ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
          {msg}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">
          {editId ? 'Edit Customer' : 'Add New Customer'}
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Customer Name *</label>
            <input name="customer_name" value={form.customer_name} onChange={handleChange} className={inputClass} required placeholder="Enter customer name" />
          </div>
          <div>
            <label className={labelClass}>Address Line 1</label>
            <input name="address_line1" value={form.address_line1} onChange={handleChange} className={inputClass} placeholder="Street address" />
          </div>
          <div>
            <label className={labelClass}>Address Line 2</label>
            <input name="address_line2" value={form.address_line2} onChange={handleChange} className={inputClass} placeholder="Area / Locality" />
          </div>
          <div>
            <label className={labelClass}>Address Line 3</label>
            <input name="address_line3" value={form.address_line3} onChange={handleChange} className={inputClass} placeholder="City / State" />
          </div>
          <div>
            <label className={labelClass}>GST Number</label>
            <input name="gst" value={form.gst} onChange={handleChange} className={inputClass} placeholder="GST number" />
          </div>
          <div>
            <label className={labelClass}>Unit Count</label>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => handleUnitChange(-1)}
                className="w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-xl text-lg font-bold text-slate-600 transition-colors">−</button>
              <span className="flex-1 text-center text-lg font-semibold text-slate-800 bg-slate-50 rounded-xl py-2">{form.unit_count || 1}</span>
              <button type="button" onClick={() => handleUnitChange(1)}
                className="w-10 h-10 bg-indigo-100 hover:bg-indigo-200 rounded-xl text-lg font-bold text-indigo-600 transition-colors">+</button>
            </div>
          </div>
          <div>
            <label className={labelClass}>Pin Code</label>
            <input name="pin_code" value={form.pin_code} onChange={handleChange} className={inputClass} placeholder="Pin code" />
          </div>
          <div>
            <label className={labelClass}>Email ID</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} placeholder="email@example.com" />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 shadow-md">
            {loading ? 'Saving...' : editId ? 'Update Customer' : 'Save Customer'}
          </button>
          {editId && (
            <button type="button" onClick={cancelEdit}
              className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-all">
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Records Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-700">Customer Records ({records.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['#', 'Customer Name', 'Address', 'GST', 'Units', 'Pin Code', 'Email', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.length === 0 ? (
                <tr><td colSpan="8" className="px-4 py-8 text-center text-slate-400">No records yet. Add your first customer above.</td></tr>
              ) : (
                records.map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{r.customer_name}</td>
                    <td className="px-4 py-3 text-slate-600">{[r.address_line1, r.address_line2, r.address_line3].filter(Boolean).join(', ')}</td>
                    <td className="px-4 py-3 text-slate-600">{r.gst}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold">{r.unit_count}</span></td>
                    <td className="px-4 py-3 text-slate-600">{r.pin_code}</td>
                    <td className="px-4 py-3 text-slate-600">{r.email}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {canEdit && (
                          <button onClick={() => handleEdit(r)}
                            className="px-3 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs font-medium hover:bg-amber-100 transition-colors">
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button onClick={() => handleDelete(r.id)}
                            className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors">
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
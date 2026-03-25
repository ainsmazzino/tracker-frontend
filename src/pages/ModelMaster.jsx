import { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function ModelMaster() {
  const { canEdit, canDelete } = useAuth();
  const [modelName, setModelName] = useState('');
  const [records, setRecords] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchRecords = async () => {
    try {
      const res = await api.get('/models');
      setRecords(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchRecords(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!modelName.trim()) return;
    setLoading(true);
    setMsg('');
    try {
      if (editId) {
        await api.put(`/models/${editId}`, { model_name: modelName });
        setMsg('Model updated successfully');
        setEditId(null);
      } else {
        await api.post('/models', { model_name: modelName });
        setMsg('Model added successfully');
      }
      setModelName('');
      fetchRecords();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error saving model');
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const handleEdit = (rec) => {
    setEditId(rec.id);
    setModelName(rec.model_name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this model? Items linked to it will also be removed.')) return;
    try {
      await api.delete(`/models/${id}`);
      setMsg('Model deleted');
      fetchRecords();
    } catch (err) { setMsg(err.response?.data?.error || 'Error deleting'); }
    setTimeout(() => setMsg(''), 3000);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Model Master</h1>

      {msg && (
        <div className={`mb-4 p-3 rounded-xl text-sm text-center ${msg.includes('Error') || msg.includes('error') ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
          {msg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">{editId ? 'Edit Model' : 'Add New Model'}</h2>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">Model Name *</label>
            <input value={modelName} onChange={(e) => setModelName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              required placeholder="Enter model name" />
          </div>
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 shadow-md whitespace-nowrap">
            {loading ? 'Saving...' : editId ? 'Update' : 'Save'}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setModelName(''); }}
              className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-all">Cancel</button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-700">Model Records ({records.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">#</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Model Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Created</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.length === 0 ? (
                <tr><td colSpan="4" className="px-4 py-8 text-center text-slate-400">No models yet.</td></tr>
              ) : records.map((r, i) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{r.model_name}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(r.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {canEdit && (
                        <button onClick={() => handleEdit(r)}
                          className="px-3 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs font-medium hover:bg-amber-100 transition-colors">Edit</button>
                      )}
                      {canDelete && (
                        <button onClick={() => handleDelete(r.id)}
                          className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors">Delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
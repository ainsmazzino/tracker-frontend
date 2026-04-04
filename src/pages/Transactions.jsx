import { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  customer_id: '', customer_unit: '', item_id: '', model_id: '',
  serial_number: '', invoice_number: '', invoice_date: '', dc_number: '', dc_date: '', remarks: ''
};

export default function Transactions() {
  const { canEdit, canDelete } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [filteredModels, setFilteredModels] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [unitOptions, setUnitOptions] = useState([]);
  const [files, setFiles] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [expandedRow, setExpandedRow] = useState(null);

  useEffect(() => {
    api.get('/customers').then(r => setCustomers(r.data)).catch(console.error);
    api.get('/items').then(r => setItems(r.data)).catch(console.error);
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await api.get('/transactions');
      setRecords(res.data);
    } catch (err) { console.error(err); }
  };

  // When customer changes, fetch details
  const handleCustomerChange = (e) => {
    const cId = e.target.value;
    setForm(f => ({ ...f, customer_id: cId, customer_unit: '' }));
    if (cId) {
      const cust = customers.find(c => c.id === parseInt(cId));
      setSelectedCustomer(cust);
      if (cust) {
        const opts = [];
        for (let i = 1; i <= (cust.unit_count || 1); i++) opts.push(i);
        setUnitOptions(opts);
      }
    } else {
      setSelectedCustomer(null);
      setUnitOptions([]);
    }
  };

  // When item changes, fetch models for that item
  const handleItemChange = async (e) => {
    const iId = e.target.value;
    setForm(f => ({ ...f, item_id: iId, model_id: '' }));
    if (iId) {
      try {
        const res = await api.get(`/items/${iId}/models`);
        setFilteredModels(res.data);
      } catch { setFilteredModels([]); }
    } else {
      setFilteredModels([]);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customer_id) return;
    setLoading(true);
    setMsg('');
    try {
      const res = await api.post('/transactions', form);
      const txId = res.data.id;

      // Upload attachments if any
      if (files.length > 0) {
        const fd = new FormData();
        files.forEach(f => fd.append('files', f));
        await api.post(`/transactions/${txId}/attachments`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setMsg('Transaction saved successfully');
      setForm(emptyForm);
      setFiles([]);
      setSelectedCustomer(null);
      setUnitOptions([]);
      setFilteredModels([]);
      fetchRecords();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error saving transaction');
    } finally {
      setLoading(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      setMsg('Transaction deleted');
      fetchRecords();
    } catch (err) { setMsg('Error deleting'); }
    setTimeout(() => setMsg(''), 3000);
  };

  // Get unique item names for dropdown (deduplicate)
  const uniqueItems = items.reduce((acc, item) => {
    if (!acc.find(a => a.item_name === item.item_name)) acc.push(item);
    return acc;
  }, []);

  const inputClass = "w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Transactions</h1>

      {msg && (
        <div className={`mb-4 p-3 rounded-xl text-sm text-center ${msg.includes('Error') || msg.includes('error') ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
          {msg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-slate-800 mb-6">New Transaction</h2>

        {/* --- SECTION 1: CUSTOMER DETAILS --- */}
        <div className="mb-6 pb-6 border-b border-slate-200">
          <h3 className="text-sm uppercase tracking-wider font-semibold text-slate-500 mb-4">Customer Details</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Customer Dropdown */}
            <div>
              <label className={labelClass}>Customer Name *</label>
              <select name="customer_id" value={form.customer_id} onChange={handleCustomerChange} className={inputClass + ' bg-white'} required>
                <option value="">Select customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.customer_name}</option>)}
              </select>
            </div>

            {/* Auto-filled customer details (read-only) */}
            {selectedCustomer && (
              <>
                <div>
                  <label className={labelClass}>Address Line 1</label>
                  <input value={selectedCustomer.address_line1 || ''} readOnly className={inputClass + ' bg-slate-50'} />
                </div>
                <div>
                  <label className={labelClass}>City</label>
                  <input value={selectedCustomer.address_line2 || ''} readOnly className={inputClass + ' bg-slate-50'} />
                </div>
                <div>
                  <label className={labelClass}>State</label>
                  <input value={selectedCustomer.address_line3 || ''} readOnly className={inputClass + ' bg-slate-50'} />
                </div>
                <div>
                  <label className={labelClass}>GST</label>
                  <input value={selectedCustomer.gst || ''} readOnly className={inputClass + ' bg-slate-50'} />
                </div>
                <div>
                  <label className={labelClass}>Pin Code</label>
                  <input value={selectedCustomer.pin_code || ''} readOnly className={inputClass + ' bg-slate-50'} />
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <input value={selectedCustomer.email || ''} readOnly className={inputClass + ' bg-slate-50'} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* --- SECTION 2: TRANSACTION DETAILS --- */}
        <div>
          <h3 className="text-sm uppercase tracking-wider font-semibold text-slate-500 mb-4">Transaction Details</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Customer Unit (Moved to Transaction section) */}
            {selectedCustomer && (
              <div>
                <label className={labelClass}>Customer Unit</label>
                <select name="customer_unit" value={form.customer_unit} onChange={handleChange} className={inputClass + ' bg-white'}>
                  <option value="">Select unit</option>
                  {unitOptions.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            )}

            {/* Item & Model */}
            <div>
              <label className={labelClass}>Model Name</label>
              <select name="item_id" value={form.item_id} onChange={handleItemChange} className={inputClass + ' bg-white'}>
                <option value="">Select item</option>
                {uniqueItems.map(i => <option key={i.id} value={i.id}>{i.item_name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Item Name</label>
              <select name="model_id" value={form.model_id} onChange={handleChange} className={inputClass + ' bg-white'}>
                <option value="">Select model</option>
                {filteredModels.map(m => <option key={m.id} value={m.id}>{m.model_name}</option>)}
              </select>
            </div>

            {/* Other fields */}
            <div>
              <label className={labelClass}>Serial Number</label>
              <input name="serial_number" value={form.serial_number} onChange={handleChange} className={inputClass} placeholder="Serial number" />
            </div>
            <div>
              <label className={labelClass}>Invoice Number</label>
              <input name="invoice_number" value={form.invoice_number} onChange={handleChange} className={inputClass} placeholder="Invoice number" />
            </div>
            <div>
              <label className={labelClass}>Invoice Date</label>
              <input name="invoice_date" type="date" value={form.invoice_date} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>DC Number</label>
              <input name="dc_number" value={form.dc_number} onChange={handleChange} className={inputClass} placeholder="DC number" />
            </div>
            <div>
              <label className={labelClass}>DC Date</label>
              <input name="dc_date" type="date" value={form.dc_date} onChange={handleChange} className={inputClass} />
            </div>
            <div className="md:col-span-2 lg:col-span-1">
              <label className={labelClass}>Remarks</label>
              <textarea name="remarks" value={form.remarks} onChange={handleChange} className={inputClass} rows="2" placeholder="Optional remarks" />
            </div>

            {/* File Upload */}
            <div className="md:col-span-2 lg:col-span-3">
              <label className={labelClass}>DC/Invoice Scanned Copy (PDFs)</label>
              <input type="file" accept="application/pdf" multiple onChange={handleFileChange}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-all" />
              {files.length > 0 && (
                <p className="mt-1 text-xs text-slate-500">{files.length} file(s) selected: {files.map(f => f.name).join(', ')}</p>
              )}
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="mt-8 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 shadow-md">
          {loading ? 'Saving...' : 'Save Transaction'}
        </button>
      </form>

      {/* Records */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-700">Transaction Records ({records.length})</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {records.length === 0 ? (
            <div className="px-4 py-8 text-center text-slate-400">No transactions yet.</div>
          ) : records.map((r) => (
            <div key={r.id} className="hover:bg-slate-50 transition-colors">
              <div className="px-6 py-4 flex items-center justify-between cursor-pointer" onClick={() => setExpandedRow(expandedRow === r.id ? null : r.id)}>
                <div className="flex items-center gap-4">
                  <div>
                    <span className="font-medium text-slate-800">{r.customer_name}</span>
                    <span className="ml-2 text-sm text-slate-500">{r.item_name} / {r.model_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">{r.invoice_number && `Inv: ${r.invoice_number}`}</span>
                  <span className="text-xs text-slate-400">{r.invoice_date && new Date(r.invoice_date).toLocaleDateString()}</span>
                  {canDelete && (
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }}
                      className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors">Delete</button>
                  )}
                  <svg className={`w-5 h-5 text-slate-400 transition-transform ${expandedRow === r.id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              {expandedRow === r.id && (
                <div className="px-6 pb-4 grid md:grid-cols-3 gap-3 text-sm">
                  <div><span className="text-slate-500">Address:</span> <span className="text-slate-700">{[r.address_line1, r.address_line2, r.address_line3].filter(Boolean).join(', ')}</span></div>
                  <div><span className="text-slate-500">GST:</span> <span className="text-slate-700">{r.customer_gst}</span></div>
                  <div><span className="text-slate-500">Pin Code:</span> <span className="text-slate-700">{r.customer_pin_code}</span></div>
                  <div><span className="text-slate-500">Unit:</span> <span className="text-slate-700">{r.customer_unit}</span></div>
                  <div><span className="text-slate-500">Serial #:</span> <span className="text-slate-700">{r.serial_number}</span></div>
                  <div><span className="text-slate-500">DC #:</span> <span className="text-slate-700">{r.dc_number}</span></div>
                  <div><span className="text-slate-500">DC Date:</span> <span className="text-slate-700">{r.dc_date && new Date(r.dc_date).toLocaleDateString()}</span></div>
                  <div><span className="text-slate-500">Remarks:</span> <span className="text-slate-700">{r.remarks}</span></div>
                  {r.attachments?.length > 0 && (
                    <div className="md:col-span-3">
                      <span className="text-slate-500">Attachments:</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {r.attachments.map(a => (
                          <a key={a.id} href={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${a.file_url}`} target="_blank" rel="noopener noreferrer"
                            className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs hover:bg-indigo-100 transition-colors">
                            {a.file_name}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
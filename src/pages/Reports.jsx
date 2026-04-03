import { useState, useEffect } from 'react';
import api from '../api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ALL_FIELDS = [
  { key: 'customer_name', label: 'Customer Name' },
  { key: 'address_line1', label: 'Address Line 1' },
  { key: 'address_line2', label: 'City' },
  { key: 'address_line3', label: 'State' },
  { key: 'customer_gst', label: 'Customer GST' },
  { key: 'customer_pin_code', label: 'Pin Code' },
  { key: 'customer_email', label: 'Email' },
  { key: 'customer_unit', label: 'Customer Unit' },
  { key: 'item_name', label: 'Item Name' },
  { key: 'model_name', label: 'Model Name' },
  { key: 'serial_number', label: 'Serial Number' },
  { key: 'invoice_number', label: 'Invoice Number' },
  { key: 'invoice_date', label: 'Invoice Date' },
  { key: 'invoice_date_date', label: 'Invoice Date (Date)' },
  { key: 'invoice_date_month', label: 'Invoice Date (Month)' },
  { key: 'invoice_date_year', label: 'Invoice Date (Year)' },
  { key: 'dc_number', label: 'DC Number' },
  { key: 'dc_date', label: 'DC Date' },
  { key: 'remarks', label: 'Remarks' },
];

const COUNT_FIELDS = [
  { key: 'item_name', label: 'Item' },
  { key: 'customer_name', label: 'Customer Name' },
  { key: 'model_name', label: 'Model' },
  { key: 'invoice_date_date', label: 'Invoice Date (Date)' },
  { key: 'invoice_date_month', label: 'Invoice Date (Month)' },
  { key: 'invoice_date_year', label: 'Invoice Date (Year)' },
  { key: 'address_line2', label: 'City' },
  { key: 'address_line3', label: 'State' },
];

// Map count field keys to their display labels for the table header
const COUNT_LABELS = {
  item_name_count: 'Item Count',
  customer_name_count: 'Customer Count',
  model_name_count: 'Model Count',
  invoice_date_date_count: 'Date Count',
  invoice_date_month_count: 'Month Count',
  invoice_date_year_count: 'Year Count',
  address_line2_count: 'City Count',
  address_line3_count: 'State Count',
};

export default function Reports() {
  const [selectFields, setSelectFields] = useState([]);
  const [groupByFields, setGroupByFields] = useState([]);
  const [countFields, setCountFields] = useState([]);
  const [orderByField, setOrderByField] = useState('');
  const [orderDirection, setOrderDirection] = useState('asc');
  const [customerFilter, setCustomerFilter] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [reportFields, setReportFields] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  useEffect(() => {
    api.get('/customers').then(r => setCustomers(r.data)).catch(console.error);
  }, []);

  const toggleField = (field, list, setList) => {
    if (list.includes(field)) {
      setList(list.filter(f => f !== field));
    } else {
      setList([...list, field]);
    }
  };

  const isCountMode = countFields.length > 0;

  const handleGenerate = async () => {
    if (selectFields.length === 0) return;
    setLoading(true);
    try {
      const res = await api.post('/reports/generate', {
        selectFields,
        groupByFields: isCountMode ? [] : groupByFields,
        orderByField,
        orderDirection,
        customerFilter,
        countFields
      });
      setReportData(res.data.data);
      setReportFields(res.data.fields);
      setGenerated(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getFieldLabel = (f) => {
    if (COUNT_LABELS[f]) return COUNT_LABELS[f];
    const found = ALL_FIELDS.find(af => af.key === f);
    return found ? found.label : f;
  };

  const downloadPDF = () => {
    const doc = new jsPDF({ orientation: reportFields.length > 6 ? 'landscape' : 'portrait' });
    doc.setFontSize(16);
    doc.text(isCountMode ? 'Count Report' : 'Transaction Report', 14, 20);
    doc.setFontSize(9);
    doc.text('Generated: ' + new Date().toLocaleString(), 14, 28);

    const headers = reportFields.map(f => getFieldLabel(f));
    const body = reportData.map(row => reportFields.map(f => {
      const val = row[f];
      if (val === null || val === undefined) return '';
      if (f.includes('date') && !f.includes('count')) return new Date(val).toLocaleDateString();
      return String(val);
    }));

    autoTable(doc, {
      head: [headers],
      body,
      startY: 34,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [79, 70, 229], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    doc.save(isCountMode ? 'count-report.pdf' : 'transaction-report.pdf');
  };

  const boxClass = "bg-white rounded-2xl shadow-sm border border-slate-200 p-5";

  const chipClass = (active) =>
    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer select-none ' +
    (active
      ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300'
      : 'bg-slate-50 text-slate-600 hover:bg-slate-100');

  const countChipClass = (active) =>
    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer select-none ' +
    (active
      ? 'bg-violet-100 text-violet-700 ring-2 ring-violet-300'
      : 'bg-slate-50 text-slate-600 hover:bg-slate-100');

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Reports</h1>

      {/* Count mode indicator */}
      {isCountMode && (
        <div className="mb-4 p-3 bg-violet-50 border border-violet-200 text-violet-700 rounded-xl text-sm text-center">
          Count Report Mode — Selection fields will be grouped, Count fields will show totals. GroupBy box is disabled in this mode.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Selection Box */}
        <div className={boxClass}>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold">1</span>
            Selection
            <span className="text-xs font-normal text-slate-400 ml-auto">{selectFields.length} selected</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {ALL_FIELDS.map(f => (
              <button key={f.key} onClick={() => toggleField(f.key, selectFields, setSelectFields)} className={chipClass(selectFields.includes(f.key))}>
                {selectFields.includes(f.key) && <span className="mr-1 text-indigo-500">#{selectFields.indexOf(f.key) + 1}</span>}
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Count Box (NEW) */}
        <div className={boxClass + (isCountMode ? ' ring-2 ring-violet-300' : '')}>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-violet-100 text-violet-700 rounded-full flex items-center justify-center text-xs font-bold">2</span>
            Count
            <span className="text-xs font-normal text-slate-400 ml-auto">
              {countFields.length > 0 ? countFields.length + ' selected' : 'optional'}
            </span>
          </h3>
          <p className="text-xs text-slate-400 mb-3">Select fields to count. Works with Selection fields to generate a count-based report.</p>
          <div className="flex flex-wrap gap-2">
            {COUNT_FIELDS.map(f => (
              <button key={f.key} onClick={() => toggleField(f.key, countFields, setCountFields)} className={countChipClass(countFields.includes(f.key))}>
                {countFields.includes(f.key) && <span className="mr-1 text-violet-500">#{countFields.indexOf(f.key) + 1}</span>}
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* GroupBy Box */}
        <div className={boxClass + (isCountMode ? ' opacity-50 pointer-events-none' : '')}>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-xs font-bold">3</span>
            Group By
            <span className="text-xs font-normal text-slate-400 ml-auto">
              {isCountMode ? 'auto (count mode)' : groupByFields.length + ' selected'}
            </span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {ALL_FIELDS.map(f => (
              <button key={f.key} onClick={() => toggleField(f.key, groupByFields, setGroupByFields)} className={chipClass(groupByFields.includes(f.key))}>
                {groupByFields.includes(f.key) && <span className="mr-1 text-emerald-500">#{groupByFields.indexOf(f.key) + 1}</span>}
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* OrderBy Box */}
        <div className={boxClass}>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center text-xs font-bold">4</span>
            Order By
          </h3>
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <select value={orderByField} onChange={(e) => setOrderByField(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none">
                <option value="">None {isCountMode ? '(defaults to count desc)' : ''}</option>
                {ALL_FIELDS.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
              </select>
            </div>
            <div className="flex gap-1">
              <button onClick={() => setOrderDirection('asc')}
                className={'px-3 py-2 rounded-lg text-xs font-medium ' + (orderDirection === 'asc' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-50 text-slate-500')}>
                ↑ ASC
              </button>
              <button onClick={() => setOrderDirection('desc')}
                className={'px-3 py-2 rounded-lg text-xs font-medium ' + (orderDirection === 'desc' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-50 text-slate-500')}>
                ↓ DESC
              </button>
            </div>
          </div>
        </div>

        {/* Customer Filter Box */}
        <div className={boxClass + ' md:col-span-2'}>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 bg-rose-100 text-rose-700 rounded-full flex items-center justify-center text-xs font-bold">5</span>
            Customer Filter
            <span className="text-xs font-normal text-slate-400 ml-auto">
              {!selectFields.includes('customer_name') ? '(select Customer Name first)' : customerFilter.length + ' selected'}
            </span>
          </h3>
          {selectFields.includes('customer_name') ? (
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {customers.map(c => (
                <button key={c.id} onClick={() => toggleField(c.customer_name, customerFilter, setCustomerFilter)}
                  className={chipClass(customerFilter.includes(c.customer_name))}>
                  {c.customer_name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">Enable &ldquo;Customer Name&rdquo; in Selection box to use this filter.</p>
          )}
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex gap-4 mb-6">
        <button onClick={handleGenerate} disabled={selectFields.length === 0 || loading}
          className={'px-6 py-2.5 text-white rounded-xl font-medium transition-all disabled:opacity-50 shadow-md ' +
            (isCountMode
              ? 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700')}>
          {loading ? 'Generating...' : isCountMode ? 'Generate Count Report' : 'Generate Report'}
        </button>
        {generated && reportData.length > 0 && (
          <button onClick={downloadPDF}
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-medium hover:from-emerald-700 hover:to-teal-700 transition-all shadow-md">
            Download as PDF
          </button>
        )}
      </div>

      {/* Report Table */}
      {generated && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-700">
              {isCountMode ? 'Count Report' : 'Report'} Results ({reportData.length} rows)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {reportFields.map(f => (
                    <th key={f} className={'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap ' +
                      (f.includes('_count') ? 'text-violet-600 bg-violet-50' : 'text-slate-500')}>
                      {getFieldLabel(f)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reportData.length === 0 ? (
                  <tr>
                    <td colSpan={reportFields.length} className="px-4 py-8 text-center text-slate-400">
                      No data found for the selected criteria.
                    </td>
                  </tr>
                ) : reportData.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    {reportFields.map(f => (
                      <td key={f} className={'px-4 py-3 whitespace-nowrap ' +
                        (f.includes('_count') ? 'text-violet-700 font-semibold' : 'text-slate-700')}>
                        {f.includes('date') && !f.includes('count') && row[f]
                          ? new Date(row[f]).toLocaleDateString()
                          : (row[f] !== null && row[f] !== undefined ? String(row[f]) : '\u2014')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
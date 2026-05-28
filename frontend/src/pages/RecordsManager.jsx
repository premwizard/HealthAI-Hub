import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { FileText, Download, Trash2, Edit, Image as ImageIcon } from 'lucide-react';
// axios not used directly here; api helper handles requests and auth

export default function RecordsManager(){
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ patient_email: '', type: 'text', date: '', content: '' });
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(()=>{ fetchList(); }, []);

  async function fetchList(){
    setLoading(true);
    try{
      const res = await api.get('/records/list');
      setRecords(res.data.records || []);
    }catch(e){console.error(e);}    
    setLoading(false);
  }

  async function upload(e){
    e.preventDefault();
    try{
      if (editId) {
        // update (use api helper to include Authorization header)
        const res = await api.put(`/records/update/${editId}`, form);
        if (res.data.ok) {
          setForm({ patient_email: '', type: 'text', date: '', content: '' });
          setEditId(null);
          fetchList();
        } else alert(res.data.error || 'Failed');
      } else {
        // create
        const res = await api.post('/records/upload', form);
        if (res.data.ok) { setForm({ patient_email: '', type: 'text', date: '', content: '' }); fetchList(); }
        else alert(res.data.error || 'Failed');
      }
    }catch(e){console.error(e); alert('Upload failed');}    
  }

  // Use project api helper so Authorization header and baseURL are included
  const deleteRecord = async (recordId) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      const response = await api.delete(`/records/delete/${recordId}`);
      if (response.data.ok) fetchList();
      else alert(response.data.error || 'Failed');
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('Delete failed: ' + (error.response?.data?.error || error.message));
    }
  };

  function startEdit(r){
    setEditId(r.id);
    setForm({ patient_email: r.patient_email, type: r.type, date: r.date, content: r.content });
  }

  function cancelEdit(){
    setEditId(null);
    setForm({ patient_email: '', type: 'text', date: '', content: '' });
  }

  const downloadContent = (r) => {
    if (r.type === 'image') {
      // download image
      const link = document.createElement('a');
      link.href = `data:image/png;base64,${r.content}`;
      link.download = `record-${r.id || r._id}.png`;
      document.body.appendChild(link); link.click(); link.remove();
    } else {
      const blob = new Blob([r.content || ''], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `record-${r.id || r._id}.txt`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="pt-20 p-6 min-h-screen bg-gray-50">
      <div className="w-full">
        <div className="flex items-center gap-3 mb-6">
          <FileText className="w-8 h-8 text-indigo-600" />
          <div>
            <h2 className="text-2xl font-bold">Health Records</h2>
            <p className="text-sm text-gray-500">Upload and manage patient health records (text or images).</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={upload} className="bg-white p-6 rounded-2xl shadow">
            <h3 className="font-semibold mb-3">{editId ? 'Edit Record' : 'Upload Record'}</h3>
            <input placeholder="Patient email" value={form.patient_email} onChange={e=>setForm({...form, patient_email: e.target.value})} className="w-full p-3 border rounded mb-3" />
            <select value={form.type} onChange={e=>setForm({...form, type: e.target.value, content: ''})} className="w-full p-3 border rounded mb-3">
              <option value="text">Text</option>
              <option value="image">Image (base64)</option>
            </select>
            <input placeholder="Date" value={form.date} onChange={e=>setForm({...form, date: e.target.value})} className="w-full p-3 border rounded mb-3" />
            {form.type === 'image' ? (
              <div className="mb-3">
                <label className="block text-sm text-gray-600 mb-1">Upload Image</label>
                <input type="file" accept="image/*" onChange={async e => {
                  const file = e.target.files[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = ev => {
                    const base64 = ev.target.result.split(',')[1];
                    setForm(f => ({ ...f, content: base64 }));
                  };
                  reader.readAsDataURL(file);
                }} className="w-full p-2 border rounded" />
                {form.content && <div className="mt-2"><img src={`data:image/png;base64,${form.content}`} alt="preview" className="w-32 h-32 object-contain border rounded" /></div>}
              </div>
            ) : (
              <textarea placeholder="Content" value={form.content} onChange={e=>setForm({...form, content: e.target.value})} className="w-full p-3 border rounded mb-3" rows={6} />
            )}
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-indigo-600 text-white p-3 rounded">{editId ? 'Update' : 'Upload'} Record</button>
              {editId && <button type="button" onClick={cancelEdit} className="flex-1 bg-gray-300 text-gray-700 p-3 rounded">Cancel</button>}
            </div>
          </form>

          <div className="lg:col-span-2">
            <div className="bg-white p-4 rounded-2xl shadow mb-4">
              <h3 className="font-semibold">Records</h3>
            </div>
            {loading ? <div className="bg-white p-6 rounded shadow text-center">Loading...</div> : (
              <div className="space-y-3">
                {records.map((r)=> (
                  <div key={r.id || r._id} className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {r.type === 'image' ? (
                        <div className="w-16 h-16 rounded overflow-hidden border border-gray-200 flex items-center justify-center bg-gray-50">
                          {r.content ? <img src={`data:image/png;base64,${r.content}`} alt="record" className="w-full h-full object-contain" /> : <ImageIcon className="w-8 h-8 text-gray-400" />}
                        </div>
                      ) : null}
                      <div>
                        <div className="font-semibold">{r.type} — {r.patient_email}</div>
                        <div className="text-sm text-gray-600">{r.date || r.uploaded_at}</div>
                        {r.type === 'text' && <div className="text-xs text-gray-500 mt-1 max-w-xs truncate">{r.content}</div>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={()=>downloadContent(r)} className="text-gray-600 hover:text-gray-900" title="Download"><Download className="w-5 h-5" /></button>
                      <button onClick={()=>startEdit(r)} className="text-blue-600 hover:text-blue-900" title="Edit"><Edit className="w-5 h-5" /></button>
                      <button onClick={()=>deleteRecord(r.id)} className="text-red-600 hover:text-red-900" title="Delete"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

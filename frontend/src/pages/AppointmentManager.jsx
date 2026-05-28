import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Calendar, User, Clock, X } from 'lucide-react';

export default function AppointmentManager() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ patient_email: '', doctor_id: '', datetime: '', reason: '' });

  useEffect(() => { fetchList(); }, []);

  async function fetchList() {
    setLoading(true);
    try {
      const res = await api.get('/appointments/list');
      setAppointments(res.data.appointments || []);
    } catch (e) {
      console.error(e);
    } finally { setLoading(false); }
  }

  async function handleBook(e) {
    e.preventDefault();
    try {
      const res = await api.post('/appointments/book', form);
      if (res.data.ok) {
        fetchList();
        setForm({ patient_email: '', doctor_id: '', datetime: '', reason: '' });
      } else alert(res.data.error || 'Failed');
    } catch (e) { console.error(e); alert('Failed to book'); }
  }

  async function handleCancel(id) {
    if (!confirm('Cancel this appointment?')) return;
    try {
      const res = await api.post(`/appointments/cancel/${id}`);
      if (res.data.ok) fetchList();
    } catch (e) { console.error(e); }
  }

  return (
    <div className="pt-20 p-6 min-h-screen bg-gray-50">
      <div className="w-full">
        <div className="flex items-center gap-3 mb-6">
          <Calendar className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold">Appointment Manager</h2>
            <p className="text-sm text-gray-500">Book, reschedule, or cancel your appointments.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleBook} className="col-span-1 bg-white p-6 rounded-2xl shadow">
            <h3 className="font-semibold mb-4">Book Appointment</h3>
            <div className="space-y-3">
              <input placeholder="Patient email" value={form.patient_email} onChange={(e)=>setForm({...form, patient_email: e.target.value})} className="w-full p-3 border rounded" />
              <input placeholder="Doctor ID" value={form.doctor_id} onChange={(e)=>setForm({...form, doctor_id: e.target.value})} className="w-full p-3 border rounded" />
              <input type="datetime-local" placeholder="Datetime" value={form.datetime} onChange={(e)=>setForm({...form, datetime: e.target.value})} className="w-full p-3 border rounded" />
              <input placeholder="Reason" value={form.reason} onChange={(e)=>setForm({...form, reason: e.target.value})} className="w-full p-3 border rounded" />
              <button type="submit" className="w-full mt-2 bg-indigo-600 text-white p-3 rounded">Book Appointment</button>
            </div>
          </form>

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded-2xl shadow">
              <h3 className="font-semibold">Your Appointments</h3>
            </div>

            {loading ? (
              <div className="bg-white p-6 rounded shadow text-center">Loading...</div>
            ) : (
              <div className="space-y-3">
                {appointments.map((a) => (
                  <div key={a.id || a._id} className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{a.day || a.datetime}</div>
                      <div className="text-sm text-gray-600">{a.patient_email} • {a.reason}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`px-3 py-1 rounded-full text-sm ${a.status === 'scheduled' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{a.status}</div>
                      <button onClick={()=>handleCancel(a.id || a._id)} className="text-red-600 p-2 rounded hover:bg-red-50"><X className="w-4 h-4" /></button>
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

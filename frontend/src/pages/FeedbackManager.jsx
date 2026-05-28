import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { MessageSquare, Star } from 'lucide-react';

export default function FeedbackManager(){
  const [feedbacks, setFeedbacks] = useState([]);
  const [form, setForm] = useState({ user_email:'', doctor_id:'', rating:5, comment:'' });
  const [loading, setLoading] = useState(false);

  useEffect(()=>{ fetchList(); }, []);

  async function fetchList(){
    setLoading(true);
    try{
      const res = await api.get('/feedback/list');
      setFeedbacks(res.data.feedbacks || []);
    }catch(e){console.error(e);}    
    setLoading(false);
  }

  async function submit(e){
    e.preventDefault();
    try{
      const res = await api.post('/feedback/submit', form);
      if (res.data.ok) { setForm({ user_email:'', doctor_id:'', rating:5, comment:'' }); fetchList(); }
      else alert(res.data.error || 'Failed');
    }catch(e){console.error(e); alert('Submit failed');}    
  }

  return (
    <div className="pt-20 p-6 min-h-screen bg-gray-50">
      <div className="w-full">
        <div className="flex items-center gap-3 mb-6">
          <MessageSquare className="w-8 h-8 text-yellow-600" />
          <div>
            <h2 className="text-2xl font-bold">Feedback & Ratings</h2>
            <p className="text-sm text-gray-500">Collect feedback from users and view ratings for providers.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={submit} className="bg-white p-6 rounded-2xl shadow">
            <h3 className="font-semibold mb-3">Leave Feedback</h3>
            <input placeholder="Your email" value={form.user_email} onChange={e=>setForm({...form, user_email: e.target.value})} className="w-full p-3 border rounded mb-3" />
            <input placeholder="Doctor ID" value={form.doctor_id} onChange={e=>setForm({...form, doctor_id: e.target.value})} className="w-full p-3 border rounded mb-3" />
            <div className="mb-3">
              <label className="block text-sm text-gray-600 mb-1">Rating</label>
              <div className="inline-flex items-center gap-1">
                {Array.from({length:5}).map((_,i)=> (
                  <button key={i} type="button" onClick={()=>setForm({...form, rating: i+1})} className={`p-1 ${i < form.rating ? 'text-yellow-500' : 'text-gray-300'}`}><Star className="w-5 h-5" /></button>
                ))}
              </div>
            </div>
            <textarea placeholder="Comment" value={form.comment} onChange={e=>setForm({...form, comment: e.target.value})} className="w-full p-3 border rounded mb-3" rows={5} />
            <button className="w-full bg-indigo-600 text-white p-3 rounded">Submit Feedback</button>
          </form>

          <div className="lg:col-span-2">
            <div className="bg-white p-4 rounded-2xl shadow mb-4">
              <h3 className="font-semibold">All Feedback</h3>
            </div>
            {loading ? <div className="bg-white p-6 rounded shadow text-center">Loading...</div> : (
              <div className="space-y-3">
                {feedbacks.map((f)=> (
                  <div key={f.id || f._id} className="bg-white p-4 rounded-lg shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-semibold">{f.user_email} <span className="text-sm text-gray-500">(Doctor: {f.doctor_id || 'N/A'})</span></div>
                        <div className="text-sm text-gray-600 mt-1">{f.comment}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-yellow-500 font-semibold">{f.rating} / 5</div>
                        <div className="text-xs text-gray-500">{f.created_at}</div>
                      </div>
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

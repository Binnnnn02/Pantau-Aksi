import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Trash2, LogOut } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import MapComponent from '../components/MapComponent';

export default function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [activeTab, setActiveTab] = useState('incidents');
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('-6.2088');
  const [longitude, setLongitude] = useState('106.8456');
  const [status, setStatus] = useState('Kuning');
  const [confidence, setConfidence] = useState('Tinggi');
  const [sourceId, setSourceId] = useState('SOURCE_A');

  useEffect(() => {
    checkUser();
    fetchData();
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) navigate('/admin/login');
  }

  async function fetchData() {
    const { data: repData } = await supabase.from('reports').select('*').order('created_at', { ascending: false });
    const { data: incData } = await supabase.from('incidents').select('*').order('last_updated', { ascending: false });
    setReports(repData || []);
    setIncidents(incData || []);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate('/admin/login');
  }

  async function handleCreateIncident(e) {
    e.preventDefault();
    const { data: { session } } = await supabase.auth.getSession();

    const { data: repData, error: repError } = await supabase.from('reports').insert([{
      title, description, latitude: parseFloat(latitude), longitude: parseFloat(longitude), status, source_id: sourceId, is_verified: true
    }]).select().single();

    if (repError) {
      alert('Gagal membuat laporan: ' + repError.message);
      return;
    }

    const { data: incData, error: incError } = await supabase.from('incidents').insert([{
      report_id: repData.id,
      title, description, latitude: parseFloat(latitude), longitude: parseFloat(longitude), status, confidence_level: confidence, is_active: true, last_updated: new Date()
    }]).select().single();

    if (incError) {
      alert('Gagal membuat incident: ' + incError.message);
      return;
    }

    await supabase.from('incident_updates').insert([{
      incident_id: incData.id,
      previous_status: null,
      new_status: status,
      changed_by: session.user.id,
      notes: 'Pembuatan titik baru oleh admin'
    }]);

    setTitle('');
    setDescription('');
    fetchData();
    alert('Titik lokasi berhasil ditambahkan ke peta publik!');
  }

  function handleMapLocationSelect(lat, lng) {
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
  }

  async function handleDeleteIncident(id) {
    if (!confirm('Hapus titik ini dari peta publik?')) return;
    await supabase.from('incidents').update({ is_active: false }).eq('id', id);
    fetchData();
  }

  return (
    <div className="flex-1 bg-slate-50 flex flex-col">
      <div className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-lg font-bold text-slate-900">Dashboard Verifikasi & Admin</h1>
        <button onClick={handleLogout} className="flex items-center gap-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded transition font-medium">
          <LogOut className="w-3.5 h-3.5" /> Keluar
        </button>
      </div>

      <div className="max-w-7xl w-full mx-auto p-6 space-y-6 flex-1">
        <div className="flex border-b gap-4">
          <button 
            onClick={() => setActiveTab('incidents')}
            className={`pb-2 text-sm font-semibold border-b-2 transition ${activeTab === 'incidents' ? 'border-primary text-primary' : 'border-transparent text-slate-500'}`}
          >
            Incident Aktif di Peta ({incidents.filter(i => i.is_active).length})
          </button>
          <button 
            onClick={() => setActiveTab('create')}
            className={`pb-2 text-sm font-semibold border-b-2 transition ${activeTab === 'create' ? 'border-primary text-primary' : 'border-transparent text-slate-500'}`}
          >
            + Tambah Titik Lokasi
          </button>
        </div>

        {activeTab === 'create' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="bg-white p-6 rounded-xl border shadow-sm">
              <h3 className="font-bold text-slate-800 mb-4">Form Tambah / Perbarui Kondisi Area</h3>
              <form onSubmit={handleCreateIncident} className="space-y-4 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Nama Lokasi / Judul</label>
                  <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="Contoh: Kawasan DPR/MPR" className="w-full p-2 border rounded" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Latitude</label>
                    <input type="text" required value={latitude} onChange={e => setLatitude(e.target.value)} className="w-full p-2 border rounded" />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Longitude</label>
                    <input type="text" required value={longitude} onChange={e => setLongitude(e.target.value)} className="w-full p-2 border rounded" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 -mt-2">Klik lokasi di peta sebelah untuk mengisi otomatis, atau ketik manual di atas.</p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Status Mobilitas</label>
                    <select value={status} onChange={e => setStatus(e.target.value)} className="w-full p-2 border rounded">
                      <option value="Hijau">Hijau - Normal</option>
                      <option value="Kuning">Kuning - Potensi Gangguan</option>
                      <option value="Oranye">Oranye - Mobilitas Terganggu</option>
                      <option value="Merah">Merah - Hindari (Bahaya)</option>
                      <option value="Hitam">Hitam - Ditutup</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Kepercayaan</label>
                    <select value={confidence} onChange={e => setConfidence(e.target.value)} className="w-full p-2 border rounded">
                      <option value="Tinggi">Tinggi</option>
                      <option value="Sedang">Sedang</option>
                      <option value="Rendah">Rendah</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Sumber Internal</label>
                    <select value={sourceId} onChange={e => setSourceId(e.target.value)} className="w-full p-2 border rounded">
                      <option value="SOURCE_A">SOURCE_A</option>
                      <option value="SOURCE_B">SOURCE_B</option>
                      <option value="SOURCE_C">SOURCE_C</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Deskripsi / Keterangan</label>
                  <textarea rows="3" required value={description} onChange={e => setDescription(e.target.value)} placeholder="Kepadatan tinggi dilaporkan di sekitar area..." className="w-full p-2 border rounded"></textarea>
                </div>
                <button type="submit" className="bg-primary text-white font-medium px-4 py-2 rounded shadow hover:bg-primary-dark transition">
                  Publikasikan ke Peta
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl border shadow-sm overflow-hidden h-[420px] lg:h-[560px] lg:sticky lg:top-6">
              <MapComponent
                incidents={incidents.filter(i => i.is_active)}
                editable={true}
                pickedLocation={[parseFloat(latitude) || -6.2088, parseFloat(longitude) || 106.8456]}
                onLocationSelect={handleMapLocationSelect}
              />
            </div>
          </div>
        )}

        {activeTab === 'incidents' && (
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-100 border-b text-slate-700">
                <tr>
                  <th className="p-3">Lokasi</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Keterangan</th>
                  <th className="p-3">Update Terakhir</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {incidents.filter(i => i.is_active).map(inc => (
                  <tr key={inc.id} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-900">{inc.title}</td>
                    <td className="p-3"><StatusBadge status={inc.status} /></td>
                    <td className="p-3 text-slate-600 max-w-xs truncate">{inc.description}</td>
                    <td className="p-3 text-slate-500">{new Date(inc.last_updated).toLocaleTimeString('id-ID')} WIB</td>
                    <td className="p-3 text-right">
                      <button onClick={() => handleDeleteIncident(inc.id)} className="text-red-600 hover:text-red-800 p-1">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

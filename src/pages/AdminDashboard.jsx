import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Trash2, LogOut, History, Pencil } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import LifecycleBadge from '../components/LifecycleBadge';
import MapComponent from '../components/MapComponent';
import IncidentHistoryModal from '../components/IncidentHistoryModal';

const ACTIVE_LIFECYCLES = ['AKTIF', 'TERKENDALI'];

export default function AdminDashboard() {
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
  const [alternativeRoute, setAlternativeRoute] = useState('');

  const [editingIncident, setEditingIncident] = useState(null);
  const [historyIncident, setHistoryIncident] = useState(null);

  useEffect(() => {
    checkUser();
    fetchData();
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) navigate('/admin/login');
  }

  async function fetchData() {
    const { data: incData } = await supabase.from('incidents').select('*').order('last_updated', { ascending: false });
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
      title, description, latitude: parseFloat(latitude), longitude: parseFloat(longitude),
      status, confidence_level: confidence, lifecycle: 'AKTIF', is_active: true,
      alternative_route: alternativeRoute || null,
      last_updated: new Date()
    }]).select().single();

    if (incError) {
      alert('Gagal membuat incident: ' + incError.message);
      return;
    }

    await supabase.from('incident_updates').insert([{
      incident_id: incData.id,
      previous_status: null,
      new_status: status,
      previous_lifecycle: null,
      new_lifecycle: 'AKTIF',
      changed_by: session.user.id,
      changed_by_email: session.user.email,
      notes: 'Pembuatan titik baru oleh admin'
    }]);

    setTitle('');
    setDescription('');
    setAlternativeRoute('');
    fetchData();
    alert('Titik lokasi berhasil ditambahkan ke peta publik!');
  }

  function handleMapLocationSelect(lat, lng) {
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
  }

  function openEdit(incident) {
    setEditingIncident({
      ...incident,
      _newStatus: incident.status,
      _newLifecycle: incident.lifecycle || 'AKTIF',
      _newAlternativeRoute: incident.alternative_route || '',
      _notes: '',
    });
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    const inc = editingIncident;
    const { data: { session } } = await supabase.auth.getSession();

    const statusChanged = inc._newStatus !== inc.status;
    const lifecycleChanged = inc._newLifecycle !== (inc.lifecycle || 'AKTIF');

    const { error: updateError } = await supabase.from('incidents').update({
      status: inc._newStatus,
      lifecycle: inc._newLifecycle,
      is_active: ACTIVE_LIFECYCLES.includes(inc._newLifecycle),
      alternative_route: inc._newAlternativeRoute || null,
      last_updated: new Date(),
    }).eq('id', inc.id);

    if (updateError) {
      alert('Gagal memperbarui kejadian: ' + updateError.message);
      return;
    }

    if (statusChanged || lifecycleChanged || inc._notes) {
      await supabase.from('incident_updates').insert([{
        incident_id: inc.id,
        previous_status: inc.status,
        new_status: inc._newStatus,
        previous_lifecycle: inc.lifecycle || 'AKTIF',
        new_lifecycle: inc._newLifecycle,
        changed_by: session.user.id,
        changed_by_email: session.user.email,
        notes: inc._notes || null,
      }]);
    }

    setEditingIncident(null);
    fetchData();
  }

  async function handleDeleteIncident(id) {
    if (!confirm('Arsipkan titik ini dari peta publik?')) return;
    const { data: { session } } = await supabase.auth.getSession();
    const inc = incidents.find((i) => i.id === id);

    await supabase.from('incidents').update({ lifecycle: 'DIARSIPKAN', is_active: false }).eq('id', id);

    if (inc) {
      await supabase.from('incident_updates').insert([{
        incident_id: id,
        previous_status: inc.status,
        new_status: inc.status,
        previous_lifecycle: inc.lifecycle || 'AKTIF',
        new_lifecycle: 'DIARSIPKAN',
        changed_by: session.user.id,
        changed_by_email: session.user.email,
        notes: 'Diarsipkan oleh admin',
      }]);
    }

    fetchData();
  }

  const activeIncidents = incidents.filter((i) => ACTIVE_LIFECYCLES.includes(i.lifecycle));

  return (
    <div className="flex-1 bg-slate-50 flex flex-col overflow-y-auto">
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
            Incident Aktif di Peta ({activeIncidents.length})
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
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Rute Alternatif (opsional)</label>
                  <input type="text" value={alternativeRoute} onChange={e => setAlternativeRoute(e.target.value)} placeholder="Contoh: Gunakan Jl. Sudirman via Bundaran HI" className="w-full p-2 border rounded" />
                  <p className="mt-1 text-[11px] text-slate-400">Akan tampil ke publik sebagai saran jalan pengganti, lengkap dengan tombol buka Google Maps.</p>
                </div>
                <button type="submit" className="bg-primary text-white font-medium px-4 py-2 rounded shadow hover:bg-primary-dark transition">
                  Publikasikan ke Peta
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl border shadow-sm overflow-hidden h-[420px] lg:h-[560px] lg:sticky lg:top-6">
              <MapComponent
                incidents={activeIncidents}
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
                  <th className="p-3">Siklus</th>
                  <th className="p-3">Keterangan</th>
                  <th className="p-3">Update Terakhir</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {activeIncidents.map(inc => (
                  <tr key={inc.id} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-900">{inc.title}</td>
                    <td className="p-3"><StatusBadge status={inc.status} /></td>
                    <td className="p-3"><LifecycleBadge lifecycle={inc.lifecycle} /></td>
                    <td className="p-3 text-slate-600 max-w-xs truncate">{inc.description}</td>
                    <td className="p-3 text-slate-500">{new Date(inc.last_updated).toLocaleTimeString('id-ID')} WIB</td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <button onClick={() => setHistoryIncident(inc)} title="Lihat riwayat" className="text-slate-500 hover:text-blue-700 p-1">
                        <History className="w-4 h-4 inline" />
                      </button>
                      <button onClick={() => openEdit(inc)} title="Perbarui status" className="text-slate-500 hover:text-blue-700 p-1">
                        <Pencil className="w-4 h-4 inline" />
                      </button>
                      <button onClick={() => handleDeleteIncident(inc.id)} title="Arsipkan" className="text-red-600 hover:text-red-800 p-1">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
                {activeIncidents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">Belum ada incident aktif.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingIncident && (
        <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <form onSubmit={handleSaveEdit} className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <h3 className="font-bold text-slate-800 text-sm">Perbarui: {editingIncident.title}</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Status Mobilitas</label>
                <select
                  value={editingIncident._newStatus}
                  onChange={e => setEditingIncident({ ...editingIncident, _newStatus: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="Hijau">Hijau - Normal</option>
                  <option value="Kuning">Kuning - Potensi Gangguan</option>
                  <option value="Oranye">Oranye - Mobilitas Terganggu</option>
                  <option value="Merah">Merah - Hindari (Bahaya)</option>
                  <option value="Hitam">Hitam - Ditutup</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Siklus Kejadian</label>
                <select
                  value={editingIncident._newLifecycle}
                  onChange={e => setEditingIncident({ ...editingIncident, _newLifecycle: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="AKTIF">AKTIF - Sedang Berlangsung</option>
                  <option value="TERKENDALI">TERKENDALI - Masih Dipantau</option>
                  <option value="SELESAI">SELESAI - Kejadian Selesai</option>
                  <option value="DIARSIPKAN">DIARSIPKAN</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Rute Alternatif (opsional)</label>
              <input
                type="text"
                value={editingIncident._newAlternativeRoute}
                onChange={e => setEditingIncident({ ...editingIncident, _newAlternativeRoute: e.target.value })}
                placeholder="Contoh: Gunakan Jl. Sudirman via Bundaran HI"
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Catatan Perubahan (opsional, masuk riwayat)</label>
              <textarea
                rows="2"
                value={editingIncident._notes}
                onChange={e => setEditingIncident({ ...editingIncident, _notes: e.target.value })}
                placeholder="Contoh: Massa mulai bubar pukul 21.00"
                className="w-full p-2 border rounded"
              ></textarea>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingIncident(null)} className="px-4 py-2 rounded text-slate-600 hover:bg-slate-100 font-medium">
                Batal
              </button>
              <button type="submit" className="bg-primary text-white font-medium px-4 py-2 rounded shadow hover:bg-primary-dark transition">
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      <IncidentHistoryModal
        incident={historyIncident}
        onClose={() => setHistoryIncident(null)}
        isAdmin={true}
      />
    </div>
  );
}

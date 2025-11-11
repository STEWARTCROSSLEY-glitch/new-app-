import { useState } from 'react';
import { Shield, Clock, MapPin, Trash2, Download } from 'lucide-react';
import { getHistory, deleteHistoryEvent } from '../utils/alertStorage';

export default function HistoryView() {
  const [history, setHistory] = useState(getHistory());

  const handleDelete = (eventId: string) => {
    if (confirm('Are you sure you want to delete this emergency record?')) {
      deleteHistoryEvent(eventId);
      setHistory(getHistory());
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return minutes > 0 ? `${minutes}m ${secs}s` : `${secs}s`;
  };

  const exportReport = (event: any) => {
    const dataStr = JSON.stringify(event, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `emergency-report-${event.id}.json`;
    link.click();
  };

  if (history.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="mb-6 flex justify-center">
            <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center">
              <Shield size={48} className="text-slate-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">No Emergency History</h2>
          <p className="text-slate-400">
            When emergencies occur and are resolved, they'll appear here for your records.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Emergency History</h1>
          <p className="text-slate-400">{history.length} past {history.length === 1 ? 'event' : 'events'}</p>
        </div>

        <div className="space-y-4">
          {history.map((event) => (
            <div key={event.id} className="bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-700">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-grow">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-lg">
                      {event.childName.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-white">{event.childName}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        event.status === 'resolved'
                          ? 'bg-green-900/30 text-green-400'
                          : 'bg-yellow-900/30 text-yellow-400'
                      }`}>
                        {event.status === 'resolved' ? 'Resolved' : 'Acknowledged'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {new Date(event.startTime).toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {event.startLocation.address}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-slate-900/50 rounded-lg p-2">
                        <p className="text-xs text-slate-500">Duration</p>
                        <p className="text-sm font-semibold text-white">{formatDuration(event.duration)}</p>
                      </div>
                      <div className="bg-slate-900/50 rounded-lg p-2">
                        <p className="text-xs text-slate-500">Response Time</p>
                        <p className="text-sm font-semibold text-white">{formatDuration(event.responseTime)}</p>
                      </div>
                      <div className="bg-slate-900/50 rounded-lg p-2">
                        <p className="text-xs text-slate-500">Updates</p>
                        <p className="text-sm font-semibold text-white">{event.locationUpdates}</p>
                      </div>
                      <div className="bg-slate-900/50 rounded-lg p-2">
                        <p className="text-xs text-slate-500">Distance</p>
                        <p className="text-sm font-semibold text-white">{event.distanceTraveled}m</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-400 mt-3">
                      Responded by: <span className="text-white font-semibold">{event.respondedBy}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-700">
                <button
                  onClick={() => exportReport(event)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Download size={16} />
                  Export Report
                </button>
                <button
                  onClick={() => handleDelete(event.id)}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center gap-2"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { User, Trash2, UserPlus, X, Shield, FileText, Lock, Copy, Check } from 'lucide-react';
import { getGuardians, addGuardian, removeGuardian } from '../utils/guardianStorage';
import { Guardian } from '../types';
import PrivacyPolicyPage from './PrivacyPolicyPage';
import TermsOfServicePage from './TermsOfServicePage';
import DataRightsCenter from './DataRightsCenter';
import { supabase } from '../utils/supabaseClient';

export default function SettingsView() {
  const [guardians, setGuardians] = useState(getGuardians());
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeView, setActiveView] = useState<'main' | 'privacy' | 'terms' | 'data-rights'>('main');
  const [linkingCode, setLinkingCode] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [newGuardian, setNewGuardian] = useState({
    name: '',
    relationship: 'Mom' as Guardian['relationship'],
    phone: '',
    email: ''
  });

  useEffect(() => {
    loadLinkingCode();
  }, []);

  const loadLinkingCode = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('linking_code')
        .eq('id', user.id)
        .maybeSingle();

      if (profile?.linking_code) {
        setLinkingCode(profile.linking_code);
      }
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(linkingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (activeView === 'privacy') {
    return (
      <div>
        <button
          onClick={() => setActiveView('main')}
          className="mb-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg"
        >
          ← Back to Settings
        </button>
        <PrivacyPolicyPage />
      </div>
    );
  }

  if (activeView === 'terms') {
    return (
      <div>
        <button
          onClick={() => setActiveView('main')}
          className="mb-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg"
        >
          ← Back to Settings
        </button>
        <TermsOfServicePage />
      </div>
    );
  }

  if (activeView === 'data-rights') {
    return (
      <div>
        <button
          onClick={() => setActiveView('main')}
          className="mb-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg"
        >
          ← Back to Settings
        </button>
        <DataRightsCenter />
      </div>
    );
  }

  const handleAddGuardian = () => {
    if (!newGuardian.name || !newGuardian.phone) {
      alert('Please fill in name and phone number');
      return;
    }

    addGuardian({
      ...newGuardian,
      status: 'active',
      responseStatus: 'notified'
    });

    setGuardians(getGuardians());
    setShowAddModal(false);
    setNewGuardian({
      name: '',
      relationship: 'Mom',
      phone: '',
      email: ''
    });
  };

  const handleRemoveGuardian = (guardianId: string) => {
    if (guardians.length === 1) {
      alert('Cannot remove the last guardian. At least one guardian must be linked.');
      return;
    }

    if (confirm('Are you sure you want to remove this guardian?')) {
      removeGuardian(guardianId);
      setGuardians(getGuardians());
    }
  };

  const relationshipColors: Record<Guardian['relationship'], string> = {
    'Mom': 'from-pink-500 to-rose-500',
    'Dad': 'from-blue-500 to-cyan-500',
    'Grandparent': 'from-purple-500 to-indigo-500',
    'Aunt': 'from-orange-500 to-amber-500',
    'Uncle': 'from-green-500 to-emerald-500',
    'Other': 'from-slate-500 to-gray-500'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
            <p className="text-slate-400">Manage linked guardians</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl flex items-center gap-2"
          >
            <UserPlus size={20} />
            Add Guardian
          </button>
        </div>

        {linkingCode && (
          <div className="bg-gradient-to-br from-blue-900 to-purple-900 rounded-2xl shadow-xl p-6 border-2 border-blue-500/50 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield size={32} className="text-blue-300" />
              <div>
                <h2 className="text-xl font-bold text-white">Your Linking Code</h2>
                <p className="text-blue-200 text-sm">Share this code with your child to link accounts</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <div className="text-center">
                <div className="text-6xl font-black text-white tracking-widest mb-4 font-mono">
                  {linkingCode}
                </div>
                <button
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-blue-900 font-semibold px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  {copied ? (
                    <>
                      <Check size={20} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={20} />
                      Copy Code
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-4 bg-blue-800/30 rounded-lg p-4">
              <p className="text-sm text-blue-100">
                <strong>How to use:</strong> Have your child download the SafeGuard Child app and enter this code during setup to link their account to yours.
              </p>
            </div>
          </div>
        )}

        <div className="bg-slate-800 rounded-2xl shadow-xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-4">Linked Guardians</h2>

          <div className="space-y-4">
            {guardians.map((guardian) => (
              <div
                key={guardian.id}
                className="bg-slate-900/50 rounded-xl p-4 flex items-center gap-4 hover:bg-slate-900/70 transition-all duration-200"
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${relationshipColors[guardian.relationship]} rounded-full flex items-center justify-center flex-shrink-0`}>
                  <User size={28} className="text-white" />
                </div>

                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-white">{guardian.name}</h3>
                    <span className="px-2 py-0.5 bg-slate-700 text-slate-300 rounded text-xs font-medium">
                      {guardian.relationship}
                    </span>
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${
                        guardian.status === 'active' ? 'bg-green-400' : 'bg-gray-400'
                      }`}></div>
                      <span className="text-xs text-slate-400">
                        {guardian.status === 'active' ? 'Active' : 'Offline'}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 mb-1">{guardian.phone}</p>
                  <p className="text-xs text-slate-500">{guardian.email}</p>
                </div>

                <button
                  onClick={() => handleRemoveGuardian(guardian.id)}
                  className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-lg transition-all duration-200 flex-shrink-0"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-900/20 border border-blue-800/30 rounded-lg">
            <p className="text-sm text-blue-300">
              <strong>Note:</strong> All linked guardians will be notified simultaneously when an emergency is triggered. They can see the child's location and respond accordingly.
            </p>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Add Guardian</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Name *</label>
                <input
                  type="text"
                  value={newGuardian.name}
                  onChange={(e) => setNewGuardian({ ...newGuardian, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter guardian name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Relationship *</label>
                <select
                  value={newGuardian.relationship}
                  onChange={(e) => setNewGuardian({ ...newGuardian, relationship: e.target.value as Guardian['relationship'] })}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Mom">Mom</option>
                  <option value="Dad">Dad</option>
                  <option value="Grandparent">Grandparent</option>
                  <option value="Aunt">Aunt</option>
                  <option value="Uncle">Uncle</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Phone Number *</label>
                <input
                  type="tel"
                  value={newGuardian.phone}
                  onChange={(e) => setNewGuardian({ ...newGuardian, phone: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <input
                  type="email"
                  value={newGuardian.email}
                  onChange={(e) => setNewGuardian({ ...newGuardian, email: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="guardian@example.com"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleAddGuardian}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
              >
                Add Guardian
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 bg-slate-800 rounded-2xl shadow-xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4">Legal & Privacy</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setActiveView('privacy')}
            className="p-4 bg-slate-700 hover:bg-slate-600 rounded-xl text-left transition-colors"
          >
            <Shield className="w-6 h-6 text-blue-400 mb-2" />
            <h3 className="text-white font-semibold mb-1">Privacy Policy</h3>
            <p className="text-sm text-gray-400">How we protect your data</p>
          </button>

          <button
            onClick={() => setActiveView('terms')}
            className="p-4 bg-slate-700 hover:bg-slate-600 rounded-xl text-left transition-colors"
          >
            <FileText className="w-6 h-6 text-green-400 mb-2" />
            <h3 className="text-white font-semibold mb-1">Terms of Service</h3>
            <p className="text-sm text-gray-400">Our terms and conditions</p>
          </button>

          <button
            onClick={() => setActiveView('data-rights')}
            className="p-4 bg-slate-700 hover:bg-slate-600 rounded-xl text-left transition-colors"
          >
            <Lock className="w-6 h-6 text-purple-400 mb-2" />
            <h3 className="text-white font-semibold mb-1">Your Data Rights</h3>
            <p className="text-sm text-gray-400">GDPR & CCPA compliance</p>
          </button>
        </div>
      </div>
    </div>
  );
}

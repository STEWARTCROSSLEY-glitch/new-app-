import { useState } from 'react';
import { Shield, Download, Trash2, Edit, Lock, CheckCircle, AlertTriangle, FileText } from 'lucide-react';

export default function DataRightsCenter() {
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [requestSent, setRequestSent] = useState<string | null>(null);

  function handleDataRequest(type: string) {
    setRequestSent(type);
    setTimeout(() => setRequestSent(null), 5000);
  }

  function handleDeleteAccount() {
    if (deleteConfirmation.toUpperCase() === 'DELETE') {
      alert('Account deletion request submitted. You will receive a confirmation email.');
      setShowDeleteWarning(false);
      setDeleteConfirmation('');
    } else {
      alert('Please type DELETE to confirm account deletion.');
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-600 rounded-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Your Data Rights</h1>
            <p className="text-gray-400">Manage and control your personal information</p>
          </div>
        </div>

        {requestSent && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <p className="text-green-400">
              {requestSent} request submitted successfully. You'll receive an email within 30 days.
            </p>
          </div>
        )}

        <div className="space-y-6">
          <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Download className="w-6 h-6 text-blue-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white mb-2">Download Your Data</h2>
                <p className="text-gray-400 mb-4">Get a copy of all data we have about you</p>

                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-white mb-2">Available Formats:</h3>
                  <div className="grid grid-cols-3 gap-2">
                    <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm transition-colors">
                      JSON
                    </button>
                    <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm transition-colors">
                      CSV
                    </button>
                    <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm transition-colors">
                      PDF
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg mb-4">
                  <h3 className="text-sm font-semibold text-white mb-2">What's Included:</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Account information
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Child profiles
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Location history
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      App usage logs
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Alerts and incidents
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Payment history
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDataRequest('Data Download')}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Request Data Download
                </button>
                <p className="text-xs text-gray-400 mt-2">Processing time: Up to 30 days • Delivery: Secure download link via email</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-500/20 rounded-lg">
                <Edit className="w-6 h-6 text-green-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white mb-2">Correct Your Data</h2>
                <p className="text-gray-400 mb-4">Fix inaccurate information</p>
                <p className="text-sm text-gray-300 mb-4">
                  You can edit most information directly in Settings, or contact us for assistance.
                </p>
                <button
                  onClick={() => handleDataRequest('Data Correction')}
                  className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Request Correction
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg">
                <Lock className="w-6 h-6 text-yellow-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white mb-2">Restrict Processing</h2>
                <p className="text-gray-400 mb-4">Limit how we use your data</p>

                <div className="space-y-3 mb-4">
                  <label className="flex items-center justify-between p-3 bg-slate-700 rounded-lg cursor-pointer">
                    <div>
                      <p className="text-white font-medium">Marketing Emails</p>
                      <p className="text-sm text-gray-400">Stop sending promotional emails</p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-blue-600" />
                  </label>

                  <label className="flex items-center justify-between p-3 bg-slate-700 rounded-lg cursor-pointer">
                    <div>
                      <p className="text-white font-medium">Analytics Cookies</p>
                      <p className="text-sm text-gray-400">Disable analytics tracking</p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-blue-600" />
                  </label>

                  <label className="flex items-center justify-between p-3 bg-slate-700 rounded-lg cursor-pointer">
                    <div>
                      <p className="text-white font-medium">Product Research</p>
                      <p className="text-sm text-gray-400">Opt out of research participation</p>
                    </div>
                    <input type="checkbox" className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-blue-600" />
                  </label>
                </div>

                <button className="w-full py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-lg transition-colors">
                  Save Preferences
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <FileText className="w-6 h-6 text-purple-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white mb-2">Data Portability</h2>
                <p className="text-gray-400 mb-4">Move your data to another service</p>
                <p className="text-sm text-gray-300 mb-4">
                  Download your data in a portable format compatible with other parental control apps.
                </p>
                <button
                  onClick={() => handleDataRequest('Data Export')}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Export for Transfer
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-800 rounded-xl border border-red-500">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-500/20 rounded-lg">
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white mb-2">Delete Your Data</h2>
                <p className="text-gray-400 mb-4">Permanently delete all your data</p>

                {!showDeleteWarning ? (
                  <>
                    <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg mb-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-red-400 font-semibold mb-2">WARNING: This action cannot be undone!</p>
                          <ul className="text-sm text-gray-300 space-y-1">
                            <li>• Your account will be deleted</li>
                            <li>• All child profiles will be removed</li>
                            <li>• Location and activity history will be erased</li>
                            <li>• You'll have a 30-day grace period to cancel</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowDeleteWarning(true)}
                      className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                    >
                      Request Account Deletion
                    </button>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                      <p className="text-red-400 font-semibold mb-2">Confirm Account Deletion</p>
                      <p className="text-sm text-gray-300 mb-4">
                        Type <span className="font-mono font-bold">DELETE</span> to confirm:
                      </p>
                      <input
                        type="text"
                        value={deleteConfirmation}
                        onChange={(e) => setDeleteConfirmation(e.target.value)}
                        placeholder="Type DELETE here"
                        className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setShowDeleteWarning(false);
                          setDeleteConfirmation('');
                        }}
                        className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleDeleteAccount}
                        className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                      >
                        Confirm Deletion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                🇪🇺 GDPR Rights (EU/UK)
              </h3>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Access
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Rectification
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Erasure
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Data Portability
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Object
                </li>
              </ul>
              <p className="text-xs text-gray-400 mt-4">
                Data Protection Officer: dpo@safeguard.app
              </p>
            </div>

            <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                🌴 CCPA Rights (California)
              </h3>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Know
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Delete
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Opt-Out (N/A - We don't sell)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Right to Non-Discrimination
                </li>
              </ul>
              <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                <p className="text-xs text-green-400 font-semibold">
                  ✓ We DO NOT sell your information
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-blue-600 rounded-xl text-center">
            <p className="text-white mb-2 font-semibold">Need Help with Your Data Rights?</p>
            <p className="text-blue-100 text-sm mb-4">
              Our privacy team is here to assist you with any questions or requests.
            </p>
            <div className="flex items-center justify-center gap-4 text-sm text-white">
              <span>📧 privacy@safeguard.app</span>
              <span>•</span>
              <span>📞 1-800-SAFEGUARD</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

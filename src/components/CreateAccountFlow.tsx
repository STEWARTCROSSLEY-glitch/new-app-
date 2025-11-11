import { useState } from 'react';
import { Shield, Check, X, UserCheck, Baby } from 'lucide-react';
import { createAccount, addDevice, setCurrentDevice, saveAccount, validatePassword, generatePairingCode } from '../utils/accountStorage';

interface CreateAccountFlowProps {
  onComplete: () => void;
  onBack: () => void;
}

export default function CreateAccountFlow({ onComplete, onBack }: CreateAccountFlowProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    agreeTerms: false,
    agreeAge: false
  });
  const [selectedRole, setSelectedRole] = useState<'parent' | 'child' | null>(null);
  const [pairingCode] = useState(generatePairingCode());

  const passwordValidation = validatePassword(formData.password);
  const canProceedStep1 =
    formData.email &&
    formData.password &&
    formData.confirmPassword &&
    formData.password === formData.confirmPassword &&
    passwordValidation.valid &&
    formData.fullName &&
    formData.phone &&
    formData.agreeTerms &&
    formData.agreeAge;

  const handleCreateAccount = () => {
    const accountData = createAccount(
      formData.email,
      formData.password,
      formData.fullName,
      formData.phone
    );

    const deviceName = selectedRole === 'parent'
      ? `${formData.fullName.split(' ')[0]}'s Device`
      : 'Child Device';

    const device = addDevice(deviceName, selectedRole!, undefined);

    if (device) {
      setCurrentDevice(device.deviceId, selectedRole!);
      saveAccount(accountData);
    }

    setStep(4);
  };

  const getPasswordStrengthColor = () => {
    if (!formData.password) return 'bg-gray-300';
    switch (passwordValidation.strength) {
      case 'weak': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'strong': return 'bg-green-500';
    }
  };

  const getPasswordStrengthWidth = () => {
    if (!formData.password) return '0%';
    switch (passwordValidation.strength) {
      case 'weak': return '33%';
      case 'medium': return '66%';
      case 'strong': return '100%';
    }
  };

  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="text-blue-600" size={32} />
            <h2 className="text-2xl font-bold text-gray-800">Create Your Family Account</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="parent@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter password"
              />
              {formData.password && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                        style={{ width: getPasswordStrengthWidth() }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-600 capitalize">
                      {passwordValidation.strength}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {['At least 8 characters', 'One uppercase letter', 'One number', 'One special character'].map((req) => {
                      const met = !passwordValidation.errors.includes(req);
                      return (
                        <div key={req} className="flex items-center gap-2 text-sm">
                          {met ? (
                            <Check size={16} className="text-green-600" />
                          ) : (
                            <X size={16} className="text-gray-400" />
                          )}
                          <span className={met ? 'text-green-600' : 'text-gray-500'}>{req}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Confirm password"
              />
              {formData.confirmPassword && (
                <div className="mt-2">
                  {formData.password === formData.confirmPassword ? (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <Check size={16} />
                      <span>Passwords match</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <X size={16} />
                      <span>Passwords do not match</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                  className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  I agree to Terms of Service and Privacy Policy
                </span>
              </label>

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={formData.agreeAge}
                  onChange={(e) => setFormData({ ...formData, agreeAge: e.target.checked })}
                  className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  I am 18+ years old and have authority to monitor connected children
                </span>
              </label>
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button
              onClick={onBack}
              className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Choose Your Role on This Device</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <button
              onClick={() => setSelectedRole('parent')}
              className={`p-6 border-2 rounded-xl transition-all ${
                selectedRole === 'parent'
                  ? 'border-blue-600 bg-blue-50 shadow-lg'
                  : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50'
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <UserCheck size={64} className={selectedRole === 'parent' ? 'text-blue-600' : 'text-gray-600'} />
                <h3 className="text-xl font-bold text-gray-800 mt-4 mb-2">PARENT DEVICE</h3>
                <p className="text-gray-600 mb-4">I'm a parent or guardian</p>
                <div className="space-y-2 text-sm text-left w-full">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check size={16} className="text-green-600" />
                    <span>Full access to all features</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check size={16} className="text-green-600" />
                    <span>I want to monitor my family</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check size={16} className="text-green-600" />
                    <span>Control Center</span>
                  </div>
                </div>
                <div className="mt-4 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                  Full Control
                </div>
              </div>
            </button>

            <button
              onClick={() => setSelectedRole('child')}
              className={`p-6 border-2 rounded-xl transition-all ${
                selectedRole === 'child'
                  ? 'border-blue-600 bg-blue-50 shadow-lg'
                  : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50'
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <Baby size={64} className={selectedRole === 'child' ? 'text-blue-600' : 'text-gray-600'} />
                <h3 className="text-xl font-bold text-gray-800 mt-4 mb-2">CHILD DEVICE</h3>
                <p className="text-gray-600 mb-4">This device belongs to my child</p>
                <div className="space-y-2 text-sm text-left w-full">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check size={16} className="text-green-600" />
                    <span>This device will be monitored</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check size={16} className="text-green-600" />
                    <span>Protected for safety</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check size={16} className="text-green-600" />
                    <span>Limited settings access</span>
                  </div>
                </div>
                <div className="mt-4 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                  Protected
                </div>
              </div>
            </button>
          </div>

          {selectedRole && (
            <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
              <p className="text-gray-700 font-medium">
                You selected: <span className="text-blue-600 font-bold">{selectedRole === 'parent' ? 'PARENT DEVICE' : 'CHILD DEVICE'}</span>
              </p>
              <p className="text-gray-600 text-sm mt-1">
                {selectedRole === 'parent'
                  ? 'This device will have full control of your family account'
                  : 'This device will be monitored for safety and protection'}
              </p>
            </div>
          )}

          <div className="flex gap-3 mt-8">
            <button
              onClick={() => setStep(1)}
              className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!selectedRole}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                <Check size={48} className="text-blue-600" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-6">Confirm Setup</h2>

            <div className="space-y-4 text-left bg-gray-50 rounded-lg p-6 mb-6">
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold text-gray-800">{formData.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-semibold text-gray-800">{formData.fullName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Device Role</p>
                <p className="font-semibold text-gray-800">
                  {selectedRole === 'parent' ? 'Parent Device' : 'Child Device'}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleCreateAccount}
                className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
              <Check size={56} className="text-green-600" />
            </div>
          </div>

          <h2 className="text-3xl font-bold text-gray-800 mb-2">Your Account is Ready!</h2>
          <p className="text-gray-600 mb-8">Everything is set up and secure</p>

          <div className="space-y-3 mb-8">
            <div className="flex items-center gap-3 text-left">
              <Check size={20} className="text-green-600 flex-shrink-0" />
              <span className="text-gray-700">Account created</span>
            </div>
            <div className="flex items-center gap-3 text-left">
              <Check size={20} className="text-green-600 flex-shrink-0" />
              <span className="text-gray-700">
                This device registered as: {selectedRole === 'parent' ? 'Parent Device' : 'Child Device'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-left">
              <Check size={20} className="text-green-600 flex-shrink-0" />
              <span className="text-gray-700">You can now add up to 4 more devices</span>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <p className="text-sm font-semibold text-gray-700 mb-2">Pairing Code for Additional Devices:</p>
            <div className="text-4xl font-bold text-blue-600 tracking-wider">{pairingCode}</div>
            <p className="text-xs text-gray-600 mt-2">Use this code to add more devices</p>
          </div>

          <button
            onClick={onComplete}
            className="w-full py-4 bg-blue-600 text-white rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors shadow-lg"
          >
            Go to App
          </button>
        </div>
      </div>
    </div>
  );
}

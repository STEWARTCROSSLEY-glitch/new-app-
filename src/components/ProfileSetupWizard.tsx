import { useState } from 'react';
import { User, Shield, Smartphone, CheckCircle, ChevronLeft, ChevronRight, Upload, Calendar } from 'lucide-react';
import { getCurrentUser, updateAuthSession, addChild, Child } from '../utils/authStorage';

interface ProfileSetupWizardProps {
  onComplete: () => void;
}

type RelationshipType = 'Mother' | 'Father' | 'Guardian' | 'Grandparent' | 'Other';
type ProtectionLevel = 'low' | 'medium' | 'high';

export default function ProfileSetupWizard({ onComplete }: ProfileSetupWizardProps) {
  const [step, setStep] = useState(1);
  const currentUser = getCurrentUser();

  const [displayName, setDisplayName] = useState(currentUser?.name || '');
  const [relationship, setRelationship] = useState<RelationshipType>('Mother');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [timezone, setTimezone] = useState('America/New_York');

  const [children, setChildren] = useState<Partial<Child>[]>([]);
  const [currentChild, setCurrentChild] = useState({
    name: '',
    birthday: '',
    gender: '' as 'male' | 'female' | 'other' | 'prefer_not_to_say' | '',
  });

  const [pairingCode] = useState('SAFE-' + Math.random().toString(36).substr(2, 4).toUpperCase());
  const [deviceLinked, setDeviceLinked] = useState(false);

  const [selectedProtection, setSelectedProtection] = useState<ProtectionLevel>('medium');

  function calculateAge(birthday: string): number {
    const today = new Date();
    const birthDate = new Date(birthday);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  function getRecommendedProtection(age: number): ProtectionLevel {
    if (age <= 9) return 'high';
    if (age <= 13) return 'medium';
    return 'low';
  }

  function handleAddChild() {
    if (!currentChild.name || !currentChild.birthday) return;

    const age = calculateAge(currentChild.birthday);
    const newChild: Partial<Child> = {
      id: `child_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      parentId: currentUser?.id,
      name: currentChild.name,
      birthday: currentChild.birthday,
      age,
      gender: currentChild.gender || undefined,
      deviceLinked: false,
      protectionLevel: getRecommendedProtection(age),
    };

    setChildren([...children, newChild]);
    setCurrentChild({ name: '', birthday: '', gender: '' });
  }

  function handleComplete() {
    if (currentUser) {
      updateAuthSession({
        currentUser: {
          ...currentUser,
          name: displayName,
          phone: phone || undefined,
        },
      });
    }

    children.forEach((child) => {
      if (child.id && child.parentId && child.name && child.age !== undefined && child.birthday) {
        addChild({
          ...child,
          id: child.id,
          parentId: child.parentId,
          name: child.name,
          age: child.age,
          birthday: child.birthday,
          deviceLinked: deviceLinked,
          protectionLevel: child.protectionLevel || 'medium',
        } as Child);
      }
    });

    onComplete();
  }

  function renderStep() {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
                <User className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Set Up Your Profile</h2>
              <p className="text-gray-400">Tell us a bit about yourself</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="How should we call you?"
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Relationship</label>
              <div className="grid grid-cols-2 gap-3">
                {(['Mother', 'Father', 'Guardian', 'Grandparent', 'Other'] as RelationshipType[]).map((rel) => (
                  <button
                    key={rel}
                    onClick={() => setRelationship(rel)}
                    className={`px-4 py-3 rounded-lg border-2 transition-all ${
                      relationship === rel
                        ? 'border-blue-500 bg-blue-500/10 text-white'
                        : 'border-slate-600 bg-slate-700/50 text-gray-300 hover:border-slate-500'
                    }`}
                  >
                    {rel}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Phone Number <span className="text-gray-500">(for SMS alerts)</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="America/Chicago">Central Time (CT)</option>
                <option value="America/Denver">Mountain Time (MT)</option>
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="America/Anchorage">Alaska Time (AKT)</option>
                <option value="Pacific/Honolulu">Hawaii Time (HT)</option>
              </select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
                <User className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Add Your Children</h2>
              <p className="text-gray-400">Create profiles for the children you'll be monitoring</p>
            </div>

            {children.length > 0 && (
              <div className="space-y-3 mb-6">
                {children.map((child, index) => (
                  <div key={index} className="p-4 bg-slate-700 rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">{child.name}</p>
                      <p className="text-sm text-gray-400">
                        Age {child.age} • Born {new Date(child.birthday!).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => setChildren(children.filter((_, i) => i !== index))}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="p-6 bg-slate-700/50 rounded-lg space-y-4">
              <h3 className="text-lg font-semibold text-white">Add Child Profile</h3>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Child's Name</label>
                <input
                  type="text"
                  value={currentChild.name}
                  onChange={(e) => setCurrentChild({ ...currentChild, name: e.target.value })}
                  placeholder="Emma"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Birthday</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={currentChild.birthday}
                    onChange={(e) => setCurrentChild({ ...currentChild, birthday: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {currentChild.birthday && (
                  <p className="text-sm text-blue-400 mt-1">Age: {calculateAge(currentChild.birthday)}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Gender <span className="text-gray-500">(optional)</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' },
                    { value: 'prefer_not_to_say', label: 'Prefer not to say' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() =>
                        setCurrentChild({
                          ...currentChild,
                          gender: option.value as typeof currentChild.gender,
                        })
                      }
                      className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                        currentChild.gender === option.value
                          ? 'border-blue-500 bg-blue-500/10 text-white'
                          : 'border-slate-600 bg-slate-700/50 text-gray-300 hover:border-slate-500'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleAddChild}
                disabled={!currentChild.name || !currentChild.birthday}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-gray-500 text-white font-semibold rounded-lg transition-colors"
              >
                Add Child
              </button>
            </div>

            {children.length < 5 && children.length > 0 && (
              <p className="text-center text-gray-400 text-sm">
                You can add up to {5 - children.length} more {children.length === 4 ? 'child' : 'children'}
              </p>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
                <Smartphone className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Link Child's Device</h2>
              <p className="text-gray-400">Install SafeGuard on your child's device</p>
            </div>

            <div className="p-6 bg-slate-700/50 rounded-lg space-y-4">
              <div className="text-center">
                <div className="inline-block p-4 bg-white rounded-lg mb-4">
                  <div className="w-32 h-32 bg-gray-200 flex items-center justify-center">
                    <p className="text-xs text-gray-600">QR Code</p>
                  </div>
                </div>
                <p className="text-sm text-gray-400">Scan this QR code with your child's device</p>
              </div>

              <div className="text-center">
                <p className="text-gray-400 mb-2">Or enter this pairing code:</p>
                <div className="inline-block px-6 py-3 bg-slate-800 rounded-lg">
                  <p className="text-2xl font-mono font-bold text-blue-400 tracking-wider">{pairingCode}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-600">
                <h3 className="font-semibold text-white mb-3">Setup Instructions:</h3>
                <ol className="space-y-2 text-sm text-gray-300">
                  <li>1. Install SafeGuard Child App on your child's device</li>
                  <li>2. Open the app and tap "Connect to Parent"</li>
                  <li>3. Enter the pairing code shown above</li>
                  <li>4. Grant required permissions when prompted</li>
                  <li>5. Confirm connection on this device</li>
                </ol>
              </div>

              <label className="flex items-center p-4 bg-slate-700 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={deviceLinked}
                  onChange={(e) => setDeviceLinked(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="ml-3 text-white">I've successfully linked the device</span>
              </label>
            </div>

            <button
              onClick={() => setStep(4)}
              className="w-full py-3 bg-slate-600 hover:bg-slate-500 text-white font-semibold rounded-lg transition-colors"
            >
              Skip for Now
            </button>
          </div>
        );

      case 4:
        const firstChild = children[0];
        const recommendedLevel = firstChild?.age ? getRecommendedProtection(firstChild.age) : 'medium';

        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Set Protection Level</h2>
              {firstChild && <p className="text-gray-400">Choose protection level for {firstChild.name}</p>}
            </div>

            <div className="space-y-4">
              {[
                {
                  level: 'high' as ProtectionLevel,
                  title: 'High Protection',
                  subtitle: 'Ages 6-9 (Recommended)',
                  features: [
                    'Maximum content filtering',
                    'Strict screen time limits',
                    'Full activity monitoring',
                    'Location tracking always on',
                  ],
                },
                {
                  level: 'medium' as ProtectionLevel,
                  title: 'Medium Protection',
                  subtitle: 'Ages 10-13 (Recommended)',
                  features: [
                    'Balanced content filtering',
                    'Flexible screen time limits',
                    'Regular activity monitoring',
                    'Location tracking enabled',
                  ],
                },
                {
                  level: 'low' as ProtectionLevel,
                  title: 'Light Monitoring',
                  subtitle: 'Ages 14-17 (Recommended)',
                  features: [
                    'Basic content filtering',
                    'Self-managed screen time',
                    'Minimal activity monitoring',
                    'Location tracking on demand',
                  ],
                },
              ].map((option) => (
                <button
                  key={option.level}
                  onClick={() => setSelectedProtection(option.level)}
                  className={`w-full p-6 rounded-xl border-2 text-left transition-all ${
                    selectedProtection === option.level
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-slate-600 bg-slate-700/50 hover:border-slate-500'
                  } ${option.level === recommendedLevel ? 'ring-2 ring-green-500/50' : ''}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{option.title}</h3>
                      <p className="text-sm text-gray-400">{option.subtitle}</p>
                    </div>
                    {option.level === recommendedLevel && (
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-medium rounded-full">
                        Recommended
                      </span>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {option.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-300">
                        <CheckCircle className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </button>
              ))}
            </div>

            <p className="text-center text-sm text-gray-400">
              You can customize these settings anytime in Settings
            </p>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-700">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map((s) => (
                  <div
                    key={s}
                    className={`h-2 w-16 rounded-full transition-all ${
                      s === step ? 'bg-blue-600' : s < step ? 'bg-blue-600/50' : 'bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-400">Step {step} of 4</span>
            </div>
          </div>

          {renderStep()}

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-700">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              Back
            </button>

            {step < 4 ? (
              <button
                onClick={() => {
                  if (step === 2 && children.length === 0) {
                    alert('Please add at least one child');
                    return;
                  }
                  setStep(step + 1);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
              >
                Next
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
              >
                <CheckCircle className="w-5 h-5" />
                Finish Setup
              </button>
            )}
          </div>

          <button
            onClick={handleComplete}
            className="w-full mt-4 py-2 text-gray-400 hover:text-white text-sm transition-colors"
          >
            Skip Setup (Complete Later)
          </button>
        </div>
      </div>
    </div>
  );
}

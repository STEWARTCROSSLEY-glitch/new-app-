import { Shield } from 'lucide-react';

interface WelcomeScreenProps {
  onCreateAccount: () => void;
  onLogin: () => void;
}

export default function WelcomeScreen({ onCreateAccount, onLogin }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl animate-pulse">
              <Shield size={48} className="text-blue-600" />
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-4">SafeGuard</h1>
          <p className="text-xl text-blue-100 mb-2">Family Safety & Protection</p>
          <p className="text-lg text-blue-200 font-medium">
            6-Tap Emergency SOS - Our Unique Feature
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={onCreateAccount}
            className="w-full py-4 bg-white text-blue-600 rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl hover:bg-blue-50 transition-all duration-300 transform hover:scale-105"
          >
            Create New Account
          </button>

          <button
            onClick={onLogin}
            className="w-full py-4 bg-transparent text-white border-2 border-white rounded-xl font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all duration-300"
          >
            I Have An Account
          </button>
        </div>

        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 text-blue-100 text-sm">
            <Shield size={16} />
            <span>Trusted by 100,000+ families</span>
          </div>
        </div>
      </div>
    </div>
  );
}

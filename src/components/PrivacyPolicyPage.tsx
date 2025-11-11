import { useState } from 'react';
import { Shield, Download, ChevronRight, CheckCircle } from 'lucide-react';

export default function PrivacyPolicyPage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const sections = [
    { id: 'intro', title: 'Introduction' },
    { id: 'collect', title: 'Information We Collect' },
    { id: 'use', title: 'How We Use Your Information' },
    { id: 'sharing', title: 'Data Sharing and Disclosure' },
    { id: 'coppa', title: "Children's Privacy (COPPA)" },
    { id: 'rights', title: 'Your Privacy Rights' },
    { id: 'security', title: 'Data Security' },
    { id: 'transfers', title: 'International Data Transfers' },
    { id: 'retention', title: 'Data Retention' },
    { id: 'cookies', title: 'Cookies and Tracking' },
    { id: 'changes', title: 'Changes to This Policy' },
    { id: 'contact', title: 'Contact Us' },
  ];

  function scrollToSection(id: string) {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-600 rounded-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
            <p className="text-gray-400">Last Updated: October 31, 2025</p>
          </div>
          <button className="ml-auto flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-white transition-colors">
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="sticky top-6 p-4 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-lg font-semibold text-white mb-4">Table of Contents</h2>
              <nav className="space-y-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeSection === section.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {section.title}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {[
                "We never sell your child's data",
                'We use encryption to protect information',
                'You can delete your data at any time',
                'We comply with COPPA, GDPR, and CCPA',
                'We only collect data necessary for safety',
              ].map((principle, index) => (
                <div key={index} className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-green-400 font-medium">{principle}</span>
                </div>
              ))}
            </div>

            <section id="intro" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
              <div className="space-y-4 text-gray-300">
                <p>
                  SafeGuard ("we," "our," or "us") is committed to protecting your privacy and the privacy of your
                  children. This Privacy Policy explains how we collect, use, disclose, and safeguard your information
                  when you use our child safety application and services.
                </p>
                <p>
                  By using SafeGuard, you agree to the collection and use of information in accordance with this policy.
                  If you do not agree with our policies and practices, please do not use our services.
                </p>
              </div>
            </section>

            <section id="collect" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">2. Information We Collect</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-white mb-3">A. Information You Provide</h3>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Account Information:</strong> Parent email, password, name, phone number, child's name,
                        age, birthday, profile photos (optional)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Device Information:</strong> Device identifiers, operating system, app version, device
                        model
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Payment Information:</strong> Credit card details (securely processed by Stripe), billing
                        address, payment history
                      </span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-white mb-3">B. Information We Collect Automatically</h3>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Location Data:</strong> Real-time GPS coordinates, location history for geofencing, WiFi
                        and cell tower data. Note: Can be disabled, but some features won't work.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Usage Data:</strong> Apps used, websites visited, screen time duration, search queries,
                        messages (when enabled)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Device Activity:</strong> Screenshots (when enabled), button presses (SOS detection),
                        battery level
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-sm text-blue-400">
                    <strong>Note:</strong> We do NOT purchase or receive data from data brokers.
                  </p>
                </div>
              </div>
            </section>

            <section id="use" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Your Information</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-green-400 mb-2">Safety & Protection:</h3>
                  <ul className="space-y-1 text-gray-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Blocking harmful content (websites, apps, images)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Detecting cyberbullying and predatory behavior
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Monitoring for self-harm or dangerous content
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Providing emergency SOS alerts
                    </li>
                  </ul>
                </div>

                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <h3 className="text-lg font-semibold text-red-400 mb-2">We DO NOT use your data for:</h3>
                  <ul className="space-y-1 text-gray-300 text-sm">
                    <li>✗ Targeted advertising</li>
                    <li>✗ Selling to third parties</li>
                    <li>✗ Unrelated marketing purposes</li>
                    <li>✗ Training AI for other companies</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="sharing" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">4. Data Sharing and Disclosure</h2>
              <div className="space-y-4 text-gray-300">
                <p>We share your information only in these limited circumstances:</p>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-700 rounded-lg">
                    <h3 className="text-lg font-semibold text-white mb-2">With Your Consent:</h3>
                    <p className="text-sm">Co-parents and guardians you explicitly add. No other sharing without permission.</p>
                  </div>

                  <div className="p-4 bg-slate-700 rounded-lg">
                    <h3 className="text-lg font-semibold text-white mb-2">Service Providers:</h3>
                    <p className="text-sm mb-2">We use trusted third-party services:</p>
                    <ul className="text-sm space-y-1">
                      <li>• Stripe (payment processing)</li>
                      <li>• AWS (cloud hosting)</li>
                      <li>• Firebase (notifications)</li>
                      <li>• Google Maps (location)</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <h3 className="text-lg font-semibold text-red-400 mb-2">We NEVER sell your data to:</h3>
                    <ul className="text-sm space-y-1">
                      <li>✗ Advertisers</li>
                      <li>✗ Data brokers</li>
                      <li>✗ Marketing companies</li>
                      <li>✗ Any third party for profit</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section id="coppa" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">5. Children's Privacy (COPPA Compliance)</h2>
              <div className="space-y-4 text-gray-300">
                <p className="font-semibold text-white">SafeGuard complies with the Children's Online Privacy Protection Act (COPPA).</p>

                <div className="space-y-3">
                  <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <h3 className="font-semibold text-blue-400 mb-2">Parental Consent Required:</h3>
                    <p className="text-sm">We require verifiable parental consent before collecting any information from children under 13. Parents must create accounts and set up monitoring.</p>
                  </div>

                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <h3 className="font-semibold text-green-400 mb-2">Children's Data Protection:</h3>
                    <ul className="text-sm space-y-1">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        Never used for advertising
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        Never sold or shared with third parties
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        Deleted when child turns 18 or account closes
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        Protected with enhanced security
                      </li>
                    </ul>
                  </div>

                  <div className="p-4 bg-slate-700 rounded-lg">
                    <h3 className="font-semibold text-white mb-2">Parental Rights:</h3>
                    <p className="text-sm mb-2">Parents can at any time:</p>
                    <ul className="text-sm space-y-1">
                      <li>• Review all data collected about their child</li>
                      <li>• Delete their child's data</li>
                      <li>• Refuse further collection</li>
                      <li>• Contact us: privacy@safeguard.app</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section id="rights" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">6. Your Privacy Rights</h2>
              <div className="space-y-4">
                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="text-lg font-semibold text-white mb-3">GDPR Rights (EU/UK):</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Access your data
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Rectify inaccurate data
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Erase your data
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Data portability
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Restrict processing
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Withdraw consent
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="text-lg font-semibold text-white mb-3">CCPA Rights (California):</h3>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Know what information we collect
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Know if we sell information (we don't)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Delete your information
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                      Non-discrimination for exercising rights
                    </li>
                  </ul>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">How to Exercise Your Rights:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• In-app: Settings → Privacy → Data Rights</li>
                    <li>• Email: privacy@safeguard.app</li>
                    <li>• Phone: 1-800-SAFEGUARD</li>
                    <li>• Response time: Within 30 days</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="security" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">7. Data Security</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">Technical Safeguards:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>✓ 256-bit AES encryption at rest</li>
                    <li>✓ TLS 1.3 encryption in transit</li>
                    <li>✓ Encrypted database backups</li>
                    <li>✓ Secure password hashing (bcrypt)</li>
                    <li>✓ Two-factor authentication</li>
                  </ul>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">Operational Security:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>✓ Regular security audits</li>
                    <li>✓ Annual penetration testing</li>
                    <li>✓ Continuous vulnerability scanning</li>
                    <li>✓ Incident response plan</li>
                    <li>✓ Employee security training</li>
                  </ul>
                </div>
              </div>

              <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <h3 className="font-semibold text-yellow-400 mb-2">Data Breach Notification:</h3>
                <p className="text-sm text-gray-300">
                  In the unlikely event of a breach, we will notify affected users within 72 hours and provide details about what data was affected and remediation steps.
                </p>
              </div>
            </section>

            <section id="retention" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">9. Data Retention</h2>
              <div className="space-y-3">
                <div className="p-3 bg-slate-700 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">Active accounts</span>
                    <span className="text-gray-400 text-sm">Retained while active</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-700 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">Canceled accounts</span>
                    <span className="text-gray-400 text-sm">30-day grace period</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-700 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">Location history</span>
                    <span className="text-gray-400 text-sm">90 days (configurable)</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-700 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">App usage logs</span>
                    <span className="text-gray-400 text-sm">30 days (configurable)</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-700 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">Transaction records</span>
                    <span className="text-gray-400 text-sm">7 years (legal requirement)</span>
                  </div>
                </div>
              </div>
            </section>

            <section id="contact" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">12. Contact Us</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">Privacy Questions:</h3>
                  <ul className="text-sm text-gray-300 space-y-2">
                    <li>📧 privacy@safeguard.app</li>
                    <li>📞 1-800-SAFE-GUARD</li>
                    <li>
                      📬 SafeGuard Inc.<br />
                      <span className="ml-4">Privacy Team</span><br />
                      <span className="ml-4">123 Safety Street</span><br />
                      <span className="ml-4">Protection City, CA 94000</span>
                    </li>
                  </ul>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">Data Protection Officer (EU/UK):</h3>
                  <p className="text-sm text-gray-300 mb-3">📧 dpo@safeguard.app</p>

                  <h3 className="font-semibold text-white mb-2 mt-4">Response Time:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• General inquiries: 48 hours</li>
                    <li>• Data requests: 30 days</li>
                    <li>• Urgent safety: 24 hours</li>
                  </ul>
                </div>
              </div>
            </section>

            <div className="p-6 bg-blue-600 rounded-xl text-center">
              <p className="text-white mb-4">
                Questions about our Privacy Policy? We're here to help.
              </p>
              <button className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors">
                Contact Privacy Team
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

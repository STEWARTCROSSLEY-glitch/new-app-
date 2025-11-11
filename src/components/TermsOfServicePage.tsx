import { useState } from 'react';
import { FileText, Download, AlertTriangle, CheckCircle } from 'lucide-react';

export default function TermsOfServicePage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const sections = [
    { id: 'acceptance', title: 'Acceptance of Terms' },
    { id: 'definitions', title: 'Definitions' },
    { id: 'account', title: 'Account Registration' },
    { id: 'subscription', title: 'Subscription and Payment' },
    { id: 'permitted', title: 'Permitted Use' },
    { id: 'responsibility', title: 'Parental Responsibility' },
    { id: 'limitations', title: 'Service Limitations' },
    { id: 'sos', title: 'Emergency SOS Feature' },
    { id: 'ip', title: 'Intellectual Property' },
    { id: 'disclaimer', title: 'Disclaimer of Warranties' },
    { id: 'liability', title: 'Limitation of Liability' },
    { id: 'disputes', title: 'Dispute Resolution' },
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
            <FileText className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Terms of Service</h1>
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
              <h2 className="text-lg font-semibold text-white mb-4">Sections</h2>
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
            <section id="acceptance" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Acceptance of Terms</h2>
              <div className="space-y-4 text-gray-300">
                <p>
                  By accessing or using SafeGuard ("Service"), you agree to be bound by these Terms of Service ("Terms").
                  If you disagree with any part of these terms, you may not use our Service.
                </p>
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-blue-400 font-semibold">
                    You must be at least 18 years old to use this Service. By using SafeGuard, you represent that you are 18 or older.
                  </p>
                </div>
              </div>
            </section>

            <section id="subscription" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Subscription and Payment</h2>
              <div className="space-y-4">
                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="text-lg font-semibold text-white mb-3">Subscription Plans:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3 bg-slate-800 rounded-lg border border-slate-600">
                      <div className="text-2xl font-bold text-white">$4.99</div>
                      <div className="text-sm text-gray-400">Basic / month</div>
                      <div className="text-xs text-gray-500">or $47.88/year</div>
                    </div>
                    <div className="p-3 bg-slate-800 rounded-lg border border-blue-500">
                      <div className="text-2xl font-bold text-white">$9.99</div>
                      <div className="text-sm text-gray-400">Premium / month</div>
                      <div className="text-xs text-gray-500">or $95.88/year</div>
                    </div>
                    <div className="p-3 bg-slate-800 rounded-lg border border-slate-600">
                      <div className="text-2xl font-bold text-white">$14.99</div>
                      <div className="text-sm text-gray-400">Family / month</div>
                      <div className="text-xs text-gray-500">or $143.88/year</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <h3 className="text-lg font-semibold text-green-400 mb-2">Free Trial:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• 14-day free trial for new users</li>
                    <li>• Credit card required</li>
                    <li>• Auto-renews unless canceled before trial ends</li>
                    <li>• One free trial per customer</li>
                  </ul>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="text-lg font-semibold text-white mb-2">Refunds:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      30-day money-back guarantee (first purchase only)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Refunds for technical issues (case-by-case)
                    </li>
                    <li>• No refunds for partial months</li>
                    <li>• Refunds processed within 7-10 business days</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="permitted" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Permitted Use</h2>
              <div className="space-y-4">
                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <h3 className="font-semibold text-green-400 mb-2">You MAY use SafeGuard to:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Monitor your own minor children (under 18)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Protect children from online threats
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Track location for safety purposes
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      Set screen time and content restrictions
                    </li>
                  </ul>
                </div>

                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <h3 className="font-semibold text-red-400 mb-2">You MAY NOT:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>✗ Monitor adults without explicit consent</li>
                    <li>✗ Use for stalking or harassment</li>
                    <li>✗ Monitor employees without proper notice</li>
                    <li>✗ Violate wiretapping laws</li>
                    <li>✗ Reverse engineer the software</li>
                    <li>✗ Remove or bypass security features</li>
                    <li>✗ Use for any illegal purpose</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="responsibility" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Parental Responsibility</h2>
              <div className="space-y-4 text-gray-300">
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <p className="text-yellow-400 font-semibold mb-2">As a Parent, You Agree:</p>
                  <ul className="text-sm space-y-1">
                    <li>• You have legal authority to monitor the child</li>
                    <li>• You will use monitoring responsibly and appropriately</li>
                    <li>• You will respect your child's reasonable privacy</li>
                    <li>• You will communicate with your child about monitoring</li>
                    <li>• SafeGuard is a tool, not a replacement for parenting</li>
                  </ul>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">Age-Appropriate Use:</h3>
                  <ul className="text-sm space-y-1">
                    <li>• Consider your child's age and maturity</li>
                    <li>• Balance safety with appropriate independence</li>
                    <li>• Adjust settings as child grows</li>
                    <li>• Discontinue monitoring when child turns 18</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="limitations" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Service Limitations</h2>
              <div className="space-y-4">
                <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-orange-400 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-orange-400 mb-2">Not a Guarantee:</h3>
                      <ul className="text-sm text-gray-300 space-y-1">
                        <li>⚠️ We cannot guarantee 100% threat prevention</li>
                        <li>⚠️ No software can replace parental supervision</li>
                        <li>⚠️ Determined children may find workarounds</li>
                        <li>⚠️ Technology has limitations</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">Not a Substitute For:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Professional medical or mental health advice</li>
                    <li>• Emergency services (always call 911 in emergencies)</li>
                    <li>• Legal advice or legal protection</li>
                    <li>• School supervision or guidance counselors</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="sos" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Emergency SOS Feature</h2>
              <div className="space-y-4">
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-red-400 mb-2">Important: SOS is NOT 911!</h3>
                      <ul className="text-sm text-gray-300 space-y-2">
                        <li>• SOS alerts guardians, not emergency services</li>
                        <li>• In true emergencies, ALWAYS CALL 911/999 FIRST</li>
                        <li>• SOS complements, doesn't replace emergency calls</li>
                        <li>• Response depends on guardian availability</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">No Guarantee Of:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Instant guardian response</li>
                    <li>• Accurate location (GPS can fail)</li>
                    <li>• Message delivery (network dependent)</li>
                    <li>• Guardian taking appropriate action</li>
                  </ul>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h3 className="font-semibold text-blue-400 mb-2">Your Responsibilities:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Teach child when to use SOS</li>
                    <li>• Teach child to call 911 for serious emergencies</li>
                    <li>• Respond promptly to SOS alerts</li>
                    <li>• Test SOS regularly</li>
                    <li>• Keep multiple guardians linked</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="disclaimer" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Disclaimer of Warranties</h2>
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-red-400 mb-2">Service Provided "AS IS":</h3>
                    <p className="text-sm text-gray-300 mb-3">
                      To the fullest extent permitted by law, SafeGuard is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, either express or implied.
                    </p>
                    <ul className="text-sm text-gray-300 space-y-1">
                      <li>• No warranties of merchantability</li>
                      <li>• No fitness for a particular purpose</li>
                      <li>• No guarantee of uninterrupted service</li>
                      <li>• No guarantee of location accuracy</li>
                      <li>• No guarantee of content filtering effectiveness</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section id="liability" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Limitation of Liability</h2>
              <div className="space-y-4">
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <h3 className="font-semibold text-yellow-400 mb-2">Maximum Liability:</h3>
                  <p className="text-sm text-gray-300">
                    Our total liability shall not exceed the amount you paid in the 12 months before the claim, or $100, whichever is greater.
                  </p>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">SafeGuard is NOT liable for:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Indirect, incidental, or consequential damages</li>
                    <li>• Loss of profits, data, or goodwill</li>
                    <li>• Emotional distress</li>
                    <li>• Personal injury related to use of Service</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="disputes" className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Dispute Resolution</h2>
              <div className="space-y-4 text-gray-300">
                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">Governing Law:</h3>
                  <p className="text-sm">These Terms are governed by California law, excluding conflict of law provisions.</p>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h3 className="font-semibold text-blue-400 mb-2">Arbitration Agreement:</h3>
                  <ul className="text-sm space-y-1">
                    <li>• Most disputes must be resolved through binding arbitration</li>
                    <li>• You waive your right to a jury trial</li>
                    <li>• Class action waiver (no class arbitrations)</li>
                    <li>• Arbitration: American Arbitration Association (AAA)</li>
                  </ul>
                </div>

                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <h3 className="font-semibold text-green-400 mb-2">Opt-Out:</h3>
                  <p className="text-sm">
                    You can opt out of arbitration within 30 days by emailing legal@safeguard.app with "Arbitration Opt-Out" and your name and address.
                  </p>
                </div>
              </div>
            </section>

            <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-4">Contact & Legal</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">General Support:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>📧 support@safeguard.app</li>
                    <li>📞 1-800-SAFE-GUARD</li>
                  </ul>
                </div>

                <div className="p-4 bg-slate-700 rounded-lg">
                  <h3 className="font-semibold text-white mb-2">Legal Department:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>📧 legal@safeguard.app</li>
                    <li>
                      📬 SafeGuard Inc.<br />
                      <span className="ml-4">Legal Department</span><br />
                      <span className="ml-4">123 Safety Street</span><br />
                      <span className="ml-4">Protection City, CA 94000</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-6 bg-blue-600 rounded-xl text-center">
              <p className="text-white mb-4">
                Questions about our Terms of Service?
              </p>
              <button className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors">
                Contact Legal Team
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

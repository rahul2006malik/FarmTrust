import { Sprout, ArrowRight, ShieldCheck, Activity, Users } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
  onViewDemo?: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart, onViewDemo }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col font-sans">
      {/* Navigation */}
      <nav className="px-6 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="bg-brand-600 p-2 rounded-xl">
            <Sprout className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-gray-900 tracking-tight">FarmTrust AI</span>
        </div>
        <button
          type="button"
          onClick={onStart}
          className="text-gray-600 font-medium hover:text-brand-700 transition-colors"
        >
          Login
        </button>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-12 relative overflow-hidden">
        {/* Background Decorative Blobs */}
        <div className="absolute top-10 left-10 w-64 h-64 bg-brand-300/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl animate-pulse delay-700"></div>

        <div className="z-10 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-md rounded-full border border-white/40 shadow-sm text-brand-700 font-semibold text-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
            </span>
            AI-Powered Crop Protection
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 leading-tight tracking-tight">
            Protect Your Crops with <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-emerald-600">
              Intelligent Care
            </span>
          </h1>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Instant disease detection, smart treatment plans, and real-time community alerts. 
            Empowering farmers with the technology of tomorrow, today.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onStart}
              className="group relative px-8 py-4 bg-brand-600 text-white text-lg font-bold rounded-2xl shadow-xl hover:bg-brand-700 hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-3 overflow-hidden"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
              <span>Get Started Now</span>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              type="button"
              onClick={onViewDemo || onStart}
              className="px-8 py-4 bg-white text-gray-700 text-lg font-bold rounded-2xl shadow-sm border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all"
            >
              View Demo
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto z-10 w-full">
          {[
            { icon: ShieldCheck, title: "Instant Diagnosis", desc: "Upload a photo and get results in seconds using our advanced AI." },
            { icon: Activity, title: "Smart Treatments", desc: "Get verified chemical and organic treatment plans tailored to your crop disease." },
            { icon: Users, title: "Community Intel", desc: "See real time disease outbreaks in your area and stay ahead of the spread." }
          ].map((feature, idx) => (
            <div key={idx} className="bg-white/40 backdrop-blur-sm border border-white/50 p-6 rounded-2xl hover:bg-white/60 transition-colors text-left">
              <div className="bg-white w-12 h-12 rounded-xl flex items-center justify-center shadow-sm mb-4">
                <feature.icon className="h-6 w-6 text-brand-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">{feature.title}</h3>
              <p className="text-gray-500 mt-2 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="p-6 text-center text-gray-400 text-sm">
        © 2026 FarmTrust AI. All rights reserved.
      </footer>
    </div>
  );
};

export default LandingPage;

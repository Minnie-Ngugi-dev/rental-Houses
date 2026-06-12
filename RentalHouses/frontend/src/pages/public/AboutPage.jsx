export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-gray-900 font-heading mb-4">About Nyumba</h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto">We're on a mission to make house hunting in Kenya safe, fast, and scam-free for everyone.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[['🎯','Our Mission','Eliminate property rental scams in Kenya and connect tenants with verified landlords and agents.'],['👁','Our Vision','A Kenya where every renter finds their perfect home safely — in hours, not weeks.'],['💚','Our Values','Transparency, trust, and safety are at the core of everything we build.']].map(([icon,title,desc]) => (
          <div key={title} className="bg-white rounded-2xl border border-gray-200 p-6 text-center shadow-sm">
            <div className="text-4xl mb-3">{icon}</div>
            <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
      <div className="bg-blue-50 rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 font-heading mb-2">Built in Nairobi, for Kenya 🇰🇪</h2>
        <p className="text-gray-600 text-sm max-w-lg mx-auto">Nyumba was founded in 2026 by a team of Kenyans who personally experienced the frustrations of house hunting — fake listings, scam agents, and wasted weekends.</p>
      </div>
    </div>
  )
}

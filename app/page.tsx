export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <div className="text-center space-y-6 max-w-2xl">
          <h1 className="text-5xl font-bold text-white mb-4">ChainGate</h1>
          <p className="text-xl text-slate-300 mb-8">Decentralized Access Manager powered by blockchain security</p>

          <div className="space-y-4">
            <p className="text-slate-400">A monorepo project combining:</p>
            <ul className="text-left inline-block space-y-2 text-slate-300">
              <li className="flex items-center gap-2">
                <span className="text-blue-400">→</span> Backend API with authentication and security
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-400">→</span> React frontend with wallet connectivity
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-400">→</span> Supabase integration for data management
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-400">→</span> Redis for caching and session management
              </li>
            </ul>
          </div>

          <div className="pt-8">
            <p className="text-slate-500 text-sm">Environment configured and ready to develop</p>
          </div>
        </div>
      </div>
    </main>
  )
}

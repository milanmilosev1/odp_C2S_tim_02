import { TopNav } from "../../components/layout/TopNav";

export default function UserTeamsPage() {

    return (
        <div className="min-h-screen bg-[#080b0f] text-[#f2f0e4] flex flex-col font-['Space_Grotesk',sans-serif]">
            <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-1/3 -right-32 h-112 w-md rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.2),rgba(16,185,129,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-2/3 -left-32 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.2),rgba(234,179,8,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />
            
            <TopNav />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-12">
                
                <header className="mb-16 border-b border-white/5 pb-10">
                    <div className="text-[11px] font-bold tracking-[0.3em] uppercase opacity-30 mb-4 text-[#f2f0e4]">
                        Platform / Teams
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter m-0">
                        TEAM <span className="font-light italic opacity-20">MANAGEMENT</span>
                    </h1>
                    <p className="text-sm leading-relaxed opacity-50 mt-3 max-w-125">
                        Create your competitive roster or browse existing teams to join.
                        Manage all your team operations from one place.
                    </p>
                </header>

                <div className="grid md:grid-cols-2 gap-6">
                    
                    <section className="bg-white/1.5 border border-white/5 rounded-4xl p-10 flex flex-col relative h-120">
                        <div className="absolute top-8 right-10 text-[70px] font-black text-white/2">01</div>
                        
                        <div className="mb-8">
                            <div className="text-[11px] font-bold tracking-[0.3em] uppercase opacity-30">Step One</div>
                            <h3 className="text-2xl font-bold tracking-tight mb-2">My Rosters</h3>
                        </div>
                        
                        <div className="flex-1 flex items-center justify-center">
                            <div className="w-full py-12 border border-dashed border-white/10 rounded-3xl text-center">
                                <p className="text-xs font-black tracking-[0.15em] uppercase opacity-20">No Active Rosters Found</p>
                            </div>
                        </div>
                    </section>

                    <section className="bg-white/3 border border-white/10 rounded-4xl p-10 flex flex-col relative h-120">
                        <div className="absolute top-8 right-10 text-[70px] font-black text-white/2">02</div>
                        
                        <div className="mb-8">
                            <div className="text-[11px] font-bold tracking-[0.3em] uppercase opacity-30">Step Two</div>
                            <h3 className="text-2xl font-bold tracking-tight mb-2">Create New</h3>
                        </div>

                        <div className="flex-1">
                            <p className="text-sm leading-relaxed text-[#f2f0e4]/70">
                                Register a new team on the platform. You will automatically be assigned as the team captain with full management permissions.
                            </p>
                        </div>

                        <button className="w-full p-5 rounded-2xl bg-[#f2f0e4] text-[#080b0f] border-none cursor-pointer shadow-[0_15px_35px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white text-xs font-black tracking-[0.15em] uppercase">
                            Create Team
                        </button>
                    </section>
                </div>
            </main>
        </div>
    );
}
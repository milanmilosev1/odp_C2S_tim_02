import { useNavigate } from "react-router-dom";
import { TopNav } from "../../components/layout/TopNav";

export default function UserTournamentsPage() {
    const navigate = useNavigate();

    const styles = {
        fontMain: { fontFamily: '"Space Grotesk", sans-serif' },
        h1: { fontSize: '48px', fontWeight: 900, letterSpacing: '-0.04em', margin: 0 },
        h3: { fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 8px 0' },
        label: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase' as const, opacity: 0.3 },
        body: { fontSize: '14px', lineHeight: '1.6', opacity: 0.5 },
        buttonText: { fontSize: '12px', fontWeight: 900, letterSpacing: '0.15em', textTransform: 'uppercase' as const },
        input: {
            backgroundColor: 'rgba(242, 240, 228, 0.03)',
            border: '1px solid rgba(242, 240, 228, 0.1)',
            borderRadius: '12px',
            padding: '12px 16px',
            color: '#f2f0e4',
            fontSize: '13px',
            outline: 'none',
            width: '100%'
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#080b0f', color: '#f2f0e4', display: 'flex', flexDirection: 'column', ...styles.fontMain }}>
            
            <TopNav />

            <main style={{ flex: 1, maxWidth: '1400px', width: '100%', margin: '0 auto', padding: '50px 24px' }}>
                
                <header style={{ marginBottom: '60px', borderBottom: '1px solid rgba(242, 240, 228, 0.05)', paddingBottom: '40px' }}>
                    <div style={{ ...styles.label, marginBottom: '16px' }}>Competitive / Arena</div>
                    <h1 style={styles.h1}>
                        TOURNAMENT <span style={{ fontWeight: 300, fontStyle: 'italic', opacity: 0.2 }}>SYSTEM</span>
                    </h1>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                    
                    {/* LEVA STRANA: Pregled turnira i Filter */}
                    <section style={{
                        backgroundColor: 'rgba(242, 240, 228, 0.02)',
                        border: '1px solid rgba(242, 240, 228, 0.05)',
                        borderRadius: '32px',
                        padding: '40px',
                        height: '600px',
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative'
                    }}>
                        <div style={{ marginBottom: '32px' }}>
                            <div style={styles.label}>Browse</div>
                            <h3 style={styles.h3}>Active Events</h3>
                            
                            {/* Filter Input */}
                            <div style={{ marginTop: '20px' }}>
                                <input 
                                    type="text" 
                                    placeholder="Search by game or title..." 
                                    style={styles.input}
                                />
                            </div>
                        </div>
                        
                        <div style={{ 
                            flex: 1, 
                            overflowY: 'auto', 
                            paddingRight: '10px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px'
                        }}>
                            {/* Placeholder za listu turnira iz baze */}
                            {[1, 2, 3].map((i) => (
                                <div key={i} style={{ 
                                    padding: '20px', 
                                    backgroundColor: 'rgba(242, 240, 228, 0.02)', 
                                    borderRadius: '20px',
                                    border: '1px solid rgba(242, 240, 228, 0.05)',
                                    cursor: 'pointer'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ ...styles.buttonText, color: '#f2f0e4' }}>Major League #{i}</span>
                                        <span style={{ fontSize: '10px', color: '#f2f0e4', opacity: 0.3 }}>CS2</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* DESNA STRANA: Prijava */}
                    <section style={{
                        backgroundColor: 'rgba(242, 240, 228, 0.04)',
                        border: '1px solid rgba(242, 240, 228, 0.1)',
                        borderRadius: '32px',
                        padding: '40px',
                        height: '600px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                    }}>
                        <div>
                            <div style={styles.label}>Application</div>
                            <h3 style={styles.h3}>Join Tournament</h3>
                            <p style={{ ...styles.body, marginTop: '20px' }}>
                                Please select a tournament from the list on the left to begin your registration process.
                            </p>
                        </div>

                        <div style={{ 
                            padding: '30px', 
                            border: '1px dashed rgba(242, 240, 228, 0.1)', 
                            borderRadius: '24px',
                            textAlign: 'center'
                        }}>
                            <p style={{ ...styles.buttonText, opacity: 0.2 }}>No Tournament Selected</p>
                        </div>

                        <button style={{ 
                            ...styles.buttonText,
                            width: '100%', 
                            padding: '22px', 
                            borderRadius: '16px', 
                            backgroundColor: '#f2f0e4', 
                            color: '#080b0f', 
                            border: 'none', 
                            cursor: 'pointer'
                        }}>
                            Confirm Entry
                        </button>
                    </section>
                </div>
            </main>
        </div>
    );
}
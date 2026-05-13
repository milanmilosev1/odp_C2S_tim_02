import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { TopNav } from "../../components/layout/TopNav";

export default function UserTournamentsPage() {
    const navigate = useNavigate();
    const { user } = useAuth();

    // Precizno definisane veličine fontova za savršen balans
    const styles = {
        fontMain: { fontFamily: '"Space Grotesk", sans-serif' },
        h1: { fontSize: '48px', fontWeight: 900, letterSpacing: '-0.04em', margin: 0 },
        h3: { fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 8px 0' },
        label: { fontSize: '11px', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase' as const, opacity: 0.3 },
        body: { fontSize: '14px', lineHeight: '1.6', opacity: 0.5 },
        buttonText: { fontSize: '12px', fontWeight: 900, letterSpacing: '0.15em', textTransform: 'uppercase' as const }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#080b0f', color: '#f2f0e4', display: 'flex', flexDirection: 'column', ...styles.fontMain }}>
            
            {/* Navigacija sa ispravljenom putanjom */}
            <TopNav />

            <main style={{ flex: 1, maxWidth: '1300px', width: '100%', margin: '0 auto', padding: '50px 24px' }}>
                
                {/* Header sekcija - Čistija, bez dupliranih dugmadi */}
                <header style={{ marginBottom: '60px', borderBottom: '1px solid rgba(242, 240, 228, 0.05)', paddingBottom: '40px' }}>
                    <div style={{ ...styles.label, marginBottom: '16px', color: '#f2f0e4' }}>
                        Platform / Tournaments
                    </div>
                    <h1 style={styles.h1}>
                        REGISTRATION <span style={{ fontWeight: 300, fontStyle: 'italic', opacity: 0.2 }}>HUB</span>
                    </h1>
                    <p style={{ ...styles.body, marginTop: '10px', maxWidth: '500px' }}>
                        Select your competitive roster and secure your spot in the upcoming season. 
                        Manage all your tournament entries from one place.
                    </p>
                </header>

                {/* 1x2 Grid sistem - Prvi dizajn (najbolji) */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                    
                    {/* Leva strana: Selekcija */}
                    <section style={{
                        backgroundColor: 'rgba(242, 240, 228, 0.015)',
                        border: '1px solid rgba(242, 240, 228, 0.05)',
                        borderRadius: '32px',
                        padding: '40px',
                        height: '480px',
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative'
                    }}>
                        <div style={{ position: 'absolute', top: '30px', right: '40px', fontSize: '70px', fontWeight: 900, color: 'rgba(242, 240, 228, 0.02)' }}>01</div>
                        
                        <div style={{ marginBottom: '32px' }}>
                            <div style={styles.label}>Step One</div>
                            <h3 style={styles.h3}>Select Team</h3>
                        </div>
                        
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ 
                                width: '100%',
                                padding: '50px 0',
                                border: '1px dashed rgba(242, 240, 228, 0.08)',
                                borderRadius: '24px',
                                textAlign: 'center'
                            }}>
                                <p style={{ ...styles.buttonText, opacity: 0.2 }}>No Active Rosters Found</p>
                            </div>
                        </div>
                    </section>

                    {/* Desna strana: Akcija */}
                    <section style={{
                        backgroundColor: 'rgba(242, 240, 228, 0.03)',
                        border: '1px solid rgba(242, 240, 228, 0.08)',
                        borderRadius: '32px',
                        padding: '40px',
                        height: '480px',
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative'
                    }}>
                        <div style={{ position: 'absolute', top: '30px', right: '40px', fontSize: '70px', fontWeight: 900, color: 'rgba(242, 240, 228, 0.02)' }}>02</div>
                        
                        <div style={{ marginBottom: '32px' }}>
                            <div style={styles.label}>Step Two</div>
                            <h3 style={styles.h3}>Apply Now</h3>
                        </div>

                        <div style={{ flex: 1 }}>
                            <p style={{ ...styles.body, color: 'rgba(242, 240, 228, 0.7)' }}>
                                Review your team selection before submitting. Once processed, 
                                your team captain will receive a confirmation via the dashboard notification system.
                            </p>
                        </div>

                        <button style={{ 
                            ...styles.buttonText,
                            width: '100%', 
                            padding: '22px', 
                            borderRadius: '16px', 
                            backgroundColor: '#f2f0e4', 
                            color: '#080b0f', 
                            border: 'none', 
                            cursor: 'pointer',
                            boxShadow: '0 15px 35px rgba(0,0,0,0.2)',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.backgroundColor = '#ffffff';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.backgroundColor = '#f2f0e4';
                        }}
                        >
                            Submit Application
                        </button>
                    </section>
                </div>
            </main>
        </div>
    );
}
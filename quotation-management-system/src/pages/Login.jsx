import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        const { data, error } =
            await supabase.auth.signInWithPassword({
                email,
                password,
            });

        if (error) {
            setError(error.message);
        } else {
            console.log('LOGIN USER:', data.user);
            console.log('LOGIN SESSION:', data.session);

            navigate('/dashboard');
        }

        setLoading(false);
    };

    return (
        <div style={styles.page}>

            {/* Left Section */}
            <div style={styles.leftSection}>

                <div style={styles.logoCircle}>
                    Q
                </div>

                <h1 style={styles.brandTitle}>
                    Quotation
                    <br />
                    Management System
                </h1>

                <p style={styles.brandText}>
                    Create, manage and track your quotations
                    easily and efficiently.
                </p>

                <div style={styles.featureBox}>
                    <div style={styles.feature}>
                        <span style={styles.featureIcon}>✓</span>
                        Create professional quotations
                    </div>

                    <div style={styles.feature}>
                        <span style={styles.featureIcon}>✓</span>
                        Manage customer information
                    </div>

                    <div style={styles.feature}>
                        <span style={styles.featureIcon}>✓</span>
                        Track quotation details
                    </div>
                </div>

            </div>

            {/* Right Section */}
            <div style={styles.rightSection}>

                <div style={styles.loginCard}>

                    <div style={styles.mobileLogo}>
                        Q
                    </div>

                    <h2 style={styles.loginTitle}>
                        Welcome Back
                    </h2>

                    <p style={styles.loginSubtitle}>
                        Sign in to continue to your dashboard
                    </p>

                    <form onSubmit={handleLogin}>

                        {/* Email */}
                        <div style={styles.inputGroup}>

                            <label style={styles.label}>
                                Email Address
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                placeholder="Enter your email"
                                style={styles.input}
                                required
                            />

                        </div>

                        {/* Password */}
                        <div style={styles.inputGroup}>

                            <label style={styles.label}>
                                Password
                            </label>

                            <input
                                type="password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                placeholder="Enter your password"
                                style={styles.input}
                                required
                            />

                        </div>

                        {/* Error */}
                        {error && (
                            <div style={styles.errorBox}>
                                {error}
                            </div>
                        )}

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                ...styles.loginButton,
                                ...(loading
                                    ? styles.disabledButton
                                    : {}),
                            }}
                        >
                            {loading
                                ? 'Logging in...'
                                : 'Login'}
                        </button>

                    </form>

                    <p style={styles.footerText}>
                        Secure quotation management
                    </p>

                </div>

            </div>

        </div>
    );
}

/* ==========================================
   STYLES
========================================== */

const styles = {

    page: {
        minHeight: '100vh',
        display: 'flex',
        fontFamily:
            'Arial, Helvetica, sans-serif',
        backgroundColor: '#f4f7fb',
    },

    /* LEFT SIDE */

    leftSection: {
        width: '50%',
        minHeight: '100vh',
        background:
            'linear-gradient(135deg, #1e3a8a, #2563eb)',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '50px',
        boxSizing: 'border-box',
    },

    logoCircle: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: '#ffffff',
        color: '#2563eb',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '40px',
        fontWeight: 'bold',
        marginBottom: '25px',
    },

    brandTitle: {
        fontSize: '38px',
        lineHeight: '1.2',
        textAlign: 'center',
        margin: '0 0 20px 0',
    },

    brandText: {
        fontSize: '17px',
        lineHeight: '1.6',
        textAlign: 'center',
        maxWidth: '450px',
        opacity: '0.9',
        marginBottom: '35px',
    },

    featureBox: {
        width: '100%',
        maxWidth: '400px',
    },

    feature: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '16px',
        marginBottom: '18px',
    },

    featureIcon: {
        width: '24px',
        height: '24px',
        borderRadius: '50%',
        backgroundColor: '#ffffff',
        color: '#2563eb',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontWeight: 'bold',
    },

    /* RIGHT SIDE */

    rightSection: {
        width: '50%',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '30px',
        boxSizing: 'border-box',
    },

    loginCard: {
        width: '100%',
        maxWidth: '450px',
        backgroundColor: '#ffffff',
        padding: '45px',
        borderRadius: '16px',
        boxShadow:
            '0 10px 35px rgba(0, 0, 0, 0.10)',
        boxSizing: 'border-box',
    },

    mobileLogo: {
        display: 'none',
    },

    loginTitle: {
        fontSize: '30px',
        color: '#172554',
        margin: '0 0 10px 0',
    },

    loginSubtitle: {
        color: '#64748b',
        fontSize: '15px',
        marginBottom: '30px',
    },

    inputGroup: {
        marginBottom: '22px',
    },

    label: {
        display: 'block',
        fontSize: '14px',
        fontWeight: '600',
        color: '#334155',
        marginBottom: '8px',
    },

    input: {
        width: '100%',
        padding: '13px 14px',
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        fontSize: '15px',
        outline: 'none',
        boxSizing: 'border-box',
    },

    loginButton: {
        width: '100%',
        padding: '14px',
        border: 'none',
        borderRadius: '8px',
        backgroundColor: '#2563eb',
        color: '#ffffff',
        fontSize: '16px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '5px',
    },

    disabledButton: {
        opacity: '0.7',
        cursor: 'not-allowed',
    },

    errorBox: {
        backgroundColor: '#fef2f2',
        color: '#dc2626',
        border: '1px solid #fecaca',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '14px',
        marginBottom: '20px',
    },

    footerText: {
        textAlign: 'center',
        color: '#94a3b8',
        fontSize: '13px',
        marginTop: '30px',
        marginBottom: '0',
    },
};

export default Login;
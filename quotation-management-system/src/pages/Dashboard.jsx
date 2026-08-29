import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

function Dashboard() {
    const navigate = useNavigate();

    const [userEmail, setUserEmail] = useState('');
    const [totalQuotations, setTotalQuotations] = useState(0);
    const [totalValue, setTotalValue] = useState(0);
    const [recentQuotations, setRecentQuotations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);

    // ==========================================
    // FETCH DASHBOARD DATA
    // ==========================================

    const fetchDashboardData = async () => {
        setLoading(true);

        try {
            const {
                data: sessionData,
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError) {
                throw sessionError;
            }

            if (!sessionData.session) {
                navigate('/login');
                return;
            }

            const user = sessionData.session.user;

            setUserEmail(user.email || '');

            const {
                data,
                error,
            } = await supabase
                .from('quotations')
                .select('*')
                .order('created_at', {
                    ascending: false,
                });

            if (error) {
                throw error;
            }

            const quotations = data || [];

            setTotalQuotations(
                quotations.length
            );

            const value = quotations.reduce(
                (sum, quotation) =>
                    sum +
                    Number(
                        quotation.total || 0
                    ),
                0
            );

            setTotalValue(value);

            setRecentQuotations(
                quotations.slice(0, 5)
            );

        } catch (error) {
            console.error(
                'DASHBOARD ERROR:',
                error
            );
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // LOAD DASHBOARD
    // ==========================================

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // ==========================================
    // LOGOUT
    // ==========================================

    const handleLogout = async () => {
        setLoggingOut(true);

        await supabase.auth.signOut();

        navigate('/login');
    };

    // ==========================================
    // STYLES
    // ==========================================

    const styles = {

        page: {
            minHeight: '100vh',
            backgroundColor: '#f8fafc',
            fontFamily:
                'Arial, Helvetica, sans-serif',
            display: 'flex',
        },

        // --------------------------------------
        // SIDEBAR
        // --------------------------------------

        sidebar: {
            width: '250px',
            minHeight: '100vh',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            padding: '25px 18px',
            boxSizing: 'border-box',
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
        },

        logoArea: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding:
                '5px 10px 30px 10px',
            borderBottom:
                '1px solid #334155',
            marginBottom: '25px',
        },

        logo: {
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            backgroundColor: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '22px',
            fontWeight: '700',
        },

        logoText: {
            fontSize: '17px',
            fontWeight: '700',
            lineHeight: '1.3',
        },

        logoSubText: {
            fontSize: '11px',
            color: '#94a3b8',
            marginTop: '2px',
        },

        menuTitle: {
            fontSize: '11px',
            color: '#64748b',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            padding: '0 12px',
            marginBottom: '10px',
        },

        menuButton: {
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '13px 14px',
            border: 'none',
            borderRadius: '8px',
            backgroundColor: 'transparent',
            color: '#cbd5e1',
            fontSize: '14px',
            fontWeight: '500',
            textAlign: 'left',
            cursor: 'pointer',
            marginBottom: '5px',
        },

        activeMenuButton: {
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontWeight: '600',
        },

        menuIcon: {
            width: '22px',
            textAlign: 'center',
            fontSize: '17px',
        },

        sidebarBottom: {
            position: 'absolute',
            left: '18px',
            right: '18px',
            bottom: '25px',
        },

        userBox: {
            borderTop:
                '1px solid #334155',
            paddingTop: '18px',
            marginBottom: '15px',
        },

        userLabel: {
            fontSize: '11px',
            color: '#64748b',
            marginBottom: '5px',
        },

        userEmail: {
            fontSize: '12px',
            color: '#cbd5e1',
            wordBreak: 'break-word',
        },

        logoutButton: {
            width: '100%',
            padding: '11px',
            border: '1px solid #475569',
            borderRadius: '8px',
            backgroundColor: 'transparent',
            color: '#fca5a5',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
        },

        // --------------------------------------
        // MAIN
        // --------------------------------------

        main: {
            marginLeft: '250px',
            width: 'calc(100% - 250px)',
            minHeight: '100vh',
            boxSizing: 'border-box',
        },

        topBar: {
            height: '70px',
            backgroundColor: '#ffffff',
            borderBottom:
                '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 35px',
            boxSizing: 'border-box',
        },

        pageTitle: {
            fontSize: '15px',
            fontWeight: '600',
            color: '#334155',
        },

        topUser: {
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#475569',
            fontSize: '13px',
        },

        avatar: {
            width: '35px',
            height: '35px',
            borderRadius: '50%',
            backgroundColor: '#dbeafe',
            color: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '700',
        },

        content: {
            maxWidth: '1250px',
            margin: '0 auto',
            padding: '35px',
        },

        welcome: {
            marginBottom: '30px',
        },

        welcomeTitle: {
            margin: '0 0 7px 0',
            fontSize: '30px',
            color: '#0f172a',
        },

        welcomeText: {
            margin: 0,
            fontSize: '15px',
            color: '#64748b',
        },

        // --------------------------------------
        // STAT CARDS
        // --------------------------------------

        statsGrid: {
            display: 'grid',
            gridTemplateColumns:
                'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '20px',
            marginBottom: '30px',
        },

        statCard: {
            backgroundColor: '#ffffff',
            border:
                '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '23px',
            boxShadow:
                '0 2px 8px rgba(15, 23, 42, 0.04)',
        },

        statTop: {
            display: 'flex',
            justifyContent:
                'space-between',
            alignItems: 'center',
        },

        statLabel: {
            margin: 0,
            color: '#64748b',
            fontSize: '13px',
            fontWeight: '500',
        },

        statIcon: {
            width: '38px',
            height: '38px',
            borderRadius: '9px',
            backgroundColor: '#eff6ff',
            color: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            fontWeight: '700',
        },

        statValue: {
            margin:
                '15px 0 5px 0',
            fontSize: '28px',
            color: '#0f172a',
        },

        statDescription: {
            margin: 0,
            color: '#94a3b8',
            fontSize: '12px',
        },

        // --------------------------------------
        // QUICK ACTIONS
        // --------------------------------------

        sectionCard: {
            backgroundColor: '#ffffff',
            border:
                '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '25px',
            boxShadow:
                '0 2px 8px rgba(15, 23, 42, 0.04)',
            marginBottom: '25px',
        },

        sectionTitle: {
            margin:
                '0 0 20px 0',
            fontSize: '18px',
            color: '#0f172a',
        },

        actionsGrid: {
            display: 'grid',
            gridTemplateColumns:
                'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
        },

        actionButton: {
            border: '1px solid #dbeafe',
            borderRadius: '10px',
            backgroundColor: '#f8fbff',
            padding: '18px',
            textAlign: 'left',
            cursor: 'pointer',
        },

        actionIcon: {
            width: '40px',
            height: '40px',
            borderRadius: '9px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            marginBottom: '12px',
        },

        actionTitle: {
            display: 'block',
            fontSize: '15px',
            color: '#1e293b',
            fontWeight: '600',
            marginBottom: '5px',
        },

        actionDescription: {
            display: 'block',
            fontSize: '12px',
            color: '#64748b',
        },

        // --------------------------------------
        // TABLE
        // --------------------------------------

        tableHeader: {
            display: 'flex',
            justifyContent:
                'space-between',
            alignItems: 'center',
            marginBottom: '20px',
        },

        viewAllButton: {
            border: 'none',
            backgroundColor: '#eff6ff',
            color: '#2563eb',
            borderRadius: '7px',
            padding: '9px 14px',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
        },

        tableWrapper: {
            overflowX: 'auto',
        },

        table: {
            width: '100%',
            borderCollapse: 'collapse',
        },

        th: {
            padding: '13px 12px',
            textAlign: 'left',
            borderBottom:
                '1px solid #e2e8f0',
            color: '#64748b',
            fontSize: '12px',
            fontWeight: '600',
        },

        td: {
            padding: '15px 12px',
            borderBottom:
                '1px solid #f1f5f9',
            color: '#475569',
            fontSize: '13px',
        },

        quotationNumber: {
            color: '#2563eb',
            fontWeight: '600',
        },

        total: {
            color: '#0f172a',
            fontWeight: '700',
        },

        viewButton: {
            border: 'none',
            backgroundColor: '#eff6ff',
            color: '#2563eb',
            borderRadius: '6px',
            padding: '7px 12px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '600',
        },

        emptyState: {
            textAlign: 'center',
            padding: '40px 20px',
            color: '#64748b',
        },

        createButton: {
            border: 'none',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            borderRadius: '7px',
            padding: '10px 16px',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
        },
    };

    // ==========================================
    // PAGE
    // ==========================================

    const firstLetter =
        userEmail
            ? userEmail.charAt(0).toUpperCase()
            : 'U';

    return (
        <div style={styles.page}>

            {/* ==================================
                SIDEBAR
            ================================== */}

            <aside style={styles.sidebar}>

                <div style={styles.logoArea}>

                    <div style={styles.logo}>
                        Q
                    </div>

                    <div>
                        <div style={styles.logoText}>
                            Quotation
                        </div>

                        <div style={styles.logoSubText}>
                            Management System
                        </div>
                    </div>

                </div>

                <div style={styles.menuTitle}>
                    Main Menu
                </div>

                {/* Dashboard */}
                <button
                    type="button"
                    style={{
                        ...styles.menuButton,
                        ...styles.activeMenuButton,
                    }}
                    onClick={() =>
                        navigate('/dashboard')
                    }
                >
                    <span style={styles.menuIcon}>
                        ▦
                    </span>

                    Dashboard
                </button>

                {/* Create Quotation */}
                <button
                    type="button"
                    style={styles.menuButton}
                    onClick={() =>
                        navigate(
                            '/create-quotation'
                        )
                    }
                >
                    <span style={styles.menuIcon}>
                        +
                    </span>

                    Create Quotation
                </button>

                {/* View Quotations */}
                <button
                    type="button"
                    style={styles.menuButton}
                    onClick={() =>
                        navigate(
                            '/quotations'
                        )
                    }
                >
                    <span style={styles.menuIcon}>
                        ☷
                    </span>

                    View Quotations
                </button>

                {/* Sidebar Bottom */}
                <div style={styles.sidebarBottom}>

                    <div style={styles.userBox}>

                        <div style={styles.userLabel}>
                            Logged in as
                        </div>

                        <div style={styles.userEmail}>
                            {userEmail}
                        </div>

                    </div>

                    <button
                        type="button"
                        style={styles.logoutButton}
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        {loggingOut
                            ? 'Logging out...'
                            : 'Logout'}
                    </button>

                </div>

            </aside>

            {/* ==================================
                MAIN AREA
            ================================== */}

            <div style={styles.main}>

                {/* Top Bar */}
                <header style={styles.topBar}>

                    <div style={styles.pageTitle}>
                        Dashboard
                    </div>

                    <div style={styles.topUser}>

                        <div style={styles.avatar}>
                            {firstLetter}
                        </div>

                        <span>
                            {userEmail}
                        </span>

                    </div>

                </header>

                {/* Content */}
                <main style={styles.content}>

                    {/* Welcome */}
                    <div style={styles.welcome}>

                        <h1 style={styles.welcomeTitle}>
                            Dashboard
                        </h1>

                        <p style={styles.welcomeText}>
                            Welcome back! Here's an
                            overview of your quotation
                            management system.
                        </p>

                    </div>

                    {/* =================================
                        STATISTICS
                    ================================= */}

                    <div style={styles.statsGrid}>

                        {/* Total Quotations */}
                        <div style={styles.statCard}>

                            <div style={styles.statTop}>

                                <p style={styles.statLabel}>
                                    Total Quotations
                                </p>

                                <div style={styles.statIcon}>
                                    #
                                </div>

                            </div>

                            <h2 style={styles.statValue}>
                                {loading
                                    ? '...'
                                    : totalQuotations}
                            </h2>

                            <p style={styles.statDescription}>
                                Total quotations created
                            </p>

                        </div>

                        {/* Total Value */}
                        <div style={styles.statCard}>

                            <div style={styles.statTop}>

                                <p style={styles.statLabel}>
                                    Total Quotation Value
                                </p>

                                <div style={styles.statIcon}>
                                    ₹
                                </div>

                            </div>

                            <h2 style={styles.statValue}>
                                {loading
                                    ? '...'
                                    : `₹${totalValue.toFixed(
                                        2
                                    )}`}
                            </h2>

                            <p style={styles.statDescription}>
                                Combined quotation value
                            </p>

                        </div>

                        {/* Recent */}
                        <div style={styles.statCard}>

                            <div style={styles.statTop}>

                                <p style={styles.statLabel}>
                                    Recent Quotations
                                </p>

                                <div style={styles.statIcon}>
                                    ↗
                                </div>

                            </div>

                            <h2 style={styles.statValue}>
                                {loading
                                    ? '...'
                                    : recentQuotations.length}
                            </h2>

                            <p style={styles.statDescription}>
                                Latest quotations
                            </p>

                        </div>

                    </div>

                    {/* =================================
                        QUICK ACTIONS
                    ================================= */}

                    <div style={styles.sectionCard}>

                        <h2 style={styles.sectionTitle}>
                            Quick Actions
                        </h2>

                        <div style={styles.actionsGrid}>

                            <button
                                type="button"
                                style={styles.actionButton}
                                onClick={() =>
                                    navigate(
                                        '/create-quotation'
                                    )
                                }
                            >

                                <div style={styles.actionIcon}>
                                    +
                                </div>

                                <span style={styles.actionTitle}>
                                    Create Quotation
                                </span>

                                <span style={styles.actionDescription}>
                                    Create a new customer
                                    quotation
                                </span>

                            </button>

                            <button
                                type="button"
                                style={styles.actionButton}
                                onClick={() =>
                                    navigate(
                                        '/quotations'
                                    )
                                }
                            >

                                <div style={styles.actionIcon}>
                                    ☷
                                </div>

                                <span style={styles.actionTitle}>
                                    View Quotations
                                </span>

                                <span style={styles.actionDescription}>
                                    View and manage existing
                                    quotations
                                </span>

                            </button>

                        </div>

                    </div>

                    {/* =================================
                        RECENT QUOTATIONS
                    ================================= */}

                    <div style={styles.sectionCard}>

                        <div style={styles.tableHeader}>

                            <h2 style={{
                                ...styles.sectionTitle,
                                margin: 0,
                            }}>
                                Recent Quotations
                            </h2>

                            <button
                                type="button"
                                style={styles.viewAllButton}
                                onClick={() =>
                                    navigate(
                                        '/quotations'
                                    )
                                }
                            >
                                View All
                            </button>

                        </div>

                        {loading ? (

                            <p style={{
                                color: '#64748b',
                            }}>
                                Loading quotations...
                            </p>

                        ) : recentQuotations.length === 0 ? (

                            <div style={styles.emptyState}>

                                <p>
                                    No quotations found.
                                </p>

                                <button
                                    type="button"
                                    style={styles.createButton}
                                    onClick={() =>
                                        navigate(
                                            '/create-quotation'
                                        )
                                    }
                                >
                                    Create Your First
                                    Quotation
                                </button>

                            </div>

                        ) : (

                            <div style={styles.tableWrapper}>

                                <table style={styles.table}>

                                    <thead>

                                        <tr>

                                            <th style={styles.th}>
                                                Quotation No.
                                            </th>

                                            <th style={styles.th}>
                                                Customer
                                            </th>

                                            <th style={styles.th}>
                                                Date
                                            </th>

                                            <th
                                                style={{
                                                    ...styles.th,
                                                    textAlign:
                                                        'right',
                                                }}
                                            >
                                                Total
                                            </th>

                                            <th
                                                style={{
                                                    ...styles.th,
                                                    textAlign:
                                                        'center',
                                                }}
                                            >
                                                Action
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {recentQuotations.map(
                                            (quotation) => (

                                                <tr
                                                    key={
                                                        quotation.id
                                                    }
                                                >

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        <span
                                                            style={
                                                                styles.quotationNumber
                                                            }
                                                        >
                                                            {
                                                                quotation.quotation_number
                                                            }
                                                        </span>
                                                    </td>

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        {
                                                            quotation.customer_name
                                                        }
                                                    </td>

                                                    <td
                                                        style={
                                                            styles.td
                                                        }
                                                    >
                                                        {
                                                            quotation.quotation_date
                                                        }
                                                    </td>

                                                    <td
                                                        style={{
                                                            ...styles.td,
                                                            textAlign:
                                                                'right',
                                                        }}
                                                    >
                                                        <span
                                                            style={
                                                                styles.total
                                                            }
                                                        >
                                                            ₹
                                                            {Number(
                                                                quotation.total ||
                                                                0
                                                            ).toFixed(
                                                                2
                                                            )}
                                                        </span>
                                                    </td>

                                                    <td
                                                        style={{
                                                            ...styles.td,
                                                            textAlign:
                                                                'center',
                                                        }}
                                                    >
                                                        <button
                                                            type="button"
                                                            style={
                                                                styles.viewButton
                                                            }
                                                            onClick={() =>
                                                                navigate(
                                                                    `/quotations/${quotation.id}`
                                                                )
                                                            }
                                                        >
                                                            View
                                                        </button>
                                                    </td>

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </main>

            </div>

        </div>
    );
}

export default Dashboard;
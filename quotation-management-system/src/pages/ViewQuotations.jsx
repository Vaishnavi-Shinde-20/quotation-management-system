import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

function ViewQuotations() {
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState(null);
    const [search, setSearch] = useState('');

    const navigate = useNavigate();

    // ==========================================
    // FETCH QUOTATIONS
    // ==========================================

    const fetchQuotations = async () => {
        setLoading(true);
        setError('');

        const { data, error } = await supabase
            .from('quotations')
            .select('*')
            .order('created_at', {
                ascending: false,
            });

        if (error) {
            console.error(
                'FETCH QUOTATIONS ERROR:',
                error
            );

            setError(error.message);
        } else {
            setQuotations(data || []);
        }

        setLoading(false);
    };

    // ==========================================
    // DELETE QUOTATION
    // ==========================================

    const handleDelete = async (quotationId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this quotation?'
        );

        if (!confirmDelete) {
            return;
        }

        setDeletingId(quotationId);
        setError('');

        try {
            // Delete quotation items first
            const { error: itemsError } = await supabase
                .from('quotation_items')
                .delete()
                .eq('quotation_id', quotationId);

            if (itemsError) {
                throw itemsError;
            }

            // Delete quotation
            const { error: quotationError } = await supabase
                .from('quotations')
                .delete()
                .eq('id', quotationId);

            if (quotationError) {
                throw quotationError;
            }

            alert('Quotation deleted successfully!');

            await fetchQuotations();

        } catch (error) {
            console.error(
                'DELETE QUOTATION ERROR:',
                error
            );

            setError(
                error.message ||
                'Failed to delete quotation.'
            );
        } finally {
            setDeletingId(null);
        }
    };

    // ==========================================
    // LOAD QUOTATIONS
    // ==========================================

    useEffect(() => {
        fetchQuotations();
    }, []);

    // ==========================================
    // SEARCH
    // ==========================================

    const filteredQuotations = quotations.filter(
        (quotation) => {
            const searchText = search
                .toLowerCase()
                .trim();

            if (!searchText) {
                return true;
            }

            return (
                quotation.quotation_number
                    ?.toLowerCase()
                    .includes(searchText) ||

                quotation.customer_name
                    ?.toLowerCase()
                    .includes(searchText) ||

                quotation.company_name
                    ?.toLowerCase()
                    .includes(searchText) ||

                quotation.email
                    ?.toLowerCase()
                    .includes(searchText) ||

                quotation.phone
                    ?.toLowerCase()
                    .includes(searchText)
            );
        }
    );

    // ==========================================
    // PAGE
    // ==========================================

    return (
        <div
            style={{
                minHeight: '100vh',
                backgroundColor: '#f4f7fb',
                padding: '30px',
                fontFamily: 'Arial, sans-serif',
            }}
        >

            {/* ================================= */}
            {/* HEADER */}
            {/* ================================= */}

            <div
                style={{
                    backgroundColor: '#1e293b',
                    color: 'white',
                    padding: '25px 30px',
                    borderRadius: '12px',
                    marginBottom: '25px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '15px',
                }}
            >

                <div>
                    <h1
                        style={{
                            margin: 0,
                            fontSize: '28px',
                        }}
                    >
                        Quotation Management System
                    </h1>

                    <p
                        style={{
                            margin: '8px 0 0',
                            color: '#cbd5e1',
                        }}
                    >
                        Manage your quotations
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate('/dashboard')
                    }
                    style={{
                        backgroundColor: '#ffffff',
                        color: '#1e293b',
                        border: 'none',
                        padding: '10px 18px',
                        borderRadius: '7px',
                        cursor: 'pointer',
                        fontWeight: '600',
                    }}
                >
                    Dashboard
                </button>

            </div>

            {/* ================================= */}
            {/* PAGE TITLE */}
            {/* ================================= */}

            <div
                style={{
                    backgroundColor: 'white',
                    padding: '25px',
                    borderRadius: '12px',
                    marginBottom: '20px',
                    boxShadow:
                        '0 2px 8px rgba(0,0,0,0.06)',
                }}
            >

                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '15px',
                    }}
                >

                    <div>
                        <h2
                            style={{
                                margin: 0,
                                color: '#1e293b',
                            }}
                        >
                            View Quotations
                        </h2>

                        <p
                            style={{
                                color: '#64748b',
                                marginBottom: 0,
                            }}
                        >
                            Total quotations:{' '}
                            <strong>
                                {quotations.length}
                            </strong>
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                '/create-quotation'
                            )
                        }
                        style={{
                            backgroundColor: '#2563eb',
                            color: 'white',
                            border: 'none',
                            padding: '12px 20px',
                            borderRadius: '7px',
                            cursor: 'pointer',
                            fontWeight: '600',
                        }}
                    >
                        + Create Quotation
                    </button>

                </div>

                {/* ================================= */}
                {/* SEARCH */}
                {/* ================================= */}

                <div
                    style={{
                        marginTop: '20px',
                    }}
                >

                    <input
                        type="text"
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search by quotation number, customer, company, email or phone..."
                        style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '12px 15px',
                            border: '1px solid #cbd5e1',
                            borderRadius: '7px',
                            fontSize: '15px',
                            outline: 'none',
                        }}
                    />

                </div>

            </div>

            {/* ================================= */}
            {/* ERROR */}
            {/* ================================= */}

            {error && (
                <div
                    style={{
                        backgroundColor: '#fee2e2',
                        color: '#991b1b',
                        padding: '14px 18px',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        border:
                            '1px solid #fecaca',
                    }}
                >
                    <strong>
                        Error:
                    </strong>{' '}
                    {error}
                </div>
            )}

            {/* ================================= */}
            {/* LOADING */}
            {/* ================================= */}

            {loading && (
                <div
                    style={{
                        backgroundColor: 'white',
                        padding: '40px',
                        textAlign: 'center',
                        borderRadius: '12px',
                    }}
                >
                    <p
                        style={{
                            color: '#64748b',
                            fontSize: '16px',
                        }}
                    >
                        Loading quotations...
                    </p>
                </div>
            )}

            {/* ================================= */}
            {/* NO QUOTATIONS */}
            {/* ================================= */}

            {!loading &&
                !error &&
                quotations.length === 0 && (
                    <div
                        style={{
                            backgroundColor: 'white',
                            padding: '50px',
                            textAlign: 'center',
                            borderRadius: '12px',
                            boxShadow:
                                '0 2px 8px rgba(0,0,0,0.06)',
                        }}
                    >

                        <h3
                            style={{
                                color: '#334155',
                            }}
                        >
                            No quotations found
                        </h3>

                        <p
                            style={{
                                color: '#64748b',
                            }}
                        >
                            Create your first quotation
                            to see it here.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    '/create-quotation'
                                )
                            }
                            style={{
                                backgroundColor:
                                    '#2563eb',
                                color: 'white',
                                border: 'none',
                                padding:
                                    '11px 20px',
                                borderRadius:
                                    '7px',
                                cursor: 'pointer',
                                fontWeight:
                                    '600',
                            }}
                        >
                            Create Quotation
                        </button>

                    </div>
                )}

            {/* ================================= */}
            {/* SEARCH NO RESULT */}
            {/* ================================= */}

            {!loading &&
                quotations.length > 0 &&
                filteredQuotations.length === 0 && (
                    <div
                        style={{
                            backgroundColor: 'white',
                            padding: '40px',
                            textAlign: 'center',
                            borderRadius: '12px',
                        }}
                    >
                        <h3>
                            No matching quotations
                        </h3>

                        <p
                            style={{
                                color: '#64748b',
                            }}
                        >
                            Try a different search.
                        </p>
                    </div>
                )}

            {/* ================================= */}
            {/* QUOTATIONS TABLE */}
            {/* ================================= */}

            {!loading &&
                filteredQuotations.length > 0 && (
                    <div
                        style={{
                            backgroundColor: 'white',
                            borderRadius: '12px',
                            boxShadow:
                                '0 2px 8px rgba(0,0,0,0.06)',
                            overflowX: 'auto',
                        }}
                    >

                        <table
                            style={{
                                width: '100%',
                                borderCollapse:
                                    'collapse',
                                minWidth:
                                    '1100px',
                            }}
                        >

                            <thead>
                                <tr
                                    style={{
                                        backgroundColor:
                                            '#f1f5f9',
                                    }}
                                >

                                    <th style={thStyle}>
                                        Quotation No.
                                    </th>

                                    <th style={thStyle}>
                                        Customer
                                    </th>

                                    <th style={thStyle}>
                                        Company
                                    </th>

                                    <th style={thStyle}>
                                        Email
                                    </th>

                                    <th style={thStyle}>
                                        Phone
                                    </th>

                                    <th style={thStyle}>
                                        Date
                                    </th>

                                    <th style={thStyle}>
                                        Valid Until
                                    </th>

                                    <th style={thStyle}>
                                        Total
                                    </th>

                                    <th style={thStyle}>
                                        Actions
                                    </th>

                                </tr>
                            </thead>

                            <tbody>

                                {filteredQuotations.map(
                                    (quotation) => (
                                        <tr
                                            key={
                                                quotation.id
                                            }
                                            style={{
                                                borderBottom:
                                                    '1px solid #e2e8f0',
                                            }}
                                        >

                                            {/* Quotation Number */}
                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                <strong
                                                    style={{
                                                        color:
                                                            '#2563eb',
                                                    }}
                                                >
                                                    {
                                                        quotation.quotation_number
                                                    }
                                                </strong>
                                            </td>

                                            {/* Customer */}
                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {
                                                    quotation.customer_name
                                                }
                                            </td>

                                            {/* Company */}
                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {
                                                    quotation.company_name ||
                                                    'N/A'
                                                }
                                            </td>

                                            {/* Email */}
                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {
                                                    quotation.email ||
                                                    'N/A'
                                                }
                                            </td>

                                            {/* Phone */}
                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {
                                                    quotation.phone ||
                                                    'N/A'
                                                }
                                            </td>

                                            {/* Date */}
                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {
                                                    quotation.quotation_date
                                                }
                                            </td>

                                            {/* Valid Until */}
                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {
                                                    quotation.valid_until ||
                                                    'N/A'
                                                }
                                            </td>

                                            {/* Total */}
                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                <strong>
                                                    ₹
                                                    {Number(
                                                        quotation.total ||
                                                        0
                                                    ).toFixed(
                                                        2
                                                    )}
                                                </strong>
                                            </td>

                                            {/* Actions */}
                                            <td
                                                style={{
                                                    ...tdStyle,
                                                    whiteSpace:
                                                        'nowrap',
                                                }}
                                            >

                                                {/* VIEW */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(
                                                            `/quotations/${quotation.id}`
                                                        )
                                                    }
                                                    style={{
                                                        ...actionButtonStyle,
                                                        backgroundColor:
                                                            '#0ea5e9',
                                                    }}
                                                >
                                                    View
                                                </button>

                                                {' '}

                                                {/* EDIT */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(
                                                            `/quotations/${quotation.id}/edit`
                                                        )
                                                    }
                                                    style={{
                                                        ...actionButtonStyle,
                                                        backgroundColor:
                                                            '#f59e0b',
                                                    }}
                                                >
                                                    Edit
                                                </button>

                                                {' '}

                                                {/* DELETE */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(
                                                            quotation.id
                                                        )
                                                    }
                                                    disabled={
                                                        deletingId ===
                                                        quotation.id
                                                    }
                                                    style={{
                                                        ...actionButtonStyle,
                                                        backgroundColor:
                                                            deletingId ===
                                                                quotation.id
                                                                ? '#94a3b8'
                                                                : '#ef4444',
                                                        cursor:
                                                            deletingId ===
                                                                quotation.id
                                                                ? 'not-allowed'
                                                                : 'pointer',
                                                    }}
                                                >
                                                    {deletingId ===
                                                        quotation.id
                                                        ? 'Deleting...'
                                                        : 'Delete'}
                                                </button>

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            {/* ================================= */}
            {/* BOTTOM BUTTONS */}
            {/* ================================= */}

            <div
                style={{
                    marginTop: '20px',
                    display: 'flex',
                    gap: '10px',
                    flexWrap: 'wrap',
                }}
            >

                <button
                    type="button"
                    onClick={fetchQuotations}
                    disabled={loading}
                    style={{
                        backgroundColor:
                            '#475569',
                        color: 'white',
                        border: 'none',
                        padding: '11px 18px',
                        borderRadius: '7px',
                        cursor: loading
                            ? 'not-allowed'
                            : 'pointer',
                        fontWeight: '600',
                    }}
                >
                    {loading
                        ? 'Refreshing...'
                        : '↻ Refresh'}
                </button>

                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            '/create-quotation'
                        )
                    }
                    style={{
                        backgroundColor:
                            '#2563eb',
                        color: 'white',
                        border: 'none',
                        padding: '11px 18px',
                        borderRadius: '7px',
                        cursor: 'pointer',
                        fontWeight: '600',
                    }}
                >
                    + Create New Quotation
                </button>

            </div>

        </div>
    );
}

// ==========================================
// TABLE STYLES
// ==========================================

const thStyle = {
    padding: '15px 12px',
    textAlign: 'left',
    fontSize: '14px',
    color: '#334155',
    borderBottom: '2px solid #e2e8f0',
    whiteSpace: 'nowrap',
};

const tdStyle = {
    padding: '14px 12px',
    fontSize: '14px',
    color: '#475569',
    verticalAlign: 'middle',
};

const actionButtonStyle = {
    color: 'white',
    border: 'none',
    padding: '7px 11px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
};

export default ViewQuotations;
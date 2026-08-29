import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

function QuotationDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [quotation, setQuotation] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // ==========================================
    // FETCH QUOTATION DETAILS
    // ==========================================

    const fetchQuotationDetails = async () => {
        setLoading(true);
        setError('');

        try {
            // Check login session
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

            // Fetch quotation
            const {
                data: quotationData,
                error: quotationError,
            } = await supabase
                .from('quotations')
                .select('*')
                .eq('id', id)
                .single();

            if (quotationError) {
                throw quotationError;
            }

            // Fetch quotation items
            const {
                data: itemsData,
                error: itemsError,
            } = await supabase
                .from('quotation_items')
                .select('*')
                .eq('quotation_id', id)
                .order('id', {
                    ascending: true,
                });

            if (itemsError) {
                throw itemsError;
            }

            setQuotation(quotationData);
            setItems(itemsData || []);

        } catch (error) {
            console.error(
                'FETCH QUOTATION DETAILS ERROR:',
                error
            );

            setError(
                error.message ||
                'Failed to load quotation details.'
            );
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // LOAD QUOTATION
    // ==========================================

    useEffect(() => {
        fetchQuotationDetails();
    }, [id]);

    // ==========================================
    // PRINT / SAVE PDF
    // ==========================================

    const handlePrint = () => {
        window.print();
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <div style={pageStyle}>
                <div style={centerMessage}>
                    <div style={loadingIcon}>⏳</div>

                    <h2 style={messageTitle}>
                        Loading quotation...
                    </h2>

                    <p style={messageText}>
                        Please wait while we load the quotation.
                    </p>
                </div>
            </div>
        );
    }

    // ==========================================
    // ERROR
    // ==========================================

    if (error) {
        return (
            <div style={pageStyle}>
                <div style={centerMessage}>
                    <div style={errorIcon}>!</div>

                    <h2 style={messageTitle}>
                        Unable to load quotation
                    </h2>

                    <p style={messageText}>
                        {error}
                    </p>

                    <button
                        style={primaryButton}
                        onClick={() =>
                            navigate('/quotations')
                        }
                    >
                        Back to Quotations
                    </button>
                </div>
            </div>
        );
    }

    // ==========================================
    // NOT FOUND
    // ==========================================

    if (!quotation) {
        return (
            <div style={pageStyle}>
                <div style={centerMessage}>
                    <div style={errorIcon}>!</div>

                    <h2 style={messageTitle}>
                        Quotation not found
                    </h2>

                    <p style={messageText}>
                        The requested quotation could not be found.
                    </p>

                    <button
                        style={primaryButton}
                        onClick={() =>
                            navigate('/quotations')
                        }
                    >
                        Back to Quotations
                    </button>
                </div>
            </div>
        );
    }

    // ==========================================
    // TOTALS
    // ==========================================

    const subtotal = Number(
        quotation.subtotal || 0
    );

    const gst = Number(
        quotation.gst || 0
    );

    const total = Number(
        quotation.total || 0
    );

    // ==========================================
    // FORMAT CURRENCY
    // ==========================================

    const formatCurrency = (amount) => {
        return `₹${Number(amount || 0).toLocaleString(
            'en-IN',
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        )}`;
    };

    // ==========================================
    // PAGE
    // ==========================================

    return (
        <>
            {/* ================================= */}
            {/* PRINT STYLES */}
            {/* ================================= */}

            <style>
                {`
                    * {
                        box-sizing: border-box;
                    }

                    body {
                        margin: 0;
                        background: #f3f4f6;
                        font-family: Arial, Helvetica, sans-serif;
                    }

                    @media print {

                        @page {
                            size: A4;
                            margin: 12mm;
                        }

                        body {
                            background: #ffffff !important;
                        }

                        .no-print {
                            display: none !important;
                        }

                        .quotation-page {
                            width: 100% !important;
                            max-width: none !important;
                            margin: 0 !important;
                            padding: 0 !important;
                            box-shadow: none !important;
                            border: none !important;
                        }

                        .quotation-content {
                            padding: 0 !important;
                        }

                        .customer-card,
                        .items-card,
                        .summary-card {
                            box-shadow: none !important;
                        }

                        .items-table {
                            page-break-inside: auto;
                        }

                        .items-table tr {
                            page-break-inside: avoid;
                            page-break-after: auto;
                        }

                        .summary-section {
                            page-break-inside: avoid;
                        }

                        .quotation-footer {
                            page-break-inside: avoid;
                        }
                    }

                    @media screen and (max-width: 700px) {

                        .quotation-page {
                            margin: 15px !important;
                            border-radius: 10px !important;
                        }

                        .quotation-content {
                            padding: 20px !important;
                        }

                        .quotation-top {
                            flex-direction: column !important;
                            gap: 20px !important;
                        }

                        .quotation-meta {
                            text-align: left !important;
                        }

                        .customer-grid {
                            grid-template-columns: 1fr !important;
                        }

                        .items-table-wrapper {
                            overflow-x: auto;
                        }

                        .items-table {
                            min-width: 700px;
                        }

                        .summary-card {
                            width: 100% !important;
                        }
                    }
                `}
            </style>

            <div style={pageStyle}>

                {/* ================================= */}
                {/* ACTION BAR */}
                {/* ================================= */}

                <div
                    className="no-print"
                    style={actionBar}
                >
                    <div>
                        <button
                            style={secondaryButton}
                            onClick={() =>
                                navigate('/quotations')
                            }
                        >
                            ← Back to Quotations
                        </button>
                    </div>

                    <div style={actionGroup}>

                        <button
                            style={secondaryButton}
                            onClick={() =>
                                navigate(
                                    `/quotations/${id}/edit`
                                )
                            }
                        >
                            ✎ Edit
                        </button>

                        <button
                            style={primaryButton}
                            onClick={handlePrint}
                        >
                            🖨 Print / Save PDF
                        </button>

                    </div>
                </div>

                {/* ================================= */}
                {/* QUOTATION PAGE */}
                {/* ================================= */}

                <div
                    className="quotation-page"
                    style={quotationPage}
                >

                    <div
                        className="quotation-content"
                        style={quotationContent}
                    >

                        {/* ================================= */}
                        {/* HEADER */}
                        {/* ================================= */}

                        <div
                            className="quotation-top"
                            style={quotationTop}
                        >

                            <div>

                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        marginBottom: '8px',
                                    }}
                                >
                                    <div
                                        style={companyLogo}
                                    >
                                        Q
                                    </div>

                                    <div>
                                        <h1
                                            style={
                                                companyName
                                            }
                                        >
                                            Quotation
                                            Management
                                            System
                                        </h1>

                                        <p
                                            style={
                                                companySubtitle
                                            }
                                        >
                                            Professional
                                            Quotation
                                        </p>
                                    </div>
                                </div>

                            </div>

                            <div
                                className="quotation-meta"
                                style={quotationMeta}
                            >
                                <div
                                    style={quotationLabel}
                                >
                                    QUOTATION
                                </div>

                                <div
                                    style={
                                        quotationNumber
                                    }
                                >
                                    {
                                        quotation.quotation_number
                                    }
                                </div>

                                <div
                                    style={
                                        quotationDate
                                    }
                                >
                                    Date:{' '}
                                    {
                                        quotation.quotation_date
                                    }
                                </div>

                            </div>

                        </div>

                        {/* ================================= */}
                        {/* DIVIDER */}
                        {/* ================================= */}

                        <div
                            style={blueDivider}
                        />

                        {/* ================================= */}
                        {/* CUSTOMER + QUOTATION INFO */}
                        {/* ================================= */}

                        <div
                            className="customer-grid"
                            style={customerGrid}
                        >

                            {/* CUSTOMER */}
                            <div
                                className="customer-card"
                                style={customerCard}
                            >

                                <div
                                    style={
                                        sectionTitle
                                    }
                                >
                                    BILL TO
                                </div>

                                <h2
                                    style={
                                        customerName
                                    }
                                >
                                    {
                                        quotation.customer_name
                                    }
                                </h2>

                                {quotation.company_name && (
                                    <p
                                        style={
                                            customerDetail
                                        }
                                    >
                                        {
                                            quotation.company_name
                                        }
                                    </p>
                                )}

                                {quotation.email && (
                                    <p
                                        style={
                                            customerDetail
                                        }
                                    >
                                        ✉ {quotation.email}
                                    </p>
                                )}

                                {quotation.phone && (
                                    <p
                                        style={
                                            customerDetail
                                        }
                                    >
                                        ☎ {quotation.phone}
                                    </p>
                                )}

                            </div>

                            {/* QUOTATION INFO */}
                            <div
                                className="customer-card"
                                style={customerCard}
                            >

                                <div
                                    style={
                                        sectionTitle
                                    }
                                >
                                    QUOTATION DETAILS
                                </div>

                                <div
                                    style={infoRow}
                                >
                                    <span
                                        style={
                                            infoLabel
                                        }
                                    >
                                        Quotation No.
                                    </span>

                                    <strong>
                                        {
                                            quotation.quotation_number
                                        }
                                    </strong>
                                </div>

                                <div
                                    style={infoRow}
                                >
                                    <span
                                        style={
                                            infoLabel
                                        }
                                    >
                                        Issue Date
                                    </span>

                                    <strong>
                                        {
                                            quotation.quotation_date
                                        }
                                    </strong>
                                </div>

                                <div
                                    style={infoRow}
                                >
                                    <span
                                        style={
                                            infoLabel
                                        }
                                    >
                                        Valid Until
                                    </span>

                                    <strong>
                                        {
                                            quotation.valid_until ||
                                            'N/A'
                                        }
                                    </strong>
                                </div>

                            </div>

                        </div>

                        {/* ================================= */}
                        {/* PRODUCTS / SERVICES */}
                        {/* ================================= */}

                        <div
                            className="items-card"
                            style={itemsCard}
                        >

                            <div
                                style={
                                    sectionHeadingWrapper
                                }
                            >
                                <h2
                                    style={
                                        sectionHeading
                                    }
                                >
                                    Products / Services
                                </h2>

                                <span
                                    style={
                                        itemCount
                                    }
                                >
                                    {items.length}{' '}
                                    {items.length === 1
                                        ? 'Item'
                                        : 'Items'}
                                </span>
                            </div>

                            <div
                                className="items-table-wrapper"
                            >

                                <table
                                    className="items-table"
                                    style={itemsTable}
                                >

                                    <thead>
                                        <tr>

                                            <th
                                                style={
                                                    tableHeader
                                                }
                                            >
                                                #
                                            </th>

                                            <th
                                                style={{
                                                    ...tableHeader,
                                                    textAlign:
                                                        'left',
                                                }}
                                            >
                                                Item
                                            </th>

                                            <th
                                                style={{
                                                    ...tableHeader,
                                                    textAlign:
                                                        'left',
                                                }}
                                            >
                                                Description
                                            </th>

                                            <th
                                                style={
                                                    tableHeader
                                                }
                                            >
                                                Qty
                                            </th>

                                            <th
                                                style={{
                                                    ...tableHeader,
                                                    textAlign:
                                                        'right',
                                                }}
                                            >
                                                Unit Price
                                            </th>

                                            <th
                                                style={{
                                                    ...tableHeader,
                                                    textAlign:
                                                        'right',
                                                }}
                                            >
                                                Amount
                                            </th>

                                        </tr>
                                    </thead>

                                    <tbody>

                                        {items.length > 0 ? (
                                            items.map(
                                                (
                                                    item,
                                                    index
                                                ) => (
                                                    <tr
                                                        key={
                                                            item.id ||
                                                            index
                                                        }
                                                    >

                                                        <td
                                                            style={
                                                                tableCellCenter
                                                            }
                                                        >
                                                            {
                                                                index +
                                                                1
                                                            }
                                                        </td>

                                                        <td
                                                            style={
                                                                tableCell
                                                            }
                                                        >
                                                            <strong>
                                                                {
                                                                    item.item_name
                                                                }
                                                            </strong>
                                                        </td>

                                                        <td
                                                            style={
                                                                descriptionCell
                                                            }
                                                        >
                                                            {
                                                                item.description ||
                                                                '—'
                                                            }
                                                        </td>

                                                        <td
                                                            style={
                                                                tableCellCenter
                                                            }
                                                        >
                                                            {
                                                                item.quantity
                                                            }
                                                        </td>

                                                        <td
                                                            style={
                                                                tableCellRight
                                                            }
                                                        >
                                                            {formatCurrency(
                                                                item.unit_price
                                                            )}
                                                        </td>

                                                        <td
                                                            style={
                                                                tableCellRightStrong
                                                            }
                                                        >
                                                            {formatCurrency(
                                                                item.line_total
                                                            )}
                                                        </td>

                                                    </tr>
                                                )
                                            )
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="6"
                                                    style={{
                                                        padding:
                                                            '30px',
                                                        textAlign:
                                                            'center',
                                                        color:
                                                            '#6b7280',
                                                    }}
                                                >
                                                    No items found.
                                                </td>
                                            </tr>
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                        {/* ================================= */}
                        {/* SUMMARY */}
                        {/* ================================= */}

                        <div
                            className="summary-section"
                            style={summarySection}
                        >

                            <div
                                style={
                                    notesBox
                                }
                            >
                                <h3
                                    style={
                                        notesTitle
                                    }
                                >
                                    Thank You
                                </h3>

                                <p
                                    style={
                                        notesText
                                    }
                                >
                                    Thank you for considering
                                    our services. We look
                                    forward to working with you.
                                </p>
                            </div>

                            <div
                                className="summary-card"
                                style={summaryCard}
                            >

                                <div
                                    style={summaryRow}
                                >
                                    <span>
                                        Subtotal
                                    </span>

                                    <strong>
                                        {formatCurrency(
                                            subtotal
                                        )}
                                    </strong>
                                </div>

                                <div
                                    style={summaryRow}
                                >
                                    <span>
                                        GST (18%)
                                    </span>

                                    <strong>
                                        {formatCurrency(
                                            gst
                                        )}
                                    </strong>
                                </div>

                                <div
                                    style={summaryDivider}
                                />

                                <div
                                    style={
                                        grandTotalRow
                                    }
                                >
                                    <span>
                                        Grand Total
                                    </span>

                                    <strong>
                                        {formatCurrency(
                                            total
                                        )}
                                    </strong>
                                </div>

                            </div>

                        </div>

                        {/* ================================= */}
                        {/* FOOTER */}
                        {/* ================================= */}

                        <div
                            className="quotation-footer"
                            style={quotationFooter}
                        >

                            <div
                                style={
                                    footerLine
                                }
                            />

                            <p
                                style={
                                    footerMain
                                }
                            >
                                Thank you for your business!
                            </p>

                            <p
                                style={
                                    footerSub
                                }
                            >
                                This quotation is
                                system-generated.
                            </p>

                        </div>

                    </div>

                </div>

            </div>
        </>
    );
}

// ==========================================
// PAGE STYLES
// ==========================================

const pageStyle = {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    fontFamily:
        'Arial, Helvetica, sans-serif',
    paddingBottom: '50px',
};

// ==========================================
// ACTION BAR
// ==========================================

const actionBar = {
    maxWidth: '950px',
    margin: '0 auto',
    padding: '25px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap',
};

const actionGroup = {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
};

// ==========================================
// QUOTATION PAGE
// ==========================================

const quotationPage = {
    maxWidth: '950px',
    margin: '0 auto',
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    boxShadow:
        '0 8px 30px rgba(0, 0, 0, 0.08)',
    border:
        '1px solid #e5e7eb',
};

const quotationContent = {
    padding: '45px',
};

// ==========================================
// HEADER
// ==========================================

const quotationTop = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '30px',
};

const companyLogo = {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    fontWeight: '700',
};

const companyName = {
    margin: 0,
    fontSize: '21px',
    color: '#111827',
};

const companySubtitle = {
    margin: '3px 0 0 0',
    fontSize: '12px',
    color: '#6b7280',
};

const quotationMeta = {
    textAlign: 'right',
};

const quotationLabel = {
    fontSize: '12px',
    fontWeight: '700',
    color: '#6b7280',
    letterSpacing: '1.5px',
};

const quotationNumber = {
    marginTop: '5px',
    fontSize: '22px',
    fontWeight: '700',
    color: '#2563eb',
};

const quotationDate = {
    marginTop: '7px',
    fontSize: '13px',
    color: '#6b7280',
};

const blueDivider = {
    height: '3px',
    backgroundColor: '#2563eb',
    margin:
        '25px 0 28px 0',
    borderRadius: '3px',
};

// ==========================================
// CUSTOMER SECTION
// ==========================================

const customerGrid = {
    display: 'grid',
    gridTemplateColumns:
        'repeat(2, minmax(0, 1fr))',
    gap: '20px',
    marginBottom: '30px',
};

const customerCard = {
    padding: '22px',
    backgroundColor: '#f8fafc',
    border:
        '1px solid #e5e7eb',
    borderRadius: '10px',
};

const sectionTitle = {
    fontSize: '11px',
    fontWeight: '700',
    color: '#2563eb',
    letterSpacing: '1.2px',
    marginBottom: '12px',
};

const customerName = {
    margin: '0 0 8px 0',
    fontSize: '18px',
    color: '#111827',
};

const customerDetail = {
    margin: '5px 0',
    fontSize: '13px',
    color: '#4b5563',
};

const infoRow = {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '20px',
    padding:
        '8px 0',
    borderBottom:
        '1px solid #e5e7eb',
    fontSize: '13px',
    color: '#111827',
};

const infoLabel = {
    color: '#6b7280',
};

// ==========================================
// ITEMS
// ==========================================

const itemsCard = {
    marginBottom: '30px',
};

const sectionHeadingWrapper = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
};

const sectionHeading = {
    margin: 0,
    fontSize: '18px',
    color: '#111827',
};

const itemCount = {
    fontSize: '12px',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    padding: '6px 10px',
    borderRadius: '20px',
};

const itemsTable = {
    width: '100%',
    borderCollapse: 'collapse',
    border:
        '1px solid #e5e7eb',
};

const tableHeader = {
    padding: '12px 10px',
    backgroundColor: '#f8fafc',
    borderBottom:
        '1px solid #d1d5db',
    fontSize: '11px',
    color: '#4b5563',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    textAlign: 'center',
};

const tableCell = {
    padding: '13px 10px',
    borderBottom:
        '1px solid #e5e7eb',
    fontSize: '13px',
    color: '#111827',
};

const descriptionCell = {
    padding: '13px 10px',
    borderBottom:
        '1px solid #e5e7eb',
    fontSize: '13px',
    color: '#6b7280',
};

const tableCellCenter = {
    ...tableCell,
    textAlign: 'center',
};

const tableCellRight = {
    ...tableCell,
    textAlign: 'right',
};

const tableCellRightStrong = {
    ...tableCellRight,
    fontWeight: '700',
};

// ==========================================
// SUMMARY
// ==========================================

const summarySection = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '30px',
    marginTop: '10px',
};

const notesBox = {
    maxWidth: '400px',
};

const notesTitle = {
    margin: '0 0 7px 0',
    fontSize: '14px',
    color: '#111827',
};

const notesText = {
    margin: 0,
    fontSize: '12px',
    lineHeight: '1.6',
    color: '#6b7280',
};

const summaryCard = {
    width: '330px',
    padding: '20px',
    backgroundColor: '#f8fafc',
    border:
        '1px solid #e5e7eb',
    borderRadius: '10px',
};

const summaryRow = {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '7px 0',
    fontSize: '14px',
    color: '#4b5563',
};

const summaryDivider = {
    borderTop:
        '1px solid #d1d5db',
    margin:
        '10px 0',
};

const grandTotalRow = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '17px',
    color: '#111827',
};

// ==========================================
// FOOTER
// ==========================================

const quotationFooter = {
    marginTop: '55px',
    textAlign: 'center',
};

const footerLine = {
    height: '1px',
    backgroundColor: '#e5e7eb',
    marginBottom: '20px',
};

const footerMain = {
    margin: 0,
    fontSize: '13px',
    fontWeight: '600',
    color: '#374151',
};

const footerSub = {
    margin: '6px 0 0 0',
    fontSize: '11px',
    color: '#9ca3af',
};

// ==========================================
// BUTTONS
// ==========================================

const primaryButton = {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '11px 18px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
};

const secondaryButton = {
    backgroundColor: '#ffffff',
    color: '#374151',
    border:
        '1px solid #d1d5db',
    borderRadius: '8px',
    padding: '10px 17px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
};

// ==========================================
// MESSAGE STYLES
// ==========================================

const centerMessage = {
    maxWidth: '500px',
    margin: '100px auto',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '40px',
    textAlign: 'center',
    boxShadow:
        '0 5px 20px rgba(0, 0, 0, 0.08)',
};

const loadingIcon = {
    fontSize: '35px',
    marginBottom: '15px',
};

const errorIcon = {
    width: '40px',
    height: '40px',
    margin: '0 auto 15px auto',
    borderRadius: '50%',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '22px',
    fontWeight: '700',
};

const messageTitle = {
    margin: '0 0 8px 0',
    fontSize: '20px',
    color: '#111827',
};

const messageText = {
    margin: '0 0 20px 0',
    color: '#6b7280',
    fontSize: '14px',
};

export default QuotationDetails;
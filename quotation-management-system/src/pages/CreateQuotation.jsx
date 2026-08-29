import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

function CreateQuotation() {
    const navigate = useNavigate();

    const [customer, setCustomer] = useState({
        customer_name: '',
        company_name: '',
        email: '',
        phone: '',
        quotation_date: '',
        valid_until: '',
    });

    const [items, setItems] = useState([
        {
            item_name: '',
            description: '',
            quantity: 1,
            unit_price: 0,
            line_total: 0,
        },
    ]);

    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // ==========================================
    // CUSTOMER DETAILS CHANGE
    // ==========================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setCustomer((previous) => ({
            ...previous,
            [name]: value,
        }));

        setSaveError('');
        setSuccessMessage('');
    };

    // ==========================================
    // ITEM CHANGE
    // ==========================================

    const handleItemChange = (index, e) => {
        const { name, value } = e.target;

        setItems((previousItems) =>
            previousItems.map((item, itemIndex) => {
                if (itemIndex !== index) {
                    return item;
                }

                const updatedItem = {
                    ...item,
                    [name]: value,
                };

                const quantity =
                    Number(updatedItem.quantity) || 0;

                const unitPrice =
                    Number(updatedItem.unit_price) || 0;

                updatedItem.line_total =
                    quantity * unitPrice;

                return updatedItem;
            })
        );

        setSaveError('');
        setSuccessMessage('');
    };

    // ==========================================
    // ADD ITEM
    // ==========================================

    const addItem = () => {
        setItems((previousItems) => [
            ...previousItems,
            {
                item_name: '',
                description: '',
                quantity: 1,
                unit_price: 0,
                line_total: 0,
            },
        ]);
    };

    // ==========================================
    // REMOVE ITEM
    // ==========================================

    const removeItem = (index) => {
        if (items.length === 1) {
            return;
        }

        setItems((previousItems) =>
            previousItems.filter(
                (_, itemIndex) => itemIndex !== index
            )
        );
    };

    // ==========================================
    // CALCULATE TOTALS
    // ==========================================

    const subtotal = items.reduce(
        (sum, item) =>
            sum + Number(item.line_total || 0),
        0
    );

    const gst = subtotal * 0.18;

    const total = subtotal + gst;

    // ==========================================
    // SAVE QUOTATION
    // ==========================================

    const handleSaveQuotation = async (e) => {
        e.preventDefault();

        setSaving(true);
        setSaveError('');
        setSuccessMessage('');

        try {
            // ======================================
            // CHECK SESSION
            // ======================================

            const {
                data: sessionData,
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError) {
                throw sessionError;
            }

            if (!sessionData.session) {
                throw new Error(
                    'Your session has expired. Please login again.'
                );
            }

            const user = sessionData.session.user;

            console.log(
                'QUOTATION USER:',
                user
            );

            // ======================================
            // VALIDATE ITEMS
            // ======================================

            const invalidItem = items.some(
                (item) =>
                    !item.item_name.trim() ||
                    Number(item.quantity) <= 0 ||
                    Number(item.unit_price) < 0
            );

            if (invalidItem) {
                throw new Error(
                    'Please enter valid details for all products/services.'
                );
            }

            // ======================================
            // GENERATE QUOTATION NUMBER
            // ======================================

            const quotationNumber =
                `Q-${Date.now()}`;

            // ======================================
            // INSERT QUOTATION
            // ======================================

            const {
                data: quotation,
                error: quotationError,
            } = await supabase
                .from('quotations')
                .insert([
                    {
                        quotation_number:
                            quotationNumber,

                        customer_name:
                            customer.customer_name,

                        company_name:
                            customer.company_name,

                        email:
                            customer.email,

                        phone:
                            customer.phone,

                        quotation_date:
                            customer.quotation_date,

                        valid_until:
                            customer.valid_until,

                        subtotal:
                            subtotal,

                        gst:
                            gst,

                        total:
                            total,
                    },
                ])
                .select()
                .single();

            if (quotationError) {
                console.error(
                    'QUOTATION INSERT ERROR:',
                    quotationError
                );

                throw quotationError;
            }

            console.log(
                'QUOTATION CREATED:',
                quotation
            );

            // ======================================
            // PREPARE ITEMS
            // ======================================

            const quotationItems =
                items.map((item) => ({
                    quotation_id:
                        quotation.id,

                    item_name:
                        item.item_name,

                    description:
                        item.description,

                    quantity:
                        Number(item.quantity),

                    unit_price:
                        Number(item.unit_price),

                    line_total:
                        Number(item.line_total),
                }));

            // ======================================
            // INSERT ITEMS
            // ======================================

            const {
                error: itemsError,
            } = await supabase
                .from('quotation_items')
                .insert(
                    quotationItems
                );

            if (itemsError) {
                console.error(
                    'QUOTATION ITEMS ERROR:',
                    itemsError
                );

                throw itemsError;
            }

            // ======================================
            // SUCCESS
            // ======================================

            setSuccessMessage(
                `Quotation ${quotationNumber} saved successfully!`
            );

            // Clear form
            setCustomer({
                customer_name: '',
                company_name: '',
                email: '',
                phone: '',
                quotation_date: '',
                valid_until: '',
            });

            setItems([
                {
                    item_name: '',
                    description: '',
                    quantity: 1,
                    unit_price: 0,
                    line_total: 0,
                },
            ]);

        } catch (error) {
            console.error(
                'ERROR SAVING QUOTATION:',
                error
            );

            setSaveError(
                error.message ||
                'Failed to save quotation.'
            );
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // STYLES
    // ==========================================

    const pageStyle = {
        minHeight: '100vh',
        backgroundColor: '#f5f7fb',
        fontFamily:
            'Arial, Helvetica, sans-serif',
        paddingBottom: '50px',
    };

    const headerStyle = {
        backgroundColor: '#ffffff',
        borderBottom:
            '1px solid #e5e7eb',
        padding: '18px 35px',
        display: 'flex',
        justifyContent:
            'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 10,
    };

    const cardStyle = {
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '25px',
        marginBottom: '25px',
        boxShadow:
            '0 2px 10px rgba(0, 0, 0, 0.06)',
        border:
            '1px solid #e5e7eb',
    };

    const inputStyle = {
        width: '100%',
        boxSizing: 'border-box',
        padding: '11px 13px',
        marginTop: '7px',
        border:
            '1px solid #d1d5db',
        borderRadius: '7px',
        fontSize: '14px',
        outline: 'none',
        backgroundColor: '#ffffff',
    };

    const primaryButton = {
        backgroundColor: '#2563eb',
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        padding: '12px 22px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
    };

    const secondaryButton = {
        backgroundColor: '#ffffff',
        color: '#374151',
        border:
            '1px solid #d1d5db',
        borderRadius: '8px',
        padding: '11px 20px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
    };

    const dangerButton = {
        backgroundColor: '#ffffff',
        color: '#dc2626',
        border:
            '1px solid #fca5a5',
        borderRadius: '7px',
        padding: '8px 14px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
    };

    // ==========================================
    // PAGE
    // ==========================================

    return (
        <div style={pageStyle}>

            {/* ================================= */}
            {/* HEADER */}
            {/* ================================= */}

            <header style={headerStyle}>

                <div
                    style={{
                        fontSize: '21px',
                        fontWeight: '700',
                        color: '#1f2937',
                    }}
                >
                    Quotation Management System
                </div>

                <button
                    style={secondaryButton}
                    onClick={() =>
                        navigate('/dashboard')
                    }
                >
                    Dashboard
                </button>

            </header>

            {/* ================================= */}
            {/* CONTENT */}
            {/* ================================= */}

            <main
                style={{
                    maxWidth: '1050px',
                    margin: '0 auto',
                    padding: '35px 25px',
                }}
            >

                {/* PAGE TITLE */}

                <div
                    style={{
                        marginBottom: '25px',
                    }}
                >
                    <h1
                        style={{
                            margin: '0 0 7px 0',
                            fontSize: '30px',
                            color: '#111827',
                        }}
                    >
                        Create Quotation
                    </h1>

                    <p
                        style={{
                            margin: 0,
                            color: '#6b7280',
                            fontSize: '14px',
                        }}
                    >
                        Enter customer and product
                        details to create a quotation.
                    </p>
                </div>

                {/* ================================= */}
                {/* SUCCESS MESSAGE */}
                {/* ================================= */}

                {successMessage && (
                    <div
                        style={{
                            backgroundColor: '#ecfdf5',
                            border:
                                '1px solid #a7f3d0',
                            color: '#047857',
                            padding: '14px 16px',
                            borderRadius: '8px',
                            marginBottom: '20px',
                            fontSize: '14px',
                            fontWeight: '600',
                        }}
                    >
                        ✓ {successMessage}
                    </div>
                )}

                {/* ================================= */}
                {/* ERROR MESSAGE */}
                {/* ================================= */}

                {saveError && (
                    <div
                        style={{
                            backgroundColor: '#fef2f2',
                            border:
                                '1px solid #fecaca',
                            color: '#b91c1c',
                            padding: '14px 16px',
                            borderRadius: '8px',
                            marginBottom: '20px',
                            fontSize: '14px',
                        }}
                    >
                        <strong>
                            Error:
                        </strong>{' '}
                        {saveError}
                    </div>
                )}

                <form
                    onSubmit={
                        handleSaveQuotation
                    }
                >

                    {/* ================================= */}
                    {/* CUSTOMER DETAILS */}
                    {/* ================================= */}

                    <div style={cardStyle}>

                        <div
                            style={{
                                marginBottom:
                                    '20px',
                            }}
                        >
                            <h2
                                style={{
                                    margin:
                                        '0 0 5px 0',
                                    fontSize:
                                        '20px',
                                    color:
                                        '#111827',
                                }}
                            >
                                Customer Details
                            </h2>

                            <p
                                style={{
                                    margin: 0,
                                    color:
                                        '#6b7280',
                                    fontSize:
                                        '13px',
                                }}
                            >
                                Enter the customer
                                information for
                                this quotation.
                            </p>
                        </div>

                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns:
                                    'repeat(auto-fit, minmax(280px, 1fr))',
                                gap: '20px',
                            }}
                        >

                            {/* Customer Name */}

                            <div>
                                <label
                                    style={{
                                        fontSize:
                                            '14px',
                                        fontWeight:
                                            '600',
                                        color:
                                            '#374151',
                                    }}
                                >
                                    Customer Name *
                                </label>

                                <input
                                    type="text"
                                    name="customer_name"
                                    value={
                                        customer.customer_name
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Enter customer name"
                                    style={
                                        inputStyle
                                    }
                                    required
                                />
                            </div>

                            {/* Company Name */}

                            <div>
                                <label
                                    style={{
                                        fontSize:
                                            '14px',
                                        fontWeight:
                                            '600',
                                        color:
                                            '#374151',
                                    }}
                                >
                                    Company Name
                                </label>

                                <input
                                    type="text"
                                    name="company_name"
                                    value={
                                        customer.company_name
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Enter company name"
                                    style={
                                        inputStyle
                                    }
                                />
                            </div>

                            {/* Email */}

                            <div>
                                <label
                                    style={{
                                        fontSize:
                                            '14px',
                                        fontWeight:
                                            '600',
                                        color:
                                            '#374151',
                                    }}
                                >
                                    Email
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={
                                        customer.email
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="customer@example.com"
                                    style={
                                        inputStyle
                                    }
                                />
                            </div>

                            {/* Phone */}

                            <div>
                                <label
                                    style={{
                                        fontSize:
                                            '14px',
                                        fontWeight:
                                            '600',
                                        color:
                                            '#374151',
                                    }}
                                >
                                    Phone
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    value={
                                        customer.phone
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Enter phone number"
                                    style={
                                        inputStyle
                                    }
                                />
                            </div>

                            {/* Quotation Date */}

                            <div>
                                <label
                                    style={{
                                        fontSize:
                                            '14px',
                                        fontWeight:
                                            '600',
                                        color:
                                            '#374151',
                                    }}
                                >
                                    Quotation Date *
                                </label>

                                <input
                                    type="date"
                                    name="quotation_date"
                                    value={
                                        customer.quotation_date
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    style={
                                        inputStyle
                                    }
                                    required
                                />
                            </div>

                            {/* Valid Until */}

                            <div>
                                <label
                                    style={{
                                        fontSize:
                                            '14px',
                                        fontWeight:
                                            '600',
                                        color:
                                            '#374151',
                                    }}
                                >
                                    Valid Until
                                </label>

                                <input
                                    type="date"
                                    name="valid_until"
                                    value={
                                        customer.valid_until
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    style={
                                        inputStyle
                                    }
                                />
                            </div>

                        </div>

                    </div>

                    {/* ================================= */}
                    {/* PRODUCTS / SERVICES */}
                    {/* ================================= */}

                    <div style={cardStyle}>

                        <div
                            style={{
                                display: 'flex',
                                justifyContent:
                                    'space-between',
                                alignItems:
                                    'center',
                                gap: '15px',
                                marginBottom:
                                    '20px',
                            }}
                        >
                            <div>
                                <h2
                                    style={{
                                        margin:
                                            '0 0 5px 0',
                                        fontSize:
                                            '20px',
                                        color:
                                            '#111827',
                                    }}
                                >
                                    Products / Services
                                </h2>

                                <p
                                    style={{
                                        margin: 0,
                                        color:
                                            '#6b7280',
                                        fontSize:
                                            '13px',
                                    }}
                                >
                                    Add products or
                                    services to the
                                    quotation.
                                </p>
                            </div>

                            <button
                                type="button"
                                style={
                                    primaryButton
                                }
                                onClick={
                                    addItem
                                }
                            >
                                + Add Product
                            </button>
                        </div>

                        {/* ITEMS */}

                        {items.map(
                            (item, index) => (
                                <div
                                    key={index}
                                    style={{
                                        border:
                                            '1px solid #e5e7eb',
                                        borderRadius:
                                            '10px',
                                        padding:
                                            '20px',
                                        marginBottom:
                                            '18px',
                                        backgroundColor:
                                            '#fafafa',
                                    }}
                                >

                                    {/* Item Header */}

                                    <div
                                        style={{
                                            display:
                                                'flex',
                                            justifyContent:
                                                'space-between',
                                            alignItems:
                                                'center',
                                            marginBottom:
                                                '18px',
                                        }}
                                    >
                                        <h3
                                            style={{
                                                margin: 0,
                                                fontSize:
                                                    '16px',
                                                color:
                                                    '#1f2937',
                                            }}
                                        >
                                            Item {index + 1}
                                        </h3>

                                        {items.length >
                                            1 && (
                                                <button
                                                    type="button"
                                                    style={
                                                        dangerButton
                                                    }
                                                    onClick={() =>
                                                        removeItem(
                                                            index
                                                        )
                                                    }
                                                >
                                                    Remove
                                                </button>
                                            )}
                                    </div>

                                    <div
                                        style={{
                                            display:
                                                'grid',
                                            gridTemplateColumns:
                                                'repeat(auto-fit, minmax(200px, 1fr))',
                                            gap: '18px',
                                        }}
                                    >

                                        {/* Item Name */}

                                        <div
                                            style={{
                                                gridColumn:
                                                    'span 2',
                                            }}
                                        >
                                            <label
                                                style={{
                                                    fontSize:
                                                        '14px',
                                                    fontWeight:
                                                        '600',
                                                    color:
                                                        '#374151',
                                                }}
                                            >
                                                Item Name *
                                            </label>

                                            <input
                                                type="text"
                                                name="item_name"
                                                value={
                                                    item.item_name
                                                }
                                                onChange={(
                                                    e
                                                ) =>
                                                    handleItemChange(
                                                        index,
                                                        e
                                                    )
                                                }
                                                placeholder="Product or service name"
                                                style={
                                                    inputStyle
                                                }
                                                required
                                            />
                                        </div>

                                        {/* Description */}

                                        <div
                                            style={{
                                                gridColumn:
                                                    'span 2',
                                            }}
                                        >
                                            <label
                                                style={{
                                                    fontSize:
                                                        '14px',
                                                    fontWeight:
                                                        '600',
                                                    color:
                                                        '#374151',
                                                }}
                                            >
                                                Description
                                            </label>

                                            <input
                                                type="text"
                                                name="description"
                                                value={
                                                    item.description
                                                }
                                                onChange={(
                                                    e
                                                ) =>
                                                    handleItemChange(
                                                        index,
                                                        e
                                                    )
                                                }
                                                placeholder="Brief description"
                                                style={
                                                    inputStyle
                                                }
                                            />
                                        </div>

                                        {/* Quantity */}

                                        <div>
                                            <label
                                                style={{
                                                    fontSize:
                                                        '14px',
                                                    fontWeight:
                                                        '600',
                                                    color:
                                                        '#374151',
                                                }}
                                            >
                                                Quantity *
                                            </label>

                                            <input
                                                type="number"
                                                name="quantity"
                                                min="1"
                                                value={
                                                    item.quantity
                                                }
                                                onChange={(
                                                    e
                                                ) =>
                                                    handleItemChange(
                                                        index,
                                                        e
                                                    )
                                                }
                                                style={
                                                    inputStyle
                                                }
                                                required
                                            />
                                        </div>

                                        {/* Unit Price */}

                                        <div>
                                            <label
                                                style={{
                                                    fontSize:
                                                        '14px',
                                                    fontWeight:
                                                        '600',
                                                    color:
                                                        '#374151',
                                                }}
                                            >
                                                Unit Price *
                                            </label>

                                            <input
                                                type="number"
                                                name="unit_price"
                                                min="0"
                                                step="0.01"
                                                value={
                                                    item.unit_price
                                                }
                                                onChange={(
                                                    e
                                                ) =>
                                                    handleItemChange(
                                                        index,
                                                        e
                                                    )
                                                }
                                                placeholder="0.00"
                                                style={
                                                    inputStyle
                                                }
                                                required
                                            />
                                        </div>

                                        {/* Line Total */}

                                        <div>
                                            <label
                                                style={{
                                                    fontSize:
                                                        '14px',
                                                    fontWeight:
                                                        '600',
                                                    color:
                                                        '#374151',
                                                }}
                                            >
                                                Line Total
                                            </label>

                                            <div
                                                style={{
                                                    marginTop:
                                                        '7px',
                                                    padding:
                                                        '11px 13px',
                                                    borderRadius:
                                                        '7px',
                                                    backgroundColor:
                                                        '#eef2ff',
                                                    color:
                                                        '#1e40af',
                                                    fontWeight:
                                                        '700',
                                                    fontSize:
                                                        '14px',
                                                    minHeight:
                                                        '18px',
                                                }}
                                            >
                                                ₹
                                                {Number(
                                                    item.line_total ||
                                                    0
                                                ).toFixed(
                                                    2
                                                )}
                                            </div>
                                        </div>

                                    </div>

                                </div>
                            )
                        )}

                    </div>

                    {/* ================================= */}
                    {/* QUOTATION SUMMARY */}
                    {/* ================================= */}

                    <div
                        style={{
                            ...cardStyle,
                            maxWidth: '450px',
                            marginLeft: 'auto',
                        }}
                    >

                        <h2
                            style={{
                                margin:
                                    '0 0 20px 0',
                                fontSize: '20px',
                                color:
                                    '#111827',
                            }}
                        >
                            Quotation Summary
                        </h2>

                        <div
                            style={{
                                display: 'flex',
                                justifyContent:
                                    'space-between',
                                padding:
                                    '10px 0',
                                color: '#4b5563',
                            }}
                        >
                            <span>
                                Subtotal
                            </span>

                            <strong>
                                ₹
                                {subtotal.toFixed(
                                    2
                                )}
                            </strong>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                justifyContent:
                                    'space-between',
                                padding:
                                    '10px 0',
                                color: '#4b5563',
                            }}
                        >
                            <span>
                                GST (18%)
                            </span>

                            <strong>
                                ₹
                                {gst.toFixed(
                                    2
                                )}
                            </strong>
                        </div>

                        <div
                            style={{
                                borderTop:
                                    '2px solid #e5e7eb',
                                marginTop:
                                    '8px',
                                paddingTop:
                                    '15px',
                                display: 'flex',
                                justifyContent:
                                    'space-between',
                                fontSize: '19px',
                                color:
                                    '#111827',
                            }}
                        >
                            <strong>
                                Grand Total
                            </strong>

                            <strong
                                style={{
                                    color:
                                        '#2563eb',
                                }}
                            >
                                ₹
                                {total.toFixed(
                                    2
                                )}
                            </strong>
                        </div>

                    </div>

                    {/* ================================= */}
                    {/* FORM BUTTONS */}
                    {/* ================================= */}

                    <div
                        style={{
                            display: 'flex',
                            justifyContent:
                                'flex-end',
                            gap: '12px',
                            flexWrap: 'wrap',
                            marginTop: '10px',
                        }}
                    >

                        <button
                            type="button"
                            style={
                                secondaryButton
                            }
                            onClick={() =>
                                navigate(
                                    '/quotations'
                                )
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            style={{
                                ...primaryButton,
                                opacity:
                                    saving
                                        ? 0.7
                                        : 1,
                            }}
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving Quotation...'
                                : 'Save Quotation'}
                        </button>

                    </div>

                </form>

            </main>

        </div>
    );
}

export default CreateQuotation;
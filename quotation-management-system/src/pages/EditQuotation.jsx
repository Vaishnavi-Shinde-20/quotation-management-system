import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

function EditQuotation() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [customer, setCustomer] = useState({
        customer_name: '',
        company_name: '',
        email: '',
        phone: '',
        quotation_date: '',
        valid_until: '',
    });

    const [items, setItems] = useState([]);
    const [quotationNumber, setQuotationNumber] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // ==========================================
    // FETCH QUOTATION
    // ==========================================

    const fetchQuotation = async () => {
        setLoading(true);
        setError('');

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

            const {
                data: quotation,
                error: quotationError,
            } = await supabase
                .from('quotations')
                .select('*')
                .eq('id', id)
                .single();

            if (quotationError) {
                throw quotationError;
            }

            setQuotationNumber(
                quotation.quotation_number || ''
            );

            setCustomer({
                customer_name:
                    quotation.customer_name || '',
                company_name:
                    quotation.company_name || '',
                email:
                    quotation.email || '',
                phone:
                    quotation.phone || '',
                quotation_date:
                    quotation.quotation_date || '',
                valid_until:
                    quotation.valid_until || '',
            });

            const {
                data: quotationItems,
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

            if (
                !quotationItems ||
                quotationItems.length === 0
            ) {
                setItems([
                    {
                        item_name: '',
                        description: '',
                        quantity: 1,
                        unit_price: 0,
                        line_total: 0,
                    },
                ]);
            } else {
                setItems(
                    quotationItems.map((item) => ({
                        item_name:
                            item.item_name || '',
                        description:
                            item.description || '',
                        quantity:
                            Number(item.quantity) || 1,
                        unit_price:
                            Number(item.unit_price) || 0,
                        line_total:
                            Number(item.line_total) || 0,
                    }))
                );
            }
        } catch (error) {
            console.error(
                'FETCH EDIT QUOTATION ERROR:',
                error
            );

            setError(
                error.message ||
                'Failed to load quotation.'
            );
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // LOAD QUOTATION
    // ==========================================

    useEffect(() => {
        fetchQuotation();
    }, [id]);

    // ==========================================
    // CUSTOMER CHANGE
    // ==========================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setCustomer((previousCustomer) => ({
            ...previousCustomer,
            [name]: value,
        }));

        setError('');
        setSuccessMessage('');
    };

    // ==========================================
    // ITEM CHANGE
    // ==========================================

    const handleItemChange = (index, e) => {
        const { name, value } = e.target;

        setItems((previousItems) => {
            const updatedItems = [...previousItems];

            updatedItems[index] = {
                ...updatedItems[index],
                [name]: value,
            };

            const quantity =
                Number(updatedItems[index].quantity) || 0;

            const unitPrice =
                Number(updatedItems[index].unit_price) || 0;

            updatedItems[index].line_total =
                quantity * unitPrice;

            return updatedItems;
        });

        setError('');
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
            setError(
                'At least one product/service is required.'
            );
            return;
        }

        setItems((previousItems) =>
            previousItems.filter(
                (_, itemIndex) =>
                    itemIndex !== index
            )
        );

        setError('');
    };

    // ==========================================
    // CALCULATE TOTALS
    // ==========================================

    const subtotal = items.reduce(
        (sum, item) =>
            sum +
            (Number(item.quantity) || 0) *
            (Number(item.unit_price) || 0),
        0
    );

    const gst = subtotal * 0.18;
    const total = subtotal + gst;

    // ==========================================
    // UPDATE QUOTATION
    // ==========================================

    const handleUpdateQuotation = async (e) => {
        e.preventDefault();

        if (saving) {
            return;
        }

        setSaving(true);
        setError('');
        setSuccessMessage('');

        try {
            // ======================================
            // CHECK LOGIN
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

            // ======================================
            // VALIDATE ITEMS
            // ======================================

            if (items.length === 0) {
                throw new Error(
                    'At least one product/service is required.'
                );
            }

            for (const item of items) {
                if (!item.item_name.trim()) {
                    throw new Error(
                        'Please enter an item name for every product/service.'
                    );
                }

                if (
                    Number(item.quantity) <= 0
                ) {
                    throw new Error(
                        'Quantity must be greater than 0.'
                    );
                }

                if (
                    Number(item.unit_price) < 0
                ) {
                    throw new Error(
                        'Unit price cannot be negative.'
                    );
                }
            }

            // ======================================
            // DELETE OLD ITEMS
            // ======================================

            const {
                error: deleteItemsError,
            } = await supabase
                .from('quotation_items')
                .delete()
                .eq('quotation_id', id);

            if (deleteItemsError) {
                throw deleteItemsError;
            }

            // ======================================
            // INSERT UPDATED ITEMS
            // ======================================

            const updatedQuotationItems =
                items.map((item) => ({
                    quotation_id: id,
                    item_name:
                        item.item_name.trim(),
                    description:
                        item.description?.trim() || '',
                    quantity:
                        Number(item.quantity) || 0,
                    unit_price:
                        Number(item.unit_price) || 0,
                    line_total:
                        (Number(item.quantity) || 0) *
                        (Number(item.unit_price) || 0),
                }));

            const {
                error: insertItemsError,
            } = await supabase
                .from('quotation_items')
                .insert(
                    updatedQuotationItems
                );

            if (insertItemsError) {
                throw insertItemsError;
            }

            // ======================================
            // UPDATE QUOTATION
            // ======================================

            const {
                error: quotationError,
            } = await supabase
                .from('quotations')
                .update({
                    customer_name:
                        customer.customer_name.trim(),
                    company_name:
                        customer.company_name.trim(),
                    email:
                        customer.email.trim(),
                    phone:
                        customer.phone.trim(),
                    quotation_date:
                        customer.quotation_date,
                    valid_until:
                        customer.valid_until ||
                        null,
                    subtotal: subtotal,
                    gst: gst,
                    total: total,
                })
                .eq('id', id);

            if (quotationError) {
                throw quotationError;
            }

            // ======================================
            // SUCCESS
            // ======================================

            setSuccessMessage(
                `Quotation ${quotationNumber} updated successfully!`
            );

            // Small delay so user can see success message
            setTimeout(() => {
                navigate(`/quotations/${id}`);
            }, 900);

        } catch (error) {
            console.error(
                'UPDATE QUOTATION ERROR:',
                error
            );

            setError(
                error.message ||
                'Failed to update quotation.'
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
        paddingBottom: '60px',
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

    const logoStyle = {
        fontSize: '21px',
        fontWeight: '700',
        color: '#1f2937',
    };

    const contentStyle = {
        maxWidth: '1050px',
        margin: '0 auto',
        padding: '35px 25px',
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

    const labelStyle = {
        fontSize: '14px',
        fontWeight: '600',
        color: '#374151',
    };

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <div
                style={{
                    ...pageStyle,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <div
                    style={{
                        backgroundColor: '#ffffff',
                        padding: '35px',
                        borderRadius: '12px',
                        boxShadow:
                            '0 2px 10px rgba(0,0,0,0.06)',
                        textAlign: 'center',
                    }}
                >
                    <h2
                        style={{
                            marginTop: 0,
                            color: '#111827',
                        }}
                    >
                        Loading Quotation
                    </h2>

                    <p
                        style={{
                            color: '#6b7280',
                        }}
                    >
                        Please wait...
                    </p>
                </div>
            </div>
        );
    }

    // ==========================================
    // PAGE
    // ==========================================

    return (
        <div style={pageStyle}>

            {/* ================================= */}
            {/* HEADER */}
            {/* ================================= */}

            <header style={headerStyle}>

                <div style={logoStyle}>
                    Quotation Management System
                </div>

                <div
                    style={{
                        display: 'flex',
                        gap: '10px',
                        flexWrap: 'wrap',
                    }}
                >
                    <button
                        type="button"
                        style={secondaryButton}
                        onClick={() =>
                            navigate('/dashboard')
                        }
                        disabled={saving}
                    >
                        Dashboard
                    </button>

                    <button
                        type="button"
                        style={secondaryButton}
                        onClick={() =>
                            navigate('/quotations')
                        }
                        disabled={saving}
                    >
                        Quotations
                    </button>
                </div>

            </header>

            {/* ================================= */}
            {/* MAIN CONTENT */}
            {/* ================================= */}

            <main style={contentStyle}>

                {/* PAGE TITLE */}

                <div
                    style={{
                        marginBottom: '25px',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent:
                                'space-between',
                            alignItems: 'flex-start',
                            gap: '20px',
                            flexWrap: 'wrap',
                        }}
                    >
                        <div>
                            <h1
                                style={{
                                    margin:
                                        '0 0 7px 0',
                                    fontSize: '30px',
                                    color:
                                        '#111827',
                                }}
                            >
                                Edit Quotation
                            </h1>

                            <p
                                style={{
                                    margin: 0,
                                    color:
                                        '#6b7280',
                                    fontSize: '14px',
                                }}
                            >
                                Update customer and
                                product details.
                            </p>
                        </div>

                        {/* QUOTATION NUMBER */}

                        <div
                            style={{
                                backgroundColor:
                                    '#eff6ff',
                                border:
                                    '1px solid #bfdbfe',
                                borderRadius: '9px',
                                padding:
                                    '12px 18px',
                                minWidth:
                                    '180px',
                            }}
                        >
                            <div
                                style={{
                                    fontSize:
                                        '12px',
                                    color:
                                        '#6b7280',
                                    marginBottom:
                                        '4px',
                                }}
                            >
                                Quotation Number
                            </div>

                            <div
                                style={{
                                    fontSize:
                                        '16px',
                                    fontWeight:
                                        '700',
                                    color:
                                        '#2563eb',
                                }}
                            >
                                {quotationNumber}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ================================= */}
                {/* SUCCESS MESSAGE */}
                {/* ================================= */}

                {successMessage && (
                    <div
                        style={{
                            backgroundColor:
                                '#ecfdf5',
                            border:
                                '1px solid #a7f3d0',
                            color:
                                '#047857',
                            padding:
                                '14px 16px',
                            borderRadius: '8px',
                            marginBottom:
                                '20px',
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

                {error && (
                    <div
                        style={{
                            backgroundColor:
                                '#fef2f2',
                            border:
                                '1px solid #fecaca',
                            color:
                                '#b91c1c',
                            padding:
                                '14px 16px',
                            borderRadius: '8px',
                            marginBottom:
                                '20px',
                            fontSize: '14px',
                        }}
                    >
                        <strong>
                            Error:
                        </strong>{' '}
                        {error}
                    </div>
                )}

                <form
                    onSubmit={
                        handleUpdateQuotation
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
                                Update the customer
                                information for this
                                quotation.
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

                            {/* CUSTOMER NAME */}

                            <div>
                                <label
                                    style={
                                        labelStyle
                                    }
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

                            {/* COMPANY */}

                            <div>
                                <label
                                    style={
                                        labelStyle
                                    }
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

                            {/* EMAIL */}

                            <div>
                                <label
                                    style={
                                        labelStyle
                                    }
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

                            {/* PHONE */}

                            <div>
                                <label
                                    style={
                                        labelStyle
                                    }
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

                            {/* QUOTATION DATE */}

                            <div>
                                <label
                                    style={
                                        labelStyle
                                    }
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

                            {/* VALID UNTIL */}

                            <div>
                                <label
                                    style={
                                        labelStyle
                                    }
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
                                flexWrap: 'wrap',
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
                                    Update the products
                                    or services included
                                    in this quotation.
                                </p>
                            </div>

                            <button
                                type="button"
                                style={
                                    primaryButton
                                }
                                onClick={addItem}
                                disabled={saving}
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

                                    {/* ITEM HEADER */}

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
                                        <div
                                            style={{
                                                display:
                                                    'flex',
                                                alignItems:
                                                    'center',
                                                gap:
                                                    '10px',
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width:
                                                        '32px',
                                                    height:
                                                        '32px',
                                                    borderRadius:
                                                        '8px',
                                                    backgroundColor:
                                                        '#dbeafe',
                                                    color:
                                                        '#2563eb',
                                                    display:
                                                        'flex',
                                                    alignItems:
                                                        'center',
                                                    justifyContent:
                                                        'center',
                                                    fontWeight:
                                                        '700',
                                                }}
                                            >
                                                {index +
                                                    1}
                                            </div>

                                            <h3
                                                style={{
                                                    margin:
                                                        0,
                                                    fontSize:
                                                        '16px',
                                                    color:
                                                        '#1f2937',
                                                }}
                                            >
                                                Item{' '}
                                                {index +
                                                    1}
                                            </h3>
                                        </div>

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
                                                    disabled={
                                                        saving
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

                                        {/* ITEM NAME */}

                                        <div
                                            style={{
                                                gridColumn:
                                                    'span 2',
                                            }}
                                        >
                                            <label
                                                style={
                                                    labelStyle
                                                }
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

                                        {/* DESCRIPTION */}

                                        <div
                                            style={{
                                                gridColumn:
                                                    'span 2',
                                            }}
                                        >
                                            <label
                                                style={
                                                    labelStyle
                                                }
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

                                        {/* QUANTITY */}

                                        <div>
                                            <label
                                                style={
                                                    labelStyle
                                                }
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

                                        {/* UNIT PRICE */}

                                        <div>
                                            <label
                                                style={
                                                    labelStyle
                                                }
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

                                        {/* LINE TOTAL */}

                                        <div>
                                            <label
                                                style={
                                                    labelStyle
                                                }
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
                                                        '#eff6ff',
                                                    color:
                                                        '#1d4ed8',
                                                    fontWeight:
                                                        '700',
                                                    fontSize:
                                                        '14px',
                                                    minHeight:
                                                        '18px',
                                                    border:
                                                        '1px solid #dbeafe',
                                                }}
                                            >
                                                ₹
                                                {(
                                                    Number(
                                                        item.quantity
                                                    ) *
                                                    Number(
                                                        item.unit_price
                                                    )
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

                        <div
                            style={{
                                display: 'flex',
                                alignItems:
                                    'center',
                                gap: '10px',
                                marginBottom:
                                    '20px',
                            }}
                        >
                            <div
                                style={{
                                    width: '38px',
                                    height: '38px',
                                    borderRadius:
                                        '9px',
                                    backgroundColor:
                                        '#dbeafe',
                                    color:
                                        '#2563eb',
                                    display: 'flex',
                                    alignItems:
                                        'center',
                                    justifyContent:
                                        'center',
                                    fontWeight:
                                        '700',
                                    fontSize: '18px',
                                }}
                            >
                                ₹
                            </div>

                            <h2
                                style={{
                                    margin: 0,
                                    fontSize: '20px',
                                    color:
                                        '#111827',
                                }}
                            >
                                Quotation Summary
                            </h2>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                justifyContent:
                                    'space-between',
                                padding:
                                    '10px 0',
                                color: '#4b5563',
                                fontSize: '14px',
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
                                fontSize: '14px',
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
                                    '16px',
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
                    {/* ACTION BUTTONS */}
                    {/* ================================= */}

                    <div
                        style={{
                            display: 'flex',
                            justifyContent:
                                'flex-end',
                            gap: '12px',
                            flexWrap: 'wrap',
                            marginTop: '5px',
                        }}
                    >

                        <button
                            type="button"
                            style={
                                secondaryButton
                            }
                            onClick={() =>
                                navigate(
                                    `/quotations/${id}`
                                )
                            }
                            disabled={saving}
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
                                cursor:
                                    saving
                                        ? 'not-allowed'
                                        : 'pointer',
                            }}
                            disabled={saving}
                        >
                            {saving
                                ? 'Updating Quotation...'
                                : 'Update Quotation'}
                        </button>

                    </div>

                </form>

            </main>
        </div>
    );
}

export default EditQuotation;
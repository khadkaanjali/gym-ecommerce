import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

// Khalti redirects here (return_url) after the user completes, cancels, or
// abandons payment on their hosted checkout page, appending query params
// such as pidx, status, purchase_order_id, transaction_id, amount.
const PaymentCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying | success | failed
  const [message, setMessage] = useState('Confirming your payment with Khalti...');
  const hasVerified = useRef(false);

  useEffect(() => {
    // React 18 StrictMode/dev double-invokes effects — guard against
    // firing the verify request (and its side effects) twice.
    if (hasVerified.current) return;
    hasVerified.current = true;

    const pidx = searchParams.get('pidx');
    const orderId = searchParams.get('purchase_order_id');

    const verify = async () => {
      if (!pidx && !orderId) {
        setStatus('failed');
        setMessage('Missing payment reference. Please check your orders page.');
        return;
      }

      // Always ask the backend, even if the URL already says "User canceled" —
      // the backend is what actually marks the order Cancelled and restocks
      // the items. Trusting the URL alone would leave the order stuck as
      // "Pending" forever with its stock never given back.
      try {
        const { data } = await api.post('/payment/khalti/verify', { pidx, orderId });
        if (data.success) {
          setStatus('success');
          setMessage('Payment confirmed! Your order is being processed.');
          toast.success('Payment successful!');
        } else {
          setStatus('failed');
          setMessage(data.message || 'Payment could not be confirmed.');
        }
      } catch (error) {
        setStatus('failed');
        setMessage(error.response?.data?.message || 'Something went wrong while verifying your payment.');
      }
    };

    verify();
  }, [searchParams]);

  return (
    <div className="cart-empty">
      <h2 className="cart-empty-title">
        {status === 'verifying' && 'Verifying Payment...'}
        {status === 'success' && 'Payment Successful'}
        {status === 'failed' && 'Payment Not Completed'}
      </h2>
      <p className="cart-empty-text">{message}</p>

      {status !== 'verifying' && (
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '1rem' }}>
          <Link to="/orders" className="btn-primary">
            View My Orders
          </Link>
          {status === 'failed' && (
            <button className="btn-primary" onClick={() => navigate('/checkout')}>
              Try Again
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PaymentCallback;
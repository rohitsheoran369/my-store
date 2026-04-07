export const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const initiatePayment = async ({ amount, name, email, phone, orderId, onSuccess, onFailure }) => {
  const loaded = await loadRazorpay();
  if (!loaded) {
    onFailure('Razorpay SDK failed to load');
    return;
  }

  const amountInPaise = Math.round(amount * 100);

  const options = {
    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: amountInPaise,
    currency: 'INR',
    name: 'XFH Store',
    description: `Order ${orderId}`,
    handler: function (response) {
      onSuccess({
        razorpayPaymentId: response.razorpay_payment_id,
        razorpayOrderId: response.razorpay_order_id,
        razorpaySignature: response.razorpay_signature,
      });
    },
    prefill: {
      name,
      email,
      contact: phone,
    },
    theme: {
      color: '#8B7355',
    },
    modal: {
      ondismiss: function () {
        onFailure('Payment cancelled by user');
      },
    },
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (response) {
      onFailure(response.error.description || 'Payment failed');
    });
    rzp.open();
  } catch (error) {
    onFailure(error.message || 'Payment initiation failed');
  }
};

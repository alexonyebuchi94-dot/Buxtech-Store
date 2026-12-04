export default function PrivacyPolicy() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-20">
      <h1 className="font-display text-5xl text-ink mb-8 tracking-wide">PRIVACY POLICY</h1>
      <div className="space-y-5 text-muted leading-relaxed">
        <p>Last updated: August 2026</p>
        <p>
          Rekdot collects the information you provide when placing an order — your name,
          email, phone number, and delivery address — solely to process and deliver your
          order, and to contact you about it if needed.
        </p>
        <p>
          We do not sell or share your personal information with third parties, except the
          payment processor (Paystack) needed to complete your transaction, and delivery
          partners needed to get your order to you.
        </p>
        <p>
          Payment details are handled directly by Paystack and are never stored on Rekdot's
          servers.
        </p>
        <p>
          If you have questions about how your information is used, contact us at{' '}
          <a href="mailto:support@rekdot.com.ng" className="text-cyan hover:underline">
            support@rekdot.com.ng
          </a>.
        </p>
      </div>
    </div>
  )
}

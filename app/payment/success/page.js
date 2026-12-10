import PaymentSuccess from "@/components/payment/PaymentSuccess";

export const metadata = {
  title: "Payment successful",
};

export default function PaymentSuccessPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <PaymentSuccess />
    </section>
  );
}

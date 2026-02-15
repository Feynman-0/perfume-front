import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const ShippingReturnsPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <h1 className="text-3xl lg:text-4xl font-serif font-bold mb-6">Shipping &amp; Returns</h1>

          <div className="prose prose-lg text-muted-foreground space-y-6">
            <h2 className="text-xl font-semibold text-foreground mt-8">Shipping Policy</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong className="text-foreground">Standard Shipping:</strong> 5–7 business days — Free on orders over $75</li>
              <li><strong className="text-foreground">Express Shipping:</strong> 2–3 business days — $9.99</li>
              <li><strong className="text-foreground">Overnight Shipping:</strong> Next business day — $19.99</li>
            </ul>
            <p>All orders are carefully packaged to ensure your fragrance arrives in perfect condition. You will receive a tracking number via email once your order has shipped.</p>

            <h2 className="text-xl font-semibold text-foreground mt-8">Returns &amp; Exchanges</h2>
            <p>We want you to love your purchase. If you're not completely satisfied, we accept returns within <strong className="text-foreground">30 days</strong> of delivery, provided the item is:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Unused and in its original packaging</li>
              <li>Accompanied by the original receipt or proof of purchase</li>
            </ul>
            <p>To initiate a return, please contact us at <a href="mailto:support@noiressence.com" className="text-primary hover:underline">support@noiressence.com</a> with your order number.</p>

            <h2 className="text-xl font-semibold text-foreground mt-8">Damaged or Defective Items</h2>
            <p>If your order arrives damaged or defective, please contact us within 48 hours of delivery with photos of the damage. We will arrange a replacement or full refund at no additional cost.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ShippingReturnsPage;

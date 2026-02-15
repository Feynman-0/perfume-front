import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <h1 className="text-3xl lg:text-4xl font-serif font-bold mb-6">Privacy Policy</h1>

          <div className="prose prose-lg text-muted-foreground space-y-6">
            <p><em>Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</em></p>

            <h2 className="text-xl font-semibold text-foreground mt-8">Information We Collect</h2>
            <p>When you visit or make a purchase from Noir Essence, we collect certain information including:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Personal details (name, email address, phone number, shipping address)</li>
              <li>Payment information (processed securely through our payment provider)</li>
              <li>Browsing data (pages visited, time spent, device information)</li>
            </ul>

            <h2 className="text-xl font-semibold text-foreground mt-8">How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>To process and fulfil your orders</li>
              <li>To communicate with you about your orders and account</li>
              <li>To improve our website and shopping experience</li>
              <li>To send promotional offers (only with your consent)</li>
            </ul>

            <h2 className="text-xl font-semibold text-foreground mt-8">Data Protection</h2>
            <p>We implement industry-standard security measures to protect your personal information. Your payment details are encrypted and processed through PCI-compliant payment processors — we never store your full card details.</p>

            <h2 className="text-xl font-semibold text-foreground mt-8">Your Rights</h2>
            <p>You have the right to access, update, or delete your personal information at any time. To exercise these rights, please contact us at <a href="mailto:support@noiressence.com" className="text-primary hover:underline">support@noiressence.com</a>.</p>

            <h2 className="text-xl font-semibold text-foreground mt-8">Cookies</h2>
            <p>We use cookies to enhance your browsing experience and analyse site traffic. You can manage your cookie preferences through your browser settings.</p>

            <h2 className="text-xl font-semibold text-foreground mt-8">Contact</h2>
            <p>If you have any questions about this privacy policy, please contact us at <a href="mailto:support@noiressence.com" className="text-primary hover:underline">support@noiressence.com</a>.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicyPage;

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Mail, Phone, Clock } from "lucide-react";

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <h1 className="text-3xl lg:text-4xl font-serif font-bold mb-6">Contact Us</h1>
          <p className="text-muted-foreground mb-10">
            Have a question, need help choosing a fragrance, or want to check on your order? We'd love to hear from you.
          </p>

          <div className="grid gap-8 md:grid-cols-3 mb-12">
            <div className="flex flex-col items-center text-center p-6 rounded-lg border border-border bg-card">
              <Mail className="h-8 w-8 text-primary mb-3" />
              <h3 className="font-semibold mb-1">Email</h3>
              <p className="text-sm text-muted-foreground">support@noiressence.com</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-lg border border-border bg-card">
              <Phone className="h-8 w-8 text-primary mb-3" />
              <h3 className="font-semibold mb-1">Phone</h3>
              <p className="text-sm text-muted-foreground">+1 (800) 555-0199</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-lg border border-border bg-card">
              <Clock className="h-8 w-8 text-primary mb-3" />
              <h3 className="font-semibold mb-1">Hours</h3>
              <p className="text-sm text-muted-foreground">Mon – Fri, 9 am – 6 pm EST</p>
            </div>
          </div>

          <div className="prose text-muted-foreground space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Frequently Asked Questions</h2>
            <p>Before reaching out, you may find the answer you need on our <a href="/shipping-returns" className="text-primary hover:underline">Shipping & Returns</a> page.</p>
            <p>For order-related enquiries, please have your order confirmation number ready so we can assist you quickly.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;

import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";

const Section = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="mt-6">
    <h2 className="font-display text-xl font-semibold text-navy">{t}</h2>
    <div className="mt-2 space-y-2 text-sm text-foreground/80">{children}</div>
  </div>
);

const Terms = () => (
  <Layout>
    <section className="bg-gradient-hero py-12 text-navy-foreground">
      <div className="container">
        <h1 className="font-display text-3xl font-bold md:text-4xl">Terms & Conditions</h1>
        <p className="mt-2 text-navy-foreground/80">Last updated: {new Date().toLocaleDateString()}</p>
      </div>
    </section>

    <section className="container py-12">
      <Card className="p-8">
        <p className="text-sm text-foreground/80">
          Welcome to ZimHustle. By creating an account or using this platform you agree to the terms below.
          Please read carefully.
        </p>

        <Section t="1. The Platform">
          <p>ZimHustle is an online marketplace that connects buyers with freelancers (skilled and unskilled) in Zimbabwe.
          We are a venue only — we do not perform the services ourselves and are not a party to contracts between buyers and sellers.</p>
        </Section>

        <Section t="2. Accounts">
          <p>You must provide accurate information when registering. You are responsible for activity on your account and for keeping your password secure. You must be 18 or older to use ZimHustle.</p>
        </Section>

        <Section t="3. Listings & Job Requests">
          <p>Sellers may list services and place bids on jobs. Buyers may post jobs and accept bids. All listings must be lawful, accurate, and not misleading. We may remove any listing at our discretion.</p>
        </Section>

        <Section t="4. Payments">
          <p>Payments may be processed via EcoCash or other supported methods. Buyers and sellers agree to settle their transactions promptly. ZimHustle may apply service or processing fees, which will be disclosed before payment.</p>
        </Section>

        <Section t="5. Reviews">
          <p>Reviews must be honest and based on actual experience. Defamatory, fake, or harassing content will be removed, and accounts may be suspended.</p>
        </Section>

        <Section t="6. Prohibited Conduct">
          <p>No illegal services, fraud, harassment, hate speech, off-platform circumvention to avoid fees, scraping, or attempts to compromise the platform.</p>
        </Section>

        <Section t="7. Disputes">
          <p>Buyers and sellers should first try to resolve disputes directly through in-app messaging. ZimHustle may help mediate but is not obligated to refund or compensate either party.</p>
        </Section>

        <Section t="8. Liability">
          <p>The platform is provided "as is". To the maximum extent permitted by law, ZimHustle is not liable for any indirect, incidental, or consequential damages arising from your use of the platform.</p>
        </Section>

        <Section t="9. Privacy">
          <p>We collect the information you provide and basic usage data to operate the service. We do not sell your personal data. Profile names, avatars, listings, and reviews are publicly visible.</p>
        </Section>

        <Section t="10. Changes">
          <p>We may update these terms from time to time. Continued use after changes means you accept the updated terms.</p>
        </Section>

        <Section t="11. Contact">
          <p>Questions? Reach out via the in-app messaging system or your dashboard.</p>
        </Section>
      </Card>
    </section>
  </Layout>
);

export default Terms;

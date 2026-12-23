import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, CheckCircle2, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Skeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { listVerifiedAgents } from '../../services/userService';

const DEFAULT_AGENT_AVATAR =
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80';

export function AgentsPage() {
  const { data: agents, isLoading, isError } = useQuery({
    queryKey: ['verified-agents'],
    queryFn: listVerifiedAgents,
    retry: 1,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1667c8]">
        Agent Directory
      </p>
      <h1 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-4xl">
        Verified Real Estate Agents in Vijayawada
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[#64748b]">
        Browse verified agents operating across Benz Circle, Patamata, Poranki, Kanuru,
        and Gannavaram.
      </p>

      {isLoading && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      )}

      {isError && (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Unable to load verified agents from user-service (port 9002). Ensure API Gateway
          and User Service are running.
        </div>
      )}

      {agents && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="rounded-2xl border border-[#e3e8f0] bg-white p-6 shadow-xs"
            >
              <img
                src={agent.profileImageUrl || DEFAULT_AGENT_AVATAR}
                alt={agent.fullName}
                className="h-16 w-16 rounded-full object-cover border border-[#e3e8f0]"
              />
              <div className="mt-4">
                <Badge variant="emerald">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Agent
                </Badge>
                <h2 className="mt-2 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
                  {agent.fullName}
                </h2>
                <p className="text-xs font-medium text-[#64748b]">
                  {agent.agencyName || 'Independent Advisor'}
                </p>
              </div>
              <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-[#475569]">
                <p>
                  Area: {agent.primaryLocality ? `${agent.primaryLocality}, ` : ''}
                  {agent.city}
                </p>
                <p>Experience: {agent.experienceYears} years</p>
                {agent.reraRegistrationNumber && <p>RERA: {agent.reraRegistrationNumber}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-8">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#1667c8]">
          <Building2 className="h-4 w-4" />
          About EstateHub
        </div>
        <h1 className="mt-2 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-4xl">
          Built for Property Transparency in Vijayawada
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#475569]">
          EstateHub connects property owners, verified agents, and home seekers on a single
          full-stack platform designed to eliminate measurement ambiguity, hidden listing
          statuses, and unverified claims.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-5">
            <ShieldCheck className="h-5 w-5 text-[#0f8b6d]" />
            <h2 className="mt-2 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
              Honest Verification Standards
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64748b]">
              Uploaded documents remain &ldquo;Pending Verification&rdquo; until reviewed by
              authorized admin personnel, never marked verified automatically.
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-5">
            <MapPin className="h-5 w-5 text-[#0e1a2b]" />
            <h2 className="mt-2 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
              Local Vijayawada Coverage
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64748b]">
              Focused coverage across Benz Circle, Patamata, Poranki, Kanuru,
              Moghalrajpuram, Governorpet, and Gannavaram.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast('Please complete all fields before sending your message.', 'error');
      return;
    }
    showToast('Thank you! Your inquiry has been noted.', 'success');
    setName('');
    setEmail('');
    setMessage('');
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-4xl">
            Contact Us
          </h1>
          <p className="text-sm text-[#475569]">
            Questions about listing a property, verifying an agent account, or scheduling
            visits? Reach our Vijayawada support desk.
          </p>
          <div className="space-y-2.5 pt-2 text-sm text-[#475569]">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0f8b6d]" />
              MG Road, Benz Circle, Vijayawada 520010
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#0f8b6d]" />
              support@estatehub.example.com
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#0f8b6d]" />
              +91 866 248 0100
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[#e3e8f0] bg-white p-6 md:col-span-3"
        >
          <Input
            label="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
          />
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-sm font-medium text-[#1e293b]">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can our team help?"
              className="w-full rounded-lg border border-[#e3e8f0] bg-white p-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:outline-none"
            />
          </div>
          <Button type="submit" variant="accent">
            Send Message
          </Button>
        </form>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-8 space-y-4">
        <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="text-sm leading-relaxed text-[#475569]">
          EstateHub collects only the account, enquiry, and scheduling details required to
          connect customers with verified real estate agents. Sensitive personal identity
          numbers (such as Aadhaar or full private residential addresses) are never
          exposed publicly on property listings.
        </p>
        <p className="text-sm leading-relaxed text-[#475569]">
          Passwords are hashed using BCrypt and authentication tokens are managed securely
          on the backend.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#e3e8f0] bg-white p-8 space-y-4">
        <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm leading-relaxed text-[#475569]">
          Property listings on EstateHub must reflect accurate measurements, pricing, and
          document availability. Document verification badges indicate internal platform
          review only and do not substitute for independent legal due diligence before
          purchasing or leasing property.
        </p>
      </div>
    </div>
  );
}

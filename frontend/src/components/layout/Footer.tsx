import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

const VIJAYAWADA_LOCALITIES = [
  'Benz Circle',
  'Patamata',
  'Poranki',
  'Kanuru',
  'Moghalrajpuram',
  'Gannavaram',
  'Governorpet',
];

export function Footer() {
  return (
    <footer className="border-t border-[#e3e8f0] bg-[#0e1a2b] text-slate-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="inline-block rounded-xl bg-white px-3 py-2 shadow-xs">
            <img
              src="/logo.png"
              alt="EstateHub — Vijayawada Real Estate"
              className="h-10 w-auto object-contain"
            />
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Transparent real estate property listings, verified documentation status,
            ownership history tracking, and seamless site visit scheduling across
            Vijayawada and Andhra Pradesh.
          </p>
          <div className="mt-4 space-y-1.5 text-xs text-slate-300">
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#2b7fd9]" />
              MG Road, Benz Circle, Vijayawada 520010
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#2b7fd9]" />
              support@estatehub.example.com
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#2b7fd9]" />
              +91 866 248 0100
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-[Plus_Jakarta_Sans] text-sm font-bold uppercase tracking-wider text-white">
            Explore Properties
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>
              <Link to="/buy" className="hover:text-white">
                Properties for Sale
              </Link>
            </li>
            <li>
              <Link to="/rent" className="hover:text-white">
                Properties for Rent
              </Link>
            </li>
            <li>
              <Link to="/search" className="hover:text-white">
                Advanced Search
              </Link>
            </li>
            <li>
              <Link to="/agents" className="hover:text-white">
                Verified Agents
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-[Plus_Jakarta_Sans] text-sm font-bold uppercase tracking-wider text-white">
            Vijayawada Localities
          </h3>
          <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-slate-300">
            {VIJAYAWADA_LOCALITIES.map((locality) => (
              <li key={locality}>
                <Link
                  to={`/search?city=Vijayawada&locality=${encodeURIComponent(locality)}`}
                  className="hover:text-white"
                >
                  {locality}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-[Plus_Jakarta_Sans] text-sm font-bold uppercase tracking-wider text-white">
            Company & Legal
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>
              <Link to="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-white">
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white">
                Sign In / Register
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} EstateHub Real Estate Platform. All rights reserved.</p>
          <p>Platform verification summaries do not replace independent legal due diligence.</p>
        </div>
      </div>
    </footer>
  );
}

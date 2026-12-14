import { NavLink, Outlet } from 'react-router-dom'
import { FacebookIcon, MailIcon, PhoneIcon } from './Icons'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link text-sm font-medium tracking-wide uppercase transition-colors hover:text-crimson ${
    isActive ? 'active-link text-crimson' : 'text-noir/70'
  }`

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-noir/10 bg-white px-6 py-4">
        <NavLink to="/" className="shrink-0">
          <img
            src="/logo-header.png"
            alt="Keggers Mobile Bar"
            className="h-14 w-auto transition-transform duration-300 ease-out hover:scale-105"
          />
        </NavLink>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/what-we-offer" className={navLinkClass}>
            What We Offer
          </NavLink>
          <NavLink to="/menu" className={navLinkClass}>
            Handcrafted Mocktails
          </NavLink>
          <NavLink to="/gallery" className={navLinkClass}>
            Gallery
          </NavLink>
          <NavLink to="/where-well-be" className={navLinkClass}>
            Where We'll Be
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>
      </header>
      <main className="flex-1 px-6 py-12">
        <Outlet />
      </main>
      <footer className="border-t-2 border-crimson bg-noir px-6 py-12 text-sm text-white/75">
        <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-3">
          <div>
            <p className="font-semibold tracking-wide text-crimson uppercase">Get In Touch</p>
            <div className="mt-4 space-y-1">
              <p className="font-semibold text-white">Kegger&apos;s Mobile Bar, Inc.</p>
              <p className="text-white/80">Sandy L. Kagan, Owner</p>
              <p className="text-white/55">Serving Wisconsin &amp; surrounding areas</p>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href="tel:+12623435789"
                className="group inline-flex w-fit items-center gap-2.5 text-white/85 transition-colors hover:text-crimson"
              >
                <PhoneIcon className="h-4 w-4 shrink-0 text-crimson transition-transform duration-200 group-hover:scale-110" />
                <span>262-343-5789</span>
              </a>
              <a
                href="mailto:sandy@keggersmobilebar.com"
                className="group inline-flex w-fit items-center gap-2.5 text-white/85 transition-colors hover:text-crimson"
              >
                <MailIcon className="h-4 w-4 shrink-0 text-crimson transition-transform duration-200 group-hover:scale-110" />
                <span>sandy@keggersmobilebar.com</span>
              </a>
              <a
                href="https://www.facebook.com/KeggersMobileBarInc"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-fit items-center gap-2.5 text-white/85 transition-colors hover:text-crimson"
              >
                <FacebookIcon className="h-4 w-4 shrink-0 text-crimson transition-transform duration-200 group-hover:scale-110" />
                <span>facebook.com/KeggersMobileBarInc</span>
              </a>
            </div>
            <div className="mt-5 w-48 border-t border-white/25 pt-5">
              <div className="flex items-center gap-3">
                <a
                  href="https://www.facebook.com/KeggersMobileBarInc"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kegger's Mobile Bar on Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-noir transition-all duration-200 hover:-translate-y-0.5 hover:bg-crimson hover:text-white"
                >
                  <FacebookIcon className="h-4 w-4" />
                </a>
                <a
                  href="tel:+12623435789"
                  aria-label="Call Kegger's Mobile Bar at 262-343-5789"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-noir transition-all duration-200 hover:-translate-y-0.5 hover:bg-crimson hover:text-white"
                >
                  <PhoneIcon className="h-4 w-4" />
                </a>
                <a
                  href="mailto:sandy@keggersmobilebar.com"
                  aria-label="Email Kegger's Mobile Bar"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-noir transition-all duration-200 hover:-translate-y-0.5 hover:bg-crimson hover:text-white"
                >
                  <MailIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="sm:justify-self-center">
            <p className="font-semibold tracking-wide text-crimson uppercase">Explore</p>
            <nav className="mt-4 flex flex-col gap-2">
              <NavLink to="/" end className="transition-colors hover:text-crimson">
                Home
              </NavLink>
              <NavLink to="/what-we-offer" className="transition-colors hover:text-crimson">
                What We Offer
              </NavLink>
              <NavLink to="/menu" className="transition-colors hover:text-crimson">
                Handcrafted Mocktails
              </NavLink>
              <NavLink to="/gallery" className="transition-colors hover:text-crimson">
                Gallery
              </NavLink>
              <NavLink to="/where-well-be" className="transition-colors hover:text-crimson">
                Where We&apos;ll Be
              </NavLink>
              <NavLink to="/about" className="transition-colors hover:text-crimson">
                About
              </NavLink>
              <NavLink to="/contact" className="transition-colors hover:text-crimson">
                Contact
              </NavLink>
            </nav>
          </div>

          <div className="sm:flex sm:flex-col sm:items-end sm:text-right">
            <NavLink to="/" className="inline-block">
              <img
                src="/logo-header.png"
                alt="Kegger's Mobile Bar"
                className="h-14 w-auto brightness-0 invert transition-opacity hover:opacity-85"
              />
            </NavLink>
            <p className="mt-4 max-w-xs text-white/55">
              Elevated mobile bar experiences for weddings, private parties, corporate events, and
              charitable events throughout Wisconsin.
            </p>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-5xl flex-col items-center gap-2 border-t border-white/15 pt-6 text-center text-xs text-white/45 sm:flex-row sm:justify-between sm:text-left">
          <p>
            © {new Date().getFullYear()} Kegger&apos;s Mobile Bar, Inc. — mocktails, cocktails &amp;
            full bar service
          </p>
          <p>
            Site by{' '}
            <a
              href="https://zachhowell.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-crimson underline transition-colors hover:text-white"
            >
              ZH Web Solutions
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}

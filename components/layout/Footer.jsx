import Link from "next/link";
import Logo from "@/components/ui/Logo";

const EXPLORE_LINKS = [
  { href: "/equipment", label: "All Equipment" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/register", label: "Create an Account" },
];

const CATEGORY_LINKS = [
  "Construction",
  "Photography",
  "Vehicles & Transportation",
  "Agriculture",
  "Electronics",
  "Event Equipment",
];

const SOCIAL_LINKS = [
  {
    label: "X",
    href: "https://x.com",
    path: "M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-6.4L6.1 22H3l7.3-8.3L1 2h6.4l4.5 5.9L18.9 2Zm-1.1 18h1.7L7.3 3.8H5.5L17.8 20Z",
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    path: "M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.6V4.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.6V14h2.7v8h3.2Z",
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    path: "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm5.9-7.8a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 8.4c0-2.6-2.1-4.7-4.7-4.7H7.7A4.7 4.7 0 0 0 3 8.4v7.2c0 2.6 2.1 4.7 4.7 4.7h8.6c2.6 0 4.7-2.1 4.7-4.7V8.4Zm-1.7 7.4a3.2 3.2 0 0 1-3.2 3.2H8a3.2 3.2 0 0 1-3.2-3.2V8.2A3.2 3.2 0 0 1 8 5h8.1a3.2 3.2 0 0 1 3.2 3.2v7.6Z",
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-base-300 bg-base-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-base-content/65">
            RentGear connects you with verified equipment owners so you can rent
            the right gear for any project — flexible, affordable, and secure.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="grid size-9 place-items-center rounded-lg border border-base-300 bg-base-100 text-base-content/60 transition-colors hover:border-primary/30 hover:text-primary"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d={social.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-base-content">
            Explore
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {EXPLORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-base-content/65 transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-base-content">
            Categories
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORY_LINKS.map((category) => (
              <li key={category}>
                <Link
                  href="/equipment"
                  className="text-base-content/65 transition-colors hover:text-primary"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-base-content">
            Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-base-content/65">
            <li className="flex items-start gap-2.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="mt-0.5 size-4 shrink-0 text-primary"
              >
                <path d="M4 5h16v14H4z" />
                <path d="m4 6 8 6 8-6" />
              </svg>
              <a
                href="mailto:support@rentgear.com"
                className="transition-colors hover:text-primary"
              >
                support@rentgear.com
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="mt-0.5 size-4 shrink-0 text-primary"
              >
                <path d="M5 4h3l2 5-2.5 1.5a12 12 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 3 6.2 2 2 0 0 1 5 4Z" />
              </svg>
              <a
                href="tel:+15550102030"
                className="transition-colors hover:text-primary"
              >
                +1 (555) 010-2030
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="mt-0.5 size-4 shrink-0 text-primary"
              >
                <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-base-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-base-content/55 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} RentGear. All rights reserved.</p>
          <p>Equipment Rental Platform — built with Next.js and DaisyUI.</p>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { COMPANY } from "@/lib/seo";

/** Legal name, CIN, registered office and an About link, in small print. */
export function CompanyFooterLine({ className = "" }: { className?: string }) {
  const { address } = COMPANY;
  return (
    <footer
      className={`mx-auto max-w-3xl text-center text-[10.5px] leading-relaxed text-white/45 ${className}`}
    >
      <p>
        © {new Date().getFullYear()} {COMPANY.legalName}
        {COMPANY.cin ? <> · CIN: {COMPANY.cin}</> : null}
      </p>
      <p>
        Registered office: {address.street}, {address.city}, {address.region}{" "}
        {address.postalCode}, {address.country}
      </p>
      <p>
        <Link
          href="/about"
          className="underline decoration-white/25 underline-offset-2 hover:text-white"
        >
          About HiiiPower
        </Link>
      </p>
    </footer>
  );
}

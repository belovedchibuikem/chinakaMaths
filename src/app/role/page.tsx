import Link from "next/link";
import { Chinedu, Guardian, Teacher } from "@/components/brand/cast";
import { Screen } from "@/components/design/shell";

const roles = [
  {
    href: "/setup/profile",
    title: "I am a Learner",
    detail: "Learn, practise and grow",
    art: <Chinedu className="h-16 w-16" />,
  },
  {
    href: "/auth/parent",
    title: "I am a Parent/Guardian",
    detail: "Track my child's learning progress",
    art: <Guardian className="h-16 w-16" />,
  },
  {
    href: "/auth/teacher",
    title: "I am a Teacher",
    detail: "Manage learners and learning activities",
    art: <Teacher className="h-16 w-16" />,
  },
];

export default function RolePage() {
  return (
    <Screen className="px-4 pt-8 sm:px-6">
      <h1 className="text-center text-3xl font-extrabold leading-[1.15] text-purple sm:text-4xl">
        Who is using
        <br />
        ChinkaMathsSteps?
      </h1>
      <p className="mt-2 text-center text-[15px] font-bold text-navy/65">Choose your role to continue.</p>
      <ul className="mx-auto mt-6 w-full max-w-xl space-y-4">
        {roles.map((role) => (
          <li key={role.href}>
            <Link href={role.href} className="flex min-h-[92px] items-center gap-3 rounded-[28px] bg-white px-3 py-3 shadow-[0_10px_28px_rgba(106,56,224,0.08)] sm:px-4">
              <span className="overflow-hidden rounded-full">{role.art}</span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block text-[17px] font-extrabold text-purple">{role.title}</span>
                <span className="mt-1 block text-[13px] font-bold leading-snug text-navy/65">{role.detail}</span>
              </span>
              <span aria-hidden className="pr-1 text-2xl font-extrabold text-purple/80">›</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-sm font-extrabold">
        <Link href="/auth/login" className="text-purple">I already have an account</Link>
      </p>
    </Screen>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { Show, SignInButton, SignOutButton, UserButton } from '@clerk/nextjs';

const experiences = [
  {
    title: 'Mars Environment',
    description:
      'Walk the rust-red terrain of Mars alongside the Curiosity Rover. Experience Martian fog, dramatic lighting, and a faithful recreation of the planetary surface.',
    href: '/mars-environment',
    image: '/models/mars/mars-env-loading-image.png',
    status: 'Live' as const,
  },
  {
    title: 'Moon Environment',
    description:
      'Step onto a procedural lunar surface and explore the Vikram lander and Pragyan rover in a lightweight Moon scene.',
    href: '/moon-environment',
    image: '/models/moon/moon-env-loading.png',
    status: 'Live' as const,
  },
  {
    title: 'Solar Eclipse',
    description:
      'Track the eclipse alignment, fly through the space scene, and switch between ground and free-fly perspectives.',
    href: '/solar-eclipse',
    image: '/models/solar-eclipse/solar-elipse-env-loading.png',
    status: 'New' as const,
  },
];

export const metadata = {
  title: 'Science Park — VR Experiences',
  description: 'Explore immersive virtual-reality science environments.',
};

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center bg-white text-zinc-900">
      <div className="fixed top-4 right-4 z-50 flex items-center gap-3">
        <Show when="signed-out">
          <SignInButton mode="modal">
            <button className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm transition hover:border-zinc-400 hover:bg-zinc-50">
              Sign in
            </button>
          </SignInButton>
        </Show>
        <Show when="signed-in">
          <div className="flex items-center gap-3">
            <UserButton />
            <SignOutButton>
              <button className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm transition hover:border-zinc-400 hover:bg-zinc-50">
                Sign out
              </button>
            </SignOutButton>
          </div>
        </Show>
      </div>
      {/* Header */}
      <header className="flex w-full max-w-5xl flex-col items-center gap-3 px-6 pt-20 pb-10 text-center">
        <span className="inline-block rounded-full border border-zinc-200 bg-zinc-50 px-4 py-1 text-xs font-medium tracking-widest text-zinc-500 uppercase">
          Virtual Reality
        </span>
        <h1 className="font-sans text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl md:text-6xl">
          Science Park
        </h1>
        <p className="max-w-xl text-base text-zinc-500 sm:text-lg">
          Step inside science. Choose an experience below and explore
          immersive environments built for curiosity.
        </p>
      </header>

      {/* Experience Cards */}
      <section className="grid w-full max-w-5xl gap-8 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {experiences.map((exp) => (
          <Link
            key={exp.href}
            href={exp.href}
            className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-300 hover:border-zinc-300 hover:shadow-lg"
          >
            {/* Image */}
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <Image
                src={exp.image}
                alt={exp.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                priority
              />

              {/* Status badge */}
              <span className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-zinc-600 uppercase backdrop-blur-md">
                <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                {exp.status}
              </span>
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col gap-3 p-5">
              <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                {exp.title}
              </h2>
              <p className="text-sm leading-relaxed text-zinc-500">
                {exp.description}
              </p>

              {/* CTA */}
              <div className="mt-auto flex items-center gap-2 pt-4 text-sm font-medium text-zinc-900 transition-colors group-hover:text-zinc-600">
                Enter Experience
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4 translate-x-0 transition-transform duration-300 group-hover:translate-x-1"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 10a.75.75 0 0 1 .75-.75h10.638L11.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 1 1-1.04-1.08l3.158-2.96H3.75A.75.75 0 0 1 3 10Z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </Link>
        ))}

        {/* Coming Soon placeholder */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 p-10 text-center text-zinc-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="mb-3 h-8 w-8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
          <span className="text-sm font-medium">More coming soon</span>
        </div>
      </section>
    </main>
  );
}

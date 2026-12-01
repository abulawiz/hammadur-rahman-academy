interface PageIntroProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <section className="border-b border-[#e3e6dd] bg-[#f6f5ef] py-12 text-[#173b2b] dark:border-emerald-900 dark:bg-[#102d20] dark:text-emerald-50 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6b18]">{eyebrow}</p>
        <h1 className="mt-3 max-w-4xl font-heading text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5a6b5f] dark:text-emerald-100/75 sm:text-base">{description}</p>
      </div>
    </section>
  );
}

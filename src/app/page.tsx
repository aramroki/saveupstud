import messages from "@/messages/ru.json";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[var(--app-content-width)] flex-col justify-center gap-6 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{messages.home.title}</h1>
      <p className="max-w-2xl text-base leading-relaxed text-muted">{messages.home.intro}</p>
      <p className="text-sm text-muted">{messages.home.phaseNote}</p>
    </main>
  );
}

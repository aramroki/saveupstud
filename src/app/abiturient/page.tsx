import { SubmitScoresForm } from "@/features/admission/components/submit-scores-form";
import { getServerMessages } from "@/lib/i18n-server";

export default async function AbiturientPage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{messages.admission.title}</h1>
      <p className="mt-2 text-sm text-muted">{messages.admission.form.hint}</p>
      <div className="mt-8">
        <SubmitScoresForm />
      </div>
    </main>
  );
}

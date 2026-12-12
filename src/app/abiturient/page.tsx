import { SubmitScoresForm } from "@/features/admission/components/submit-scores-form";
import messages from "@/messages/ru.json";

export default function AbiturientPage() {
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

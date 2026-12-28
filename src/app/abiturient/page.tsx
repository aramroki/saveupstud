import { PageHeader } from "@/components/page-header";
import { SubmitScoresLazy } from "@/features/admission/components/submit-scores-lazy";
import { getServerMessages } from "@/lib/i18n-server";

export default async function AbiturientPage() {
  const messages = await getServerMessages();
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-10">
      <PageHeader
        kicker={messages.admission.kicker}
        title={messages.admission.title}
        lede={messages.admission.form.hint}
      />
      <div className="panel mt-8 min-h-[32rem] p-5 sm:p-6">
        <SubmitScoresLazy />
      </div>
    </main>
  );
}

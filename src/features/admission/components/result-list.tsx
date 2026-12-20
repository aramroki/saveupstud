import Link from "next/link";
import { getServerMessages } from "@/lib/i18n-server";
import { Badge } from "@/components/ui/badge";
import type { AdmissionRow } from "@/lib/db/types";
import { labelFor, deltaText, type Label } from "../logic";
import type { SearchParams } from "../schema";
import { resultsHref } from "../urls";
import { RowActions } from "./row-actions";

export async function ResultList({
  rows,
  total,
  params,
  nextCursor,
}: {
  rows: AdmissionRow[];
  total: number;
  params: SearchParams;
  nextCursor: string | null;
}) {
  const messages = await getServerMessages();
  const m = messages.admission.results;

  return (
    <div className="flex flex-col gap-4">
      {rows.map((row) => {
        const label: Label = labelFor(total, row.min_score);
        return (
          <article
            key={row.id}
            className="flex flex-col gap-3 rounded-lg border border-line bg-bg p-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone={label}>{messages.admission.labels[label]}</Badge>
              <span className="text-sm font-medium">
                {deltaText(total, row.min_score, {
                  surplus: m.deltaSurplus,
                  shortfall: m.deltaShortfall,
                  equal: m.deltaEqual,
                })}
              </span>
            </div>
            <h3 className="text-lg font-semibold">
              <Link
                className="underline-offset-4 hover:underline"
                href={`/program/${row.gop_code}`}
              >
                {row.gop_name}
              </Link>
            </h3>
            <p className="text-sm text-muted">
              <Link
                className="underline-offset-4 hover:underline"
                href={`/universities/${row.university_code}`}
              >
                {row.university_name}
              </Link>
            </p>
            <p className="text-sm">
              {m.minScoreLabel}: <strong>{row.min_score}</strong>
            </p>
            <p className="text-sm text-muted">
              {m.grantsCount.replace("{count}", String(row.grants_count))}
            </p>
            <p className="text-xs text-muted">
              {m.source.replace("{source}", row.source_label)}
              {row.source_url && (
                <>
                  {" · "}
                  <a href={row.source_url} rel="noreferrer" target="_blank" className="underline">
                    {m.sourceLink}
                  </a>
                </>
              )}
            </p>
            <RowActions
              item={{
                university_code: row.university_code,
                gop_code: row.gop_code,
                year: row.year,
                universityName: row.university_name,
                gopName: row.gop_name,
                minScore: row.min_score,
              }}
            />
          </article>
        );
      })}
      {nextCursor && (
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast"
          href={resultsHref(params, nextCursor)}
        >
          {messages.common.showMore}
        </Link>
      )}
    </div>
  );
}

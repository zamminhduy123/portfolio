import { PUBLICATIONS } from "@/const/publications";
import { LinkOut, Reveal, Section } from "./ui";

const isMe = (name: string) => /M\. Duy/.test(name);

export function Publications() {
  return (
    <Section id="publications" title="Research." rest="Teaching AI to notice when something is wrong.">
      <ol className="space-y-6">
        {PUBLICATIONS.map((pub) => (
          <li key={pub.id} data-testid={`card-publication-${pub.id}`}>
            <Reveal className="rounded-[2rem] bg-[#F4F5F7] p-7 md:p-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_15rem] gap-x-14 gap-y-6">
              <div>
                <h3 className="text-2xl md:text-[1.9rem] md:leading-[1.2] font-semibold tracking-[-0.025em] text-[#0B0B0C] text-balance">{pub.vibes}</h3>
                <p className="mt-4 text-base leading-relaxed text-black/65">{pub.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-black/55">
                  {pub.authors.map((author, i) => (
                    <span key={author}>
                      <span className={isMe(author) ? "font-semibold text-[#0B0B0C]" : ""}>{author}</span>
                      {i < pub.authors.length - 1 && ", "}
                    </span>
                  ))}
                </p>
              </div>
              <div className="flex flex-col items-start gap-1 lg:pt-1.5">
                <p className="text-base font-medium text-[#0B0B0C] text-balance">{pub.venue}</p>
                <p className="text-[15px] text-black/60 tabular-nums">
                  {pub.year}, {pub.first ? "first author" : "co-author"}
                </p>
                {pub.links.pdf && pub.links.pdf !== "#" && (
                  <LinkOut href={pub.links.pdf} className="mt-3">
                    Read the paper
                  </LinkOut>
                )}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

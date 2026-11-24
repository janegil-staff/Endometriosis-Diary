// src/components/landing/GuidelineAccordions.js
"use client";

import { useId, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";

// The three dropdowns under the code card (how to diagnose / treatment / recommendations).
// Texts come from t.GUIDELINES: [{ title, blocks: [{ heading?, text?, items?, note? }] }]
// t.GUIDELINES_SOURCES ([{ label, url }]) is listed at the bottom of every dropdown.
export default function GuidelineAccordions({ className = "" }) {
  const { t } = useLocale();
  const sections = Array.isArray(t.GUIDELINES) ? t.GUIDELINES : [];
  const sources = Array.isArray(t.GUIDELINES_SOURCES) ? t.GUIDELINES_SOURCES : [];
  const [open, setOpen] = useState(null); // index of the open section, one at a time
  const baseId = useId();

  if (!sections.length) return null;

  return (
    <div className={`space-y-3 ${className}`}>
      {sections.map((section, i) => {
        const isOpen = open === i;
        const panelId = `${baseId}-panel-${i}`;
        const buttonId = `${baseId}-button-${i}`;

        return (
          <section
            key={section.title}
            className="rounded-2xl border border-white/70 bg-white/80 shadow-sm backdrop-blur"
          >
            <h2>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-start text-sm font-semibold uppercase tracking-[0.15em] text-gray-900 transition hover:text-[#c8323f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f9c9ce]"
              >
                <span>{section.title}</span>
                <svg
                  aria-hidden="true"
                  className={`h-5 w-5 shrink-0 text-gray-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </h2>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <div className="space-y-4 px-5 pb-5 text-sm leading-relaxed text-slate-700" inert={!isOpen}>
                  {section.blocks?.map((block, j) => (
                    <div key={j}>
                      {block.heading && <h3 className="font-semibold text-gray-900">{block.heading}</h3>}
                      {block.text && <p className={block.heading ? "mt-1" : ""}>{block.text}</p>}
                      {block.items?.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 ps-5 marker:text-[#e8434f]">
                          {block.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      )}
                      {block.note?.length > 0 && (
                        <div className="rounded-lg border-s-4 border-[#e8434f] bg-[#fdecee] px-4 py-3 text-slate-800">
                          {block.note.map((line) => (
                            <p key={line}>{line}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {sources.length > 0 && (
                    <div className="border-t border-gray-200 pt-4">
                      {t.GUIDELINES_SOURCES_TITLE && (
                        <h3 className="font-semibold text-gray-900">{t.GUIDELINES_SOURCES_TITLE}</h3>
                      )}
                      <ul className="mt-2 list-disc space-y-1 ps-5 marker:text-[#e8434f]">
                        {sources.map((source) => (
                          <li key={source.url}>
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#c8323f] underline underline-offset-2 hover:text-[#9f2530]"
                            >
                              {source.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

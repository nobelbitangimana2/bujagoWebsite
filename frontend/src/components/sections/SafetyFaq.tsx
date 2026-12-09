"use client";

import { useState } from "react";

export function SafetyFaq({
  title,
  items,
}: {
  title: string;
  items: Array<{ question: string; answer: string }>;
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mt-16">
      <h3 className="text-center text-2xl font-black text-neutral-900">{title}</h3>
      <div className="mx-auto mt-7 max-w-3xl divide-y divide-neutral-200 overflow-hidden rounded-3xl border border-neutral-200 bg-white">
        {items.map((item, index) => (
          <div key={item.question}>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left font-black text-neutral-900"
              onClick={() => setOpen(open === index ? null : index)}
              aria-expanded={open === index}
            >
              {item.question}
              <span className="text-xl text-orange-500">{open === index ? "−" : "+"}</span>
            </button>
            {open === index && (
              <p className="px-6 pb-5 leading-7 text-neutral-600">{item.answer}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

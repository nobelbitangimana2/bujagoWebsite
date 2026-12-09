import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DownloadButton } from "@/components/ui/DownloadButton";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Navbar } from "@/components/layout/Navbar";
import { Reveal } from "@/components/ui/Reveal";
import { SafetyFaq } from "@/components/sections/SafetyFaq";
import { ContactForm } from "@/components/sections/ContactForm";
import { getPublishedContent } from "@/lib/public-content";

export const instant = false;

type PageProps = {
  params: Promise<{ locale: "en" | "fr" }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const published = await getPublishedContent(locale);
  const dbContent = published?.content as
    | {
        hero?: Record<string, string>;
        about?: {
          title?: string;
          body?: string;
          mission?: { title?: string; description?: string };
          vision?: { title?: string; description?: string };
          stats?: Array<{ label: string; value: number }>;
        };
        ride?: Record<string, unknown>;
        drive?: Record<string, unknown>;
        safety?: Record<string, unknown>;
        contact?: Record<string, string>;
        cta?: Record<string, string>;
        footer?: Record<string, string>;
      }
    | undefined;
  const dbHero = dbContent?.hero;
  const dbAbout = dbContent?.about;
  const dbSettings = published?.settings;
  const home = await getTranslations({ locale, namespace: "home" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const about = await getTranslations({ locale, namespace: "about" });
  const ride = await getTranslations({ locale, namespace: "ride" });
  const drive = await getTranslations({ locale, namespace: "drive" });
  const safety = await getTranslations({ locale, namespace: "safety" });
  const contact = await getTranslations({ locale, namespace: "contact" });
  const cta = await getTranslations({ locale, namespace: "cta" });
  const footer = await getTranslations({ locale, namespace: "footer" });

  const rideSteps = ride.raw("steps") as Array<{ title: string; description: string }>;
  const driveSteps = drive.raw("steps") as string[];
  const requirements = drive.raw("requirements") as string[];
  const faqItems =
    published?.faq.map((item) =>
      locale === "fr"
        ? { question: item.question_fr, answer: item.answer_fr }
        : { question: item.question_en, answer: item.answer_en },
    ) ??
    (safety.raw("faq") as Array<{ question: string; answer: string }>);

  const navLabels = {
    about: nav("about"),
    ride: nav("ride"),
    drive: nav("drive"),
    safety: nav("safety"),
    contact: nav("contact"),
    download: nav("download"),
  };

  return (
    <>
      <Navbar
        locale={locale}
        labels={navLabels}
        roleNote={dbHero?.roleNote ?? home("roleNote")}
        playStoreUrl={dbSettings?.playStoreUrl}
        appStoreUrl={dbSettings?.appStoreUrl}
      />

      <main>
        <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-neutral-900 px-5 pb-14 pt-28 sm:items-center sm:px-8 sm:pb-0">
          <div className="absolute inset-0 -z-20 bg-[linear-gradient(135deg,#142b3b_0%,#0b6fa4_58%,#78b6ce_100%)]" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_38%,rgba(255,255,255,0.22),transparent_18%),linear-gradient(90deg,rgba(20,43,59,0.94)_0%,rgba(20,43,59,0.72)_48%,rgba(20,43,59,0.12)_100%),linear-gradient(0deg,rgba(20,43,59,0.38),transparent_50%)]" />
          <div className="absolute inset-y-0 right-0 -z-10 hidden w-[48%] opacity-25 sm:block">
            <div className="absolute right-10 top-1/2 h-[62%] w-[72%] -translate-y-1/2 rounded-[4rem] border-[18px] border-white/20 bg-lago-300/20" />
          </div>

          <div className="absolute left-5 right-5 top-5 flex items-center justify-between sm:left-8 sm:right-8">
            <a href={`/${locale}`} className="flex items-center gap-2 text-lg font-black text-white" aria-label="BujaGo home">
              <span className="grid size-11 place-items-center rounded-2xl bg-white text-base text-lago-700 shadow-lg">B</span>
              BujaGo
            </a>
            <LanguageSwitcher locale={locale} />
          </div>

          <div className="mx-auto w-full max-w-7xl">
            <Reveal className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-300 sm:text-sm">{dbHero?.eyebrow ?? home("eyebrow")}</p>
              <h1 className="mt-5 text-5xl font-black leading-[0.95] tracking-[-0.055em] text-white sm:text-7xl lg:text-[6.5rem]">
                {dbHero?.headline ?? home("title")}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/82 sm:text-xl sm:leading-8">{dbHero?.subtitle ?? home("description")}</p>
              <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <DownloadButton
                  label={dbHero?.downloadLabel ?? home("download")}
                  roleNote={dbHero?.roleNote ?? home("roleNote")}
                  playStoreUrl={dbSettings?.playStoreUrl}
                  appStoreUrl={dbSettings?.appStoreUrl}
                />
                <a href="#about" className="inline-flex min-h-12 items-center rounded-full border border-white/30 px-6 py-3 text-sm font-black text-white backdrop-blur transition hover:bg-white/10">
                  {locale === "fr" ? "En savoir plus" : "Learn more"}
                </a>
              </div>
              <p className="mt-5 max-w-md text-xs leading-5 text-white/72 sm:text-sm">{dbHero?.roleNote ?? home("roleNote")}</p>
            </Reveal>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 bg-white px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <p className="text-sm font-black uppercase tracking-[0.16em] text-orange-600">{about("eyebrow")}</p>
              <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
                <h2 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-neutral-900 sm:text-6xl">{dbAbout?.title ?? about("title")}</h2>
                <p className="max-w-xl text-lg leading-8 text-neutral-600">{dbAbout?.body ?? about("body")}</p>
              </div>
            </Reveal>

            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              <Reveal className="lg:col-span-2">
                <div className="relative min-h-96 overflow-hidden rounded-[2rem] bg-lago-100">
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,#dceff7,#83c6e1)]" />
                  <div className="absolute bottom-8 left-8 right-8 grid gap-4 sm:grid-cols-2">
                    {[["missionTitle", "mission"], ["visionTitle", "vision"]].map(([titleKey, bodyKey]) => (
                      <div key={titleKey} className="rounded-3xl border border-white/70 bg-white/90 p-6 shadow-lg backdrop-blur">
                        <h3 className="text-lg font-black text-lago-700">
                          {titleKey === "missionTitle" ? dbAbout?.mission?.title ?? about(titleKey) : dbAbout?.vision?.title ?? about(titleKey)}
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-neutral-600">
                          {bodyKey === "mission" ? dbAbout?.mission?.description ?? about(bodyKey) : dbAbout?.vision?.description ?? about(bodyKey)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.12} className="grid grid-cols-3 gap-3 lg:grid-cols-1">
                {[
                  [
                    String(
                      dbAbout?.stats?.[0]?.value ??
                        dbSettings?.stats?.[0]?.value ??
                        0,
                    ),
                    dbAbout?.stats?.[0]?.label ??
                      (locale === "fr"
                        ? dbSettings?.stats?.[0]?.label_fr
                        : dbSettings?.stats?.[0]?.label_en) ??
                      about("rides"),
                  ],
                  [
                    String(
                      dbAbout?.stats?.[1]?.value ??
                        dbSettings?.stats?.[1]?.value ??
                        0,
                    ),
                    dbAbout?.stats?.[1]?.label ??
                      (locale === "fr"
                        ? dbSettings?.stats?.[1]?.label_fr
                        : dbSettings?.stats?.[1]?.label_en) ??
                      about("drivers"),
                  ],
                  [
                    String(
                      dbAbout?.stats?.[2]?.value ??
                        dbSettings?.stats?.[2]?.value ??
                        1,
                    ),
                    dbAbout?.stats?.[2]?.label ??
                      (locale === "fr"
                        ? dbSettings?.stats?.[2]?.label_fr
                        : dbSettings?.stats?.[2]?.label_en) ??
                      about("cities"),
                  ],
                ].map(([value, label]) => (
                  <div key={label} className="flex min-h-28 flex-col justify-center rounded-3xl bg-neutral-900 px-4 text-center lg:min-h-32">
                    <strong className="text-3xl font-black text-white sm:text-5xl">{value}</strong>
                    <span className="mt-2 text-xs font-bold text-white/65">{label}</span>
                  </div>
                ))}
              </Reveal>
            </div>
          </div>
        </section>

        <section id="ride" className="scroll-mt-24 bg-neutral-50 px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-black uppercase tracking-[0.16em] text-orange-600">{ride("eyebrow")}</p>
              <h2 className="mt-4 text-4xl font-black tracking-tight text-neutral-900 sm:text-6xl">{ride("title")}</h2>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-neutral-600">{ride("intro")}</p>
            </Reveal>

            <div className="mt-14 grid gap-5 lg:grid-cols-[1fr_0.75fr]">
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                {rideSteps.map((step, index) => (
                  <Reveal key={step.title} delay={index * 0.08}>
                    <article className="flex gap-5 rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-lago-600 text-lg font-black text-white">{index + 1}</span>
                      <div>
                        <h3 className="text-lg font-black text-neutral-900">{step.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-neutral-600">{step.description}</p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.12} className="relative min-h-[32rem] overflow-hidden rounded-[2.5rem] bg-lago-700 p-8">
                <div className="absolute right-[-4rem] top-[-4rem] size-52 rounded-full bg-lago-400/30" />
                <div className="absolute bottom-10 left-1/2 w-[16rem] -translate-x-1/2 rounded-[2.5rem] border-[10px] border-neutral-900 bg-white p-4 shadow-2xl sm:w-[19rem]">
                  <div className="mx-auto h-1.5 w-16 rounded-full bg-neutral-200" />
                  <div className="mt-5 rounded-2xl bg-neutral-100 p-4">
                    <p className="text-xs font-bold text-neutral-500">{locale === "fr" ? "Destination" : "Destination"}</p>
                    <p className="mt-2 text-sm font-black text-neutral-900">{locale === "fr" ? "Rohero, Bujumbura" : "Rohero, Bujumbura"}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-neutral-200 p-3">
                    <div className="grid size-10 place-items-center rounded-full bg-orange-100 text-orange-600">B</div>
                    <div><p className="text-sm font-black">Jean</p><p className="text-xs text-neutral-500">4.9 ★</p></div>
                  </div>
                  <div className="mt-4 h-12 rounded-xl bg-orange-500" />
                </div>
              </Reveal>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                [ride("benefitTitle1"), ride("benefitBody1")],
                [ride("benefitTitle2"), ride("benefitBody2")],
                [ride("benefitTitle3"), ride("benefitBody3")],
              ].map(([title, body], index) => (
                <Reveal key={title} delay={index * 0.08}>
                  <article className="h-full rounded-3xl border border-neutral-200 bg-white p-6">
                    <span className="text-sm font-black text-orange-500">0{index + 1}</span>
                    <h3 className="mt-5 text-xl font-black text-neutral-900">{title}</h3>
                    <p className="mt-3 text-sm leading-6 text-neutral-600">{body}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <div className="mt-10 text-center">
              <DownloadButton label={nav("download")} roleNote={dbHero?.roleNote ?? home("roleNote")} playStoreUrl={dbSettings?.playStoreUrl} appStoreUrl={dbSettings?.appStoreUrl} />
            </div>
          </div>
        </section>

        <section id="drive" className="scroll-mt-24 overflow-hidden bg-neutral-900 px-5 py-24 text-white sm:px-8 sm:py-32">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.9fr_1fr] lg:items-center">
            <Reveal>
              <p className="text-sm font-black uppercase tracking-[0.16em] text-orange-400">{drive("eyebrow")}</p>
              <h2 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-6xl">{drive("title")}</h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-white/68">{drive("intro")}</p>
              <div className="mt-8">
                <DownloadButton label={drive("download")} roleNote={drive("roleNote")} playStoreUrl={dbSettings?.playStoreUrl} appStoreUrl={dbSettings?.appStoreUrl} />
                <p className="mt-4 text-xs font-bold text-orange-300">{drive("roleNote")}</p>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="grid gap-5 rounded-[2.5rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur sm:p-8">
                <div>
                  <h3 className="text-lg font-black">{locale === "fr" ? "Votre chemin vers les courses" : "Your path to trips"}</h3>
                  <ol className="mt-5 grid gap-3">
                    {driveSteps.map((step, index) => (
                      <li key={step} className="flex items-center gap-4 rounded-2xl bg-white/7 p-4">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/20 text-sm font-black">{index + 1}</span>
                        <span className="text-sm font-bold text-white/80">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="border-t border-white/10 pt-5">
                  <h3 className="text-lg font-black">{drive("requirementsTitle")}</h3>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                    {requirements.map((requirement) => (
                      <li key={requirement} className="rounded-2xl bg-lago-700/45 px-4 py-4 text-sm font-bold text-white/80">{requirement}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="safety" className="scroll-mt-24 bg-white px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-black uppercase tracking-[0.16em] text-orange-600">{safety("eyebrow")}</p>
              <h2 className="mt-4 text-4xl font-black tracking-tight text-neutral-900 sm:text-6xl">{safety("title")}</h2>
              <p className="mt-5 text-lg leading-8 text-neutral-600">{safety("intro")}</p>
            </Reveal>
            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {[
                [safety("shareTitle"), safety("shareBody"), "01"],
                [safety("verifyTitle"), safety("verifyBody"), "02"],
                [safety("supportTitle"), safety("supportBody"), "03"],
              ].map(([title, body, number], index) => (
                <Reveal key={title} delay={index * 0.08}>
                  <article className="group h-full rounded-[2rem] border border-neutral-200 bg-neutral-50 p-7 transition hover:-translate-y-1 hover:border-lago-200 hover:bg-white hover:shadow-xl">
                    <span className="grid size-14 place-items-center rounded-2xl bg-lago-600 text-sm font-black text-white">{number}</span>
                    <h3 className="mt-8 text-xl font-black text-neutral-900">{title}</h3>
                    <p className="mt-3 leading-7 text-neutral-600">{body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
            <SafetyFaq title={safety("faqTitle")} items={faqItems} />
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 bg-lago-50 px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1fr]">
              <Reveal>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-orange-600">{contact("eyebrow")}</p>
                <h2 className="mt-4 text-4xl font-black tracking-tight text-neutral-900 sm:text-6xl">{contact("title")}</h2>
                <p className="mt-5 max-w-lg text-lg leading-8 text-neutral-600">{contact("intro")}</p>
                <div className="mt-8 grid gap-3 text-sm font-bold text-neutral-700">
                  <p className="rounded-2xl bg-white px-5 py-4 shadow-sm">
                    {locale === "fr"
                      ? dbSettings?.contact?.address_fr || contact("address")
                      : dbSettings?.contact?.address_en || contact("address")}
                  </p>
                  <p className="rounded-2xl bg-white px-5 py-4 shadow-sm">
                    {locale === "fr"
                      ? dbSettings?.contact?.working_hours_fr
                        ? Object.entries(dbSettings.contact.working_hours_fr)
                            .map(([day, hours]) => `${day}: ${hours}`)
                            .join(" · ")
                        : contact("hours")
                      : dbSettings?.contact?.working_hours_en
                        ? Object.entries(dbSettings.contact.working_hours_en)
                            .map(([day, hours]) => `${day}: ${hours}`)
                            .join(" · ")
                        : contact("hours")}
                  </p>
                </div>
              </Reveal>
              <Reveal delay={0.12} className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_rgba(20,43,59,0.08)] sm:p-8">
                <ContactForm labels={{
                  name: contact("name"),
                  email: contact("email"),
                  phone: contact("phone"),
                  message: contact("message"),
                  submit: contact("submit"),
                  sending: contact("sending"),
                  success: contact("success"),
                  error: contact("error"),
                }} />
              </Reveal>
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-16 sm:px-8 sm:py-20">
          <Reveal>
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 overflow-hidden rounded-[2.5rem] bg-lago-700 px-7 py-10 text-white sm:px-12 lg:flex-row lg:items-center">
              <div>
                <h2 className="max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">{cta("title")}</h2>
                <p className="mt-4 max-w-xl text-white/72">{cta("subtitle")}</p>
              </div>
              <div className="shrink-0">
                <DownloadButton label={nav("download")} roleNote={dbHero?.roleNote ?? home("roleNote")} variant="secondary" playStoreUrl={dbSettings?.playStoreUrl} appStoreUrl={dbSettings?.appStoreUrl} />
                <p className="mt-3 max-w-xs text-xs leading-5 text-white/60">{dbHero?.roleNote ?? home("roleNote")}</p>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-neutral-200 bg-white px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <a href={`/${locale}`} className="flex items-center gap-2 text-xl font-black text-lago-700">
              <span className="grid size-10 place-items-center rounded-xl bg-lago-600 text-sm text-white">B</span>
              BujaGo
            </a>
            <p className="mt-4 max-w-sm text-sm text-neutral-600">{footer("tagline")}</p>
          </div>
          <div className="flex flex-col items-start gap-5 sm:items-end">
            <LanguageSwitcher locale={locale} />
            <p className="text-xs text-neutral-500">© 2026 {footer("copyright")}</p>
          </div>
        </div>
      </footer>
    </>
  );
}

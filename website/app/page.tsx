import Image from "next/image";
import { getLatestRelease, REPO, RELEASES_URL, LATEST_URL } from "@/lib/release";
import ThemeToggle from "@/components/ThemeToggle";
import BoostPreview from "@/components/BoostPreview";

export const revalidate = 300;

const Eyebrow = ({ children }: { children: string }) => (
  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sub">{children}</p>
);

const installCmd = "curl -fsSL https://raw.githubusercontent.com/vardhan23v/volumeboost/main/install.sh | bash";

const features = [
  { title: "Up to 400%", body: "Slide past the standard 100% ceiling — all the way to 4×. Your boost level is remembered between launches." },
  { title: "Menu-bar-first", body: "System sound (0–100%) and boost (100–400%) live right in the menu bar. Close the window; the speaker icon stays." },
  { title: "Soft limiter", body: "A tanh soft-knee limiter above about −1 dBFS rounds off peaks instead of clipping, so boosted sound stays clear." },
  { title: "Follows your output", body: "Switch to headphones, Bluetooth or external speakers and VolumeBoost rebuilds its audio chain for the new device automatically." },
  { title: "Native & lightweight", body: "A small Swift and Core Audio app — a muted process tap feeding a private aggregate device. No extra dependencies." },
  { title: "Smooth by design", body: "Gain ramps smoothly as you drag, so changes never click or zipper. Quit the app and your sound returns to normal." },
];

const faqs: [string, string][] = [
  ["What is VolumeBoost?", "VolumeBoost is a free, open-source macOS menu-bar app. It captures your Mac's sound with a Core Audio process tap, amplifies it up to 400%, and plays it through your current output device — with a soft limiter to prevent harsh clipping."],
  ["Is VolumeBoost free?", "Yes. It is free and open source under the GNU GPL v3.0 or later. No account, no telemetry, no ads."],
  ["Which macOS versions are supported?", "macOS 14.2 (Sonoma) or later is required, because the process-tap APIs VolumeBoost uses arrived in that release. Release builds are universal (Apple silicon and Intel); building from source targets your Mac's architecture."],
  ["Does it support external speakers?", "Yes — it follows your default output device. When you switch outputs, VolumeBoost rebuilds its audio chain for the new speakers automatically."],
  ["Does it support Bluetooth devices?", "Yes, the same way: Bluetooth output becomes the default device and VolumeBoost routes through it. Note some Bluetooth devices enforce their own volume limits, which can cap the audible boost."],
  ["How does amplification work?", "A private, muted process tap captures all system audio. An aggregate device combines that tap with your real output device, and the audio callback multiplies each sample by your boost gain, then applies a soft limiter above about −1 dBFS."],
  ["How do I uninstall it?", "Quit VolumeBoost from the menu bar (or press ⌘Q), then drag VolumeBoost.app from /Applications to the Trash. To also remove saved settings, run: defaults delete local.volumeboost"],
  ["Is VolumeBoost open source?", `Yes — the full source is on GitHub (${REPO}), licensed under GPL-3.0-or-later. Contributions and issue reports are welcome.`],
];

export default async function Home() {
  const release = await getLatestRelease();
  const downloadHref = release?.asset?.url ?? LATEST_URL;

  return (
    <>
      <a href="#download" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white dark:bg-white dark:text-black">
        Skip to download
      </a>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-line/70 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-black/70">
        <nav className="mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-5" aria-label="Main">
          <a href="#top" className="flex w-fit items-center gap-2 text-[15px] font-semibold tracking-tight">
            <Image src="/app-window.png" alt="" width={22} height={22} className="h-[22px] w-[22px] rounded-[6px] object-cover object-top" aria-hidden />
            VolumeBoost
          </a>
          <ul className="hidden items-center gap-8 text-sm text-sub md:flex">
            <li><a className="hover:text-ink dark:hover:text-white" href="#preview">Preview</a></li>
            <li><a className="hover:text-ink dark:hover:text-white" href="#features">Features</a></li>
            <li><a className="hover:text-ink dark:hover:text-white" href="#how">How it works</a></li>
            <li><a className="hover:text-ink dark:hover:text-white" href="#download">Download</a></li>
            <li><a className="hover:text-ink dark:hover:text-white" href="#faq">FAQ</a></li>
            <li><a className="hover:text-ink dark:hover:text-white" href={REPO} target="_blank" rel="noreferrer">GitHub</a></li>
          </ul>
          <div className="flex w-fit items-center justify-self-end gap-3">
            <ThemeToggle />
            <a href="#download" className="rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-black dark:hover:bg-neutral-200">
              Download
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="bg-faint px-5 pb-20 pt-36 text-center dark:bg-[#161617] md:pt-44">
          <Eyebrow>macOS menu-bar utility</Eyebrow>
          <h1 className="mx-auto mt-4 max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
            Your Mac. <span className="text-sub">Louder.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-sub md:text-xl">
            Take control of your Mac&apos;s audio with VolumeBoost. Amplify your sound beyond the standard volume limit — up to 400%.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href={downloadHref} className="rounded-full bg-accent px-6 py-3 text-[15px] font-medium text-white transition hover:brightness-110 active:scale-[0.98]">
              Download for macOS
            </a>
            <a href={REPO} target="_blank" rel="noreferrer" className="rounded-full bg-white px-6 py-3 text-[15px] font-medium text-ink ring-1 ring-line transition hover:ring-ink/40 dark:bg-white/5 dark:text-white dark:ring-white/20 dark:hover:ring-white/50">
              Explore on GitHub
            </a>
          </div>
          <p className="mt-4 text-sm text-sub">Free and open source · macOS 14.2 or later</p>

          <figure className="mx-auto mt-14 max-w-2xl">
            <Image
              src="/app-window.png"
              alt="The real VolumeBoost window: a Boost slider set to 400%, the Boost switch on, and the status line 'Boosting all sound on this Mac.'"
              width={770}
              height={565}
              priority
              className="w-full rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.18)] ring-1 ring-black/10 dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] dark:ring-white/15"
            />
            <figcaption className="mt-4 text-sm text-sub">The actual VolumeBoost window, captured from the running app.</figcaption>
          </figure>
        </section>

        {/* Interactive preview */}
        <section id="preview" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24 text-center">
          <Eyebrow>Preview</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Try the controls</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-sub">
            This is the real VolumeBoost window, recreated in your browser — same slider, same switch. Drag it. The actual app applies this boost to every sound your Mac makes.
          </p>
          <div className="mt-10">
            <BoostPreview />
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <Eyebrow>Features</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Small app. Serious volume.</h2>
          <p className="mt-4 max-w-2xl text-lg text-sub">Everything here is the real implementation — a native Swift and Core Audio utility, nothing bolted on.</p>
          <ul className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-3">
            {features.map((f, i) => (
              <li key={f.title} className="border-t border-line pt-5 dark:border-white/10">
                <p className="text-xs font-semibold tabular-nums text-sub">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-sub">{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-20 bg-faint px-5 py-24 dark:bg-[#161617]">
          <div className="mx-auto max-w-6xl">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">From download to louder in five steps</h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-5">
              {[
                ["Download", "Get the latest release from GitHub, or install from source with the one-line installer below."],
                ["Install", "Move VolumeBoost.app to /Applications. Builds are ad-hoc signed, not notarized — see the note below."],
                ["Allow audio capture", "On first launch macOS asks to record system audio. Click Allow, or enable VolumeBoost under System Settings › Privacy & Security › Screen & System Audio Recording."],
                ["Adjust amplification", "Drag the boost slider in the window or menu bar, anywhere from 100% to 400%."],
                ["Enjoy", "All sound on your Mac is boosted through your current speakers or headphones. Quit to return to normal."],
              ].map(([t, b], i) => (
                <li key={t}>
                  <p className="text-sm font-medium text-sub">Step {i + 1}</p>
                  <h3 className="mt-1 font-semibold">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-sub">{b}</p>
                </li>
              ))}
            </ol>
            <p className="mt-10 max-w-3xl rounded-xl bg-white p-5 text-[15px] leading-relaxed text-sub ring-1 ring-line dark:bg-black dark:ring-white/15">
              <strong className="text-ink dark:text-white">About signing:</strong>{" "}
              {release?.notarized ? (
                <>The latest release is Developer-ID signed and notarized by Apple, so Gatekeeper opens it normally.</>
              ) : (
                <>
                  The latest release is ad-hoc signed and not yet notarized by Apple, so Gatekeeper may warn on first
                  launch. Open System Settings › Privacy &amp; Security and choose <em>Open Anyway</em> if prompted —
                  VolumeBoost never asks you to disable macOS security protections.
                </>
              )}
            </p>
          </div>
        </section>

        {/* Download */}
        <section id="download" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24 text-center">
          <Eyebrow>Download</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Download VolumeBoost</h2>
          {release?.asset ? (
            <>
              <p className="mt-4 text-lg text-sub">
                Version {release.tag} · {release.asset.sizeMb} MB · Released{" "}
                {new Date(release.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} · macOS 14.2 or later · Apple silicon &amp; Intel (universal)
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a href={release.asset.url} className="rounded-full bg-accent px-6 py-3 text-[15px] font-medium text-white hover:brightness-110">
                  Download {release.asset.name}
                </a>
                <a href={release.url} target="_blank" rel="noreferrer" className="rounded-full bg-white px-6 py-3 text-[15px] font-medium ring-1 ring-line hover:ring-ink/40 dark:bg-white/5 dark:ring-white/20 dark:hover:ring-white/50 dark:bg-white/5 dark:ring-white/20 dark:hover:ring-white/50">
                  Release notes
                </a>
              </div>
              {release.sha256Asset && (
                <p className="mt-4 text-sm text-sub">
                  Verify with <code className="rounded bg-faint px-1.5 py-0.5 font-mono text-[13px] dark:bg-white/10">shasum -a 256 -c {release.sha256Asset.name}</code>{" "}
                  · <a className="underline" href={release.sha256Asset.url}>{release.sha256Asset.name}</a>
                </p>
              )}
            </>
          ) : (
            <>
              <p className="mx-auto mt-4 max-w-xl text-lg text-sub">
                The first stable release has not been published yet. In the meantime, build VolumeBoost from source on your Mac:
              </p>
              <pre className="mx-auto mt-8 max-w-xl overflow-x-auto rounded-xl bg-ink px-5 py-4 text-left font-mono text-sm text-white dark:ring-1 dark:ring-white/20">{installCmd}</pre>
              <p className="mt-5 text-sm text-sub">
                Releases will appear at{" "}
                <a className="text-accent underline" href={RELEASES_URL} target="_blank" rel="noreferrer">github.com/vardhan23v/volumeboost/releases</a>{" "}
                — tagged releases build a universal app automatically.
              </p>
            </>
          )}
          <p className="mt-10 text-sm text-sub">macOS 14.2 or later · Apple silicon and Intel release builds · No account required</p>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 bg-faint px-5 py-24 dark:bg-[#161617]">
          <div className="mx-auto max-w-3xl">
            <Eyebrow>FAQ</Eyebrow>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight">Frequently asked questions</h2>
            <div className="mt-10 divide-y divide-line border-y border-line dark:divide-white/10 dark:border-white/10">
              {faqs.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer items-center justify-between text-[17px] font-medium marker:hidden">
                    {q}
                    <span aria-hidden className="text-sub transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-sub">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Open source */}
        <section id="open-source" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
          <Eyebrow>Open source</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Open source, end to end</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-sub">
            VolumeBoost is released under the GNU GPL v3.0 or later. Read every line, build it yourself, report a bug, or
            send a pull request — the source is two Swift files and a build script.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={REPO} target="_blank" rel="noreferrer" className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-white hover:bg-black dark:bg-white dark:text-black dark:hover:bg-neutral-200">Get the source</a>
            <a href={`${REPO}/issues`} target="_blank" rel="noreferrer" className="rounded-full bg-white px-6 py-3 text-[15px] font-medium ring-1 ring-line hover:ring-ink/40 dark:bg-white/5 dark:ring-white/20 dark:hover:ring-white/50">Report an issue</a>
            <a href={`${REPO}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noreferrer" className="rounded-full bg-white px-6 py-3 text-[15px] font-medium ring-1 ring-line hover:ring-ink/40 dark:bg-white/5 dark:ring-white/20 dark:hover:ring-white/50">Contributing guide</a>
            <a href={`${REPO}/blob/main/LICENSE`} target="_blank" rel="noreferrer" className="rounded-full bg-white px-6 py-3 text-[15px] font-medium ring-1 ring-line hover:ring-ink/40 dark:bg-white/5 dark:ring-white/20 dark:hover:ring-white/50">GPL-3.0-or-later</a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-faint px-5 py-12 dark:border-white/10 dark:bg-[#161617]">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-semibold">VolumeBoost</p>
            <p className="mt-1 max-w-xs text-sm text-sub">Your Mac. Louder. A free, open-source menu-bar volume booster for macOS 14.2 and later.</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm md:grid-cols-3">
            <a className="text-sub hover:text-ink dark:hover:text-white" href="#features">Features</a>
            <a className="text-sub hover:text-ink dark:hover:text-white" href="#download">Download</a>
            <a className="text-sub hover:text-ink dark:hover:text-white" href={REPO} target="_blank" rel="noreferrer">GitHub</a>
            <a className="text-sub hover:text-ink dark:hover:text-white" href="#faq">FAQ</a>
            <a className="text-sub hover:text-ink dark:hover:text-white" href={`${REPO}/issues`} target="_blank" rel="noreferrer">Report an issue</a>
            <a className="text-sub hover:text-ink dark:hover:text-white" href={`${REPO}/blob/main/LICENSE`} target="_blank" rel="noreferrer">License</a>
          </nav>
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-2 border-t border-line pt-6 text-[13px] text-sub dark:border-white/10 md:flex-row md:justify-between">
          <p>© 2026 Vallur Sree Vardhan · VolumeBoost is free software under the GNU GPL v3.0 or later.</p>
          <p>No account. No telemetry. Audio never leaves your Mac.</p>
        </div>
      </footer>
    </>
  );
}

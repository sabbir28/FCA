import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, FileText, BarChart3, Calculator, RefreshCw, Layers } from "lucide-react";

export default function Home() {
  const steps = [
    { icon: FileText, title: "1. Analyze", desc: "Identify and analyze source documents (invoices, receipts)." },
    { icon: BookOpen, title: "2. Journalize", desc: "Record transactions in the general journal." },
    { icon: Layers, title: "3. Post", desc: "Transfer journal entries to the general ledger accounts." },
    { icon: Calculator, title: "4. Trial Balance", desc: "Prepare an unadjusted trial balance to verify debits equal credits." },
    { icon: CheckCircle2, title: "5. Adjust", desc: "Record adjusting entries for accruals, deferrals, and depreciation." },
    { icon: BarChart3, title: "6. Adjusted TB", desc: "Verify totals after adjustments are made." },
    { icon: FileText, title: "7. Statements", desc: "Generate Income Statement, Balance Sheet, and Equity Statement." },
    { icon: RefreshCw, title: "8. Close", desc: "Reset temporary accounts for the next fiscal period." },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans">
      {/* Hero Section */}
      <header className="relative isolate px-6 pt-14 lg:px-8 bg-gradient-to-b from-blue-50 to-transparent dark:from-zinc-900/50">
        <div className="mx-auto max-w-4xl py-24 sm:py-32">
          <div className="text-center">
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              Master Your Ledger
            </h1>
            <p className="mt-8 text-xl leading-8 text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
              LedgerFlow simplifies the 8-step accounting cycle, converting your source documents into professional financial statements with precision and ease.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/dashboard"
                className="rounded-full bg-blue-600 px-8 py-4 text-lg font-bold text-white shadow-xl hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all transform hover:scale-105 flex items-center gap-2"
              >
                Open Dashboard <ArrowRight className="w-5 h-5" />
              </Link>
              <a href="#cycle" className="text-sm font-semibold leading-6 text-zinc-900 dark:text-zinc-100 hover:text-blue-600 transition-colors">
                Learn the Cycle <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Accounting Cycle Section */}
      <section id="cycle" className="py-24 sm:py-32 bg-white dark:bg-black">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-blue-600 uppercase tracking-widest">The Workflow</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl text-zinc-900 dark:text-zinc-50">
              The 8-Step Accounting Cycle
            </p>
            <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
              A systematic process for recording, classifying, and summarizing financial transactions to ensure accuracy and compliance.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-4">
              {steps.map((step) => (
                <div key={step.title} className="relative pl-16 group">
                  <dt className="text-base font-bold leading-7 text-zinc-900 dark:text-zinc-50">
                    <div className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white group-hover:bg-indigo-600 transition-colors shadow-lg shadow-blue-500/20">
                      <step.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    {step.title}
                  </dt>
                  <dd className="mt-2 text-base leading-7 text-zinc-600 dark:text-zinc-400">
                    {step.desc}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Conversion CTA */}
      <section className="py-24 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-zinc-900 dark:text-zinc-50">
                From Document to Statement
              </h2>
              <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
                Upload your invoices and receipts. Our intelligence maps them to the correct accounts, automates journal entries, and prepares your financial reports in real-time.
              </p>
            </div>
            <div className="flex-shrink-0">
              <div className="p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <CheckCircle2 className="text-green-600 w-6 h-6" />
                  </div>
                  <span className="font-bold">Automated Accuracy</span>
                </div>
                <div className="space-y-3">
                  <div className="h-2 w-48 bg-zinc-100 dark:bg-zinc-800 rounded-full"></div>
                  <div className="h-2 w-32 bg-zinc-100 dark:bg-zinc-800 rounded-full"></div>
                  <div className="h-2 w-40 bg-zinc-100 dark:bg-zinc-800 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800">
        <p>© 2026 LedgerFlow. Built for clarity and compliance.</p>
      </footer>
    </div>
  );
}

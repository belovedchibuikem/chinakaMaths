const labels = ["Profile", "Class", "Subject"] as const;

export function SetupSteps({ step }: { step: 1 | 2 | 3 }) {
  return (
    <ol className="mb-5 flex items-center justify-center">
      {labels.map((label, index) => {
        const number = index + 1;
        const done = number < step;
        const current = number === step;
        return (
          <li key={label} className="flex items-center">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                done ? "bg-mint text-white" : current ? "bg-purple text-white" : "bg-white text-navy/40 ring-1 ring-line"
              }`}
            >
              {done ? "✓" : number}
            </span>
            <span className={`ml-1.5 text-xs font-extrabold ${current || done ? "text-purple" : "text-navy/40"}`}>{label}</span>
            {number < 3 ? <span className="mx-2 h-px w-5 bg-line" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

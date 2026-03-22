export function Attribution() {
  return (
    <footer className="mt-16 border-t border-stone-200 pt-8 text-sm text-stone-600">
      <p>
        Site data from the{" "}
        <a
          href="https://whc.unesco.org/en/list/"
          className="text-sky-800 underline decoration-sky-800/40 underline-offset-2 hover:decoration-sky-800"
        >
          UNESCO World Heritage List
        </a>{" "}
        (
        <a
          href="https://creativecommons.org/licenses/by-sa/4.0/"
          className="text-sky-800 underline decoration-sky-800/40 underline-offset-2 hover:decoration-sky-800"
        >
          CC BY-SA 4.0
        </a>
        ). Supplementary content from{" "}
        <a
          href="https://www.wikipedia.org/"
          className="text-sky-800 underline decoration-sky-800/40 underline-offset-2 hover:decoration-sky-800"
        >
          Wikipedia
        </a>{" "}
        (
        <a
          href="https://creativecommons.org/licenses/by-sa/3.0/"
          className="text-sky-800 underline decoration-sky-800/40 underline-offset-2 hover:decoration-sky-800"
        >
          CC BY-SA 3.0
        </a>
        ).
      </p>
    </footer>
  );
}

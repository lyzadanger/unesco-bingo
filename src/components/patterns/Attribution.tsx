import { Link } from "@/components/ui/primitives/link";

export function Attribution() {
  return (
    <footer className="mt-16 border-t border-stone-200 pt-8 text-sm text-stone-600">
      <p>
        Site data from the{" "}
        <Link href="https://whc.unesco.org/en/list/">
          UNESCO World Heritage List
        </Link>{" "}
        (
        <Link href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </Link>
        ). Supplementary content from{" "}
        <Link href="https://www.wikipedia.org/">Wikipedia</Link> (
        <Link href="https://creativecommons.org/licenses/by-sa/3.0/">
          CC BY-SA 3.0
        </Link>
        ).
      </p>
    </footer>
  );
}

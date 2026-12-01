const links = [
  ["Code", "https://github.com/nathanhoulamy/wallrice"],
  ["GitHub", "https://github.com/nathanhoulamy"],
  ["LinkedIn", "https://linkedin.com/in/nathanhoulamy"],
  ["X (Twitter)", "https://x.com/nathanhoulamy"],
];

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-3 px-4 py-5 text-sm text-muted sm:flex-row lg:px-10">
        <div>
          Made with ❤️ by{" "}
          <a
            href="https://houlamy.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-fg underline decoration-dotted"
          >
            Nathan
          </a>
        </div>
        <div className="flex items-center gap-6">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fg"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

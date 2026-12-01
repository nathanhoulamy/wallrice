interface HeaderProps {
  themed: boolean;
  onThemedChange: (themed: boolean) => void;
}

export function Header({ themed, onThemedChange }: HeaderProps) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-4 px-4 lg:px-10">
        <h1 className="font-mono text-2xl font-bold tracking-tight">
          Wall<span className="text-accent">Rice</span>
        </h1>
        <p className="hidden text-sm text-muted md:block">
          Recolor any wallpaper to match your theme.
        </p>
        <div className="ml-auto flex items-center gap-4 text-sm">
          {/* Prototype control for comparing the two chrome options. */}
          <label className="flex items-center gap-2 text-muted">
            <input
              type="checkbox"
              checked={themed}
              onChange={(e) => onThemedChange(e.target.checked)}
              className="accent-accent"
            />
            Match palette
          </label>
          <a
            href="https://github.com/nathanhoulamy/wallrice"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted underline-offset-4 hover:text-fg hover:underline"
          >
            GitHub
          </a>
        </div>
      </div>
    </header>
  );
}

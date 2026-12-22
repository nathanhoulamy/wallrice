# WallRice

**A small web utility to colorize your wallpapers with your own color palettes.**

Visit the live site: [wallrice.xyz](https://wallrice.xyz)

![WallRice Preview](/public/preview.png)

---

## Features

- **Live Preview**: Every change shows up right away on a macOS, Linux, or Windows 11 desktop mock, or on a phone for portrait wallpapers. A sample wallpaper is recolored before you upload anything.
- **Theme Palettes**: 14 themes and 33 variants, each cut down to the six colors that make it recognizable. The page itself takes on the selected palette.
- **Custom Color Selection**: Pick individual colors from palettes, add your own, or paste a whole palette as hex codes.
- **Custom Palette**: A Custom tile lets you build your own six-color palette with color pickers and hex fields. It styles the page too and is saved in the link (`?palette=custom&colors=...`).
- **Three Colorization Modes**: Tone Map, Palette Map, and Poster, each shown as a live thumbnail of your wallpaper.
- **Before/After Comparison**: Drag a divider across the preview to compare with the original.
- **Adjustments**: Strength, saturation, contrast, and brightness.
- **Shareable Links**: The address keeps your palette and mode. `wallrice.xyz/?palette=gruvbox-dark` opens straight to Gruvbox, and links also keep a custom palette's colors.
- **PNG or JPEG Export**: Rendered at full size when you download.
- **Private by Design**: Images are processed in the browser and never uploaded.

## How It Works

WallRice uses a locally-executed image processing engine powered by the browser's Canvas API. The `imageColorizer.ts` utility handles all the heavy lifting, mapping image colors in the perceptually uniform OKLab/OKLCH color space. This keeps perceived lightness and chroma steady and requires no cloud processing.

Three modes are available:

- **Tone Map** (default): brightness picks the color. The selected colors are spread from dark to light across the image, so shadows take one color, midtones another, and highlights a third, with smooth transitions between them. The darkest and lightest tones move toward the darkest and lightest selected colors, so shadows match the theme's background.
- **Palette Map**: each area drifts toward the theme color nearest to it. The gentlest option; the photo stays photographic.
- **Poster**: every pixel becomes exactly one of the selected colors. Flat and graphic.

The live preview runs on a downscaled copy of the image; the full-size render happens on download. Images larger than 4096px on their longest side are resized on export, with an option to keep the full resolution.

## Getting Started

### Prerequisites

- Node.js 20.9+
- pnpm

### Installation

1.  **Clone the repository**

    ```bash
    git clone git@github.com:nathanhoulamy/wallrice.git
    cd wallrice
    ```

2.  **Install dependencies**

    ```bash
    pnpm install
    ```

3.  **Start the development server**

    ```bash
    pnpm dev
    ```

4.  **Open your browser**
    Navigate to [http://localhost:3000](http://localhost:3000) to see WallRice in action.

## How to Use

1.  **Add a Wallpaper**: Drop or paste an image anywhere on the page, or click the upload area to browse.
2.  **Choose a Palette**: Pick a theme, then a variant if it has several. Each mode starts with a suggested selection for the theme, so there is nothing to pick. For your own colors, pick **Custom** and fill in its six fields (they start empty and keep their values, including across theme switches). Empty fields fall back to the default Catppuccin palette and the filled values are saved in the link.
3.  **Refine the Colors** (optional): Select all six colors, drop the ones you don't want, or add custom ones. Pasting a list of hex codes (or a terminal, pywal, or base16 file) uses those instead. "Default" brings the suggestion back.
4.  **Adjust**: Choose a mode and set the strength. The preview updates as you go.
5.  **Download**: Pick PNG or JPEG. The full-size image is rendered and saved.

### Available Color Palettes

Each theme offers six colors from its official palette (background, foreground, three accents, and a muted grey), with its variants where it has them:

- **Catppuccin**: Mocha, Macchiato, Frappé, Latte
- **Gruvbox**: Dark, Light
- **Dracula**: Dracula, Alucard
- **Everforest**: Dark, Light
- **Tokyo Night**: Night, Storm, Moon, Day
- **Night Owl**
- **Nord**
- **Rosé Pine**: Main, Moon, Dawn
- **Ayu**: Dark, Mirage, Light
- **Flexoki**: Dark, Light
- **Gruvbox Material**: Dark, Light
- **Solarized**: Dark, Light
- **One**: Dark, Light
- **Kanagawa**: Wave, Dragon, Lotus

Missing a palette or variant? Add it to `lib/colorPalettes.ts` and open a pull request.

## Built With

- **[Next.js 16](https://nextjs.org/)**: React framework with App Router.
- **[React 19](https://react.dev/)**: UI library.
- **[TypeScript](https://www.typescriptlang.org/)**: Type safety.
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework.
- **[Lucide React](https://lucide.dev/)**: Icon library.
- **Canvas API**: Image processing and colorization.

## Building for Production

```bash
pnpm run build
pnpm start
```

The application will be optimized and ready for deployment.

## License

This project is licensed under the GNU General Public License v3.0 - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Color palettes inspired by popular terminal and editor themes.
- The Arch Linux ricing community.
- macOS design inspiration from Apple Inc.
- Sample wallpaper: photo by [Paul E. Harrer](https://unsplash.com/photos/TI-B-TNYJMU) on Unsplash.

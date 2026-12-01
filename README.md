# WallRice

**A small web utility to colorize your wallpapers with your own color palettes.**

Visit the live site: [wallrice.xyz](https://wallrice.xyz)

![WallRice Preview](/public/preview.png)

---

## Features

- **Built-in Color Palettes**: Choose from themes like Catppuccin, Gruvbox, Dracula, and more.
- **Custom Color Selection**: Select specific colors from palettes or add your own.
- **Three Colorization Modes**: Tone Map, Palette Map, and Mood Match.
- **Advanced Colorization Settings**: Fine-tune saturation, contrast, brightness, and edge preservation for precise results.
- **Preview**: Visualize your colorized wallpaper on a macOS, Linux, or Windows 11 desktop.
- **Before/After Comparison**: Toggle the original in the preview, or open the side-by-side detail view.
- **UI Toggle**: Hide or show interface elements for clean previews.
- **Private by Design**: Images are processed in the browser and never uploaded.

## How It Works

WallRice uses a locally-executed image processing engine powered by the browser's Canvas API. The `imageColorizer.ts` utility handles all the heavy lifting, mapping image colors in the perceptually uniform OKLab/OKLCH color space. This keeps perceived lightness and chroma steady and requires no cloud processing.

Three modes are available:

- **Tone Map**: keeps the source lightness and maps tones through the palette.
- **Palette Map**: softly blends each pixel toward the nearest selected palette colors.
- **Mood Match**: remaps the image's lightness range into the palette's range.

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

1.  **Upload an Image**: Click the upload area or drag and drop an image file.
2.  **Choose a Color Palette**: Select from pre-built themes or define custom colors.
3.  **Select Colors**: Pick specific colors from the palette, and add custom ones if needed.
4.  **Adjust**: Choose a mode and use the strength slider and advanced settings. The preview updates as you go.
5.  **Download**: The full-size image is rendered and saved as a PNG file.

### Available Color Palettes

- **Catppuccin**
- **Gruvbox**
- **Dracula**
- **Everforest**
- **Tokyo Night**
- **Night Owl**
- **Nord**
- **Rosé Pine**
- **Ayu Dark**
- **Flexoki Light**
- **Flexoki Dark**
- **Gruvbox Material**
- **Solarized Dark**
- **One Dark**
- **Kanagawa**

Missing a palette? Add it to `lib/colorPalettes.ts` and open a pull request.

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
- Sample wallpaper: photo by [Andrew Ridley](https://unsplash.com/photos/Kt5hRENuotI) on Unsplash.

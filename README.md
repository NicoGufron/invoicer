# Invoicer

A web app for freelancers and small businesses to create, manage and export professional invoices.

**Live demo:** [invoicer-eta-rust.vercel.app](https://invoicer-eta-rust.vercel.app)

<!-- Add a screenshot: save it as public/screenshot.png and uncomment the line below -->
<!-- ![Invoicer dashboard](public/screenshot.png) -->

## Features

- **Live preview** – the invoice updates as you type, so what you see is what you send.
- **PDF and JSON export** – download a client-ready PDF, or the raw invoice data as JSON.
- **Partner management** – save client details once and reuse them on every new invoice, in a sortable, searchable table.
- **Discounts** – percentage or fixed discounts per line item, calculated and shown clearly.
- **Multi-currency** – invoice in USD, IDR, EUR or other currencies, chosen per invoice.
- **Company branding** – upload your company logo once and it appears on all your invoices.
- **Accounts** – sign up, log in, and manage your profile, company details and password.
- **Send by email** – *in progress.*

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router), [React 19](https://react.dev), TypeScript |
| Styling and UI | [Tailwind CSS 4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) on Radix, lucide icons |
| State | [Zustand](https://zustand.docs.pmnd.rs) |
| Tables | [TanStack Table](https://tanstack.com/table) |
| Backend | [Supabase](https://supabase.com): auth, Postgres database, storage for logos |
| PDF export | html2canvas-pro + jsPDF |
| Hosting | [Vercel](https://vercel.com) |

## Project structure

```
app/
  page.tsx             Landing page
  login/, register/    Authentication pages
  dashboard/           Signed-in area: home, invoices (create / edit / view), partners, profile, feedback
  components/          App components: invoice editor and preview, landing sections, sidebar
  stores/              Zustand stores: auth, company, invoices, partners, feedback
components/ui/         shadcn/ui components
lib/                   Supabase clients for the browser and the server, shared utilities
```

## Running locally

Requirements: Node.js 20+ and a [Supabase](https://supabase.com) project.

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/NicoGufron/invoicer.git
   cd invoicer
   npm install
   ```

2. Create a `.env.local` file in the project root with your Supabase project's URL and publishable key:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your-publishable-key
   ```

3. In Supabase, set up the tables the app uses: `invoices`, `partners`, `company_profile`, `countries` and `feedback`. Also create a storage bucket named `logo`.

4. Start the development server and open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

## License

[MIT](LICENSE) © Nico Gufron

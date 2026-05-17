import UrlForm from "../features/audit/UrlForm";

const HomePage = () => {
  return (
    <main className="min-h-screen bg-[#0b1020] text-white">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-3xl">
          <h1 className="text-7xl font-bold tracking-tight">
            PerfLens
          </h1>

          <p className="mt-6 text-xl text-gray-400">
            AI-powered Core Web Vitals analyzer for modern web apps.
          </p>
        </div>

        <div className="mt-14">
          <UrlForm />
        </div>
      </div>
    </main>
  );
};

export default HomePage;